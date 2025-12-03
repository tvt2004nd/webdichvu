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

// 👇 chỉnh path đúng vị trí file của bạn
import Login from "./components/userAccout/Login";
import Register from "./components/userAccout/Register";

// Component bọc layout
function AppLayout() {
  const location = useLocation();

  // Những trang KHÔNG có header/footer
  const noLayoutRoutes = ["/login", "/register"];
  const isNoLayout = noLayoutRoutes.includes(location.pathname);

  return (
    <Providers>
      <div className="font-satoshi">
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

          {/* 👇 Route login & register */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>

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
