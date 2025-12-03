import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import "./styles/globals.css";
import TopBanner from "./components/layout/Banner/TopBanner";
import TopNavbar from "./components/layout/Navbar/TopNavbar";
import Footer from "./components/layout/Footer";
import Providers from "./app/providers";

import HomePage from "./pages/HomePage";
import ShopPage from "./pages/ShopPage";
import ProductPage from "./pages/ProductPage";
import CartPage from "./pages/CartPage";
import Login from "./components/userAccout/Login"; // hoặc đường dẫn đúng của bạn

// 👉 Component bọc layout, dùng được useLocation
function AppLayout() {
  const location = useLocation();

  // Những route KHÔNG muốn có header/footer
  const noLayoutRoutes = ["/login", "/register"];
  // sau này thêm "/register" nếu cần
  const isNoLayout = noLayoutRoutes.includes(location.pathname);

  return (
    <Providers>
      <div className="font-satoshi">
        {/* Chỉ render header khi KHÔNG ở /login */}
        {!isNoLayout && (
          <>
            <TopBanner />
            <TopNavbar />
          </>
        )}

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/shop/product/:id/:slug" element={<ProductPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/login" element={<Login />} />
        </Routes>

        {/* Footer cũng ẩn khi ở /login */}
        {!isNoLayout && <Footer />}
      </div>
    </Providers>
  );
}

function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}

export default App;
