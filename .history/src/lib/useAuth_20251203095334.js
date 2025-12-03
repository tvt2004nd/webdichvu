import { useState, useEffect } from "react";

export const useAuth = () => {
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);
  const [roles, setRoles] = useState([]);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedRoles = JSON.parse(localStorage.getItem("roles") || "[]");
    setToken(storedToken);
    setRoles(storedRoles);
    setLoading(false);
  }, []);

  return { token, roles, loading };
};
