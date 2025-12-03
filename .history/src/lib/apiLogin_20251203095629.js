// utils/api.js

export const apiFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token");

  const headers = new Headers();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  // Merge any custom headers provided in options, allowing them to override
  if (options.headers) {
    for (const [key, value] of Object.entries(options.headers)) {
      headers.set(key, value);
    }
  }

  let requestBody = options.body;
  const method = options.method ? options.method.toUpperCase() : "GET";

  // --- Logic xử lý Content-Type và Body ---

  // Trường hợp 1: FormData
  if (requestBody instanceof FormData) {
    // Content-Type cho FormData được fetch tự động đặt (multipart/form-data với boundary)
    // Không cần set Content-Type thủ công ở đây.
  }
  // Trường hợp 2: JSON body (dành cho @RequestBody)
  else if (
    typeof requestBody === "object" &&
    requestBody !== null &&
    (method === "POST" || method === "PUT" || method === "PATCH")
  ) {
    headers.set("Content-Type", "application/json");
    requestBody = JSON.stringify(requestBody);
  }
  // Trường hợp 3: URLSearchParams (dành cho form-urlencoded, @RequestParam trong body)
  else if (requestBody instanceof URLSearchParams) {
    headers.set("Content-Type", "application/x-www-form-urlencoded");
    // fetch có thể trực tiếp lấy URLSearchParams làm body
  }
  // Trường hợp 4: String body (có thể là JSON.stringify đã làm bên ngoài, hoặc plain text)
  else if (
    typeof requestBody === "string" &&
    (method === "POST" || method === "PUT" || method === "PATCH")
  ) {
    // Nếu là string và Content-Type chưa được set, mặc định là JSON
    if (!headers.has("Content-Type") && !headers.has("content-type")) {
      headers.set("Content-Type", "application/json");
    }
  }
  // Trường hợp 5: Không có body (DELETE, GET, hoặc PUT/POST với @RequestParam qua URL)
  // Đảm bảo Content-Type không phải 'application/json' một cách không cần thiết.
  else if (requestBody === null || requestBody === undefined) {
    // Nếu không có body, chúng ta có thể xóa Content-Type để fetch không gửi header đó.
    // Điều này quan trọng cho các request PUT/DELETE mà backend mong đợi @RequestParam.
    if (headers.has("Content-Type")) {
      headers.delete("Content-Type");
    }
    // Đảm bảo body là undefined để fetch không gửi body rỗng
    requestBody = undefined;
  }
  // --- Kết thúc logic xử lý Content-Type và Body ---

  const response = await fetch(`http://localhost:8888${url}`, {
    ...options,
    method: method,
    headers: headers,
    body: requestBody, // Sử dụng requestBody đã được chuẩn bị
    credentials: "include",
  });

  if (!response.ok) {
    let errorMsg = `HTTP Error: ${response.status} ${response.statusText}`;
    let errorBody = "";
    try {
      errorBody = await response.text();
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        const data = JSON.parse(errorBody);
        if (data.message) errorMsg = data.message;
        else if (data.error) errorMsg = data.error;
        else errorMsg = JSON.stringify(data); // In case of generic JSON error
      } else {
        errorMsg = errorBody || errorMsg; // Use raw text if not JSON
      }
    } catch (parseError) {
      // If response text itself cannot be parsed as JSON, use it as is or default error
      errorMsg = errorBody || errorMsg;
      console.warn("Could not parse error response as JSON:", parseError);
    }

    console.error("❌ API Fetch Error:", errorMsg);
    console.error("❌ API Fetch Error Body:", errorBody);

    throw new Error(errorMsg);
  }

  // Handle successful responses
  const contentType = response.headers.get("content-type");

  // If status is 204 No Content, return null directly
  if (response.status === 204) {
    return null;
  }

  // If content type is JSON, parse it
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  } else {
    // Otherwise, try to read as text. If no text, return empty object.
    const responseText = await response.text();
    // Return the text if it's not empty, otherwise return an empty object to signify success with no explicit content
    return responseText ? responseText : {};
  }
};
