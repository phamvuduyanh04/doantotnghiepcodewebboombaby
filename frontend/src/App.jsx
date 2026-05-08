import { Routes, Route, useLocation } from "react-router-dom";
import Home from "./pages/Home.jsx";
import ProductList from "./pages/ProductList.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Profile from "./pages/Profile.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import DoiTra from "./pages/support/DoiTra.jsx";
import HuongDanSize from "./pages/support/HuongDanSize.jsx";
import GiaoHang from "./pages/support/GiaoHang.jsx";
import GioiThieuBoombaby from "./pages/support/GioiThieuBoombaby.jsx";
import HuongDanDatHang from "./pages/support/HuongDanDatHang.jsx";
import HuongDanGiatSay from "./pages/support/HuongDanGiatSay.jsx";
import ChinhSachBaoMatThongTin from "./pages/support/ChinhSachBaoMatThongTin.jsx";
import AdminLayout from "./pages/admin/AdminLayout.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminOrders from "./pages/admin/AdminOrders.jsx";
import AdminProducts from "./pages/admin/AdminProducts.jsx";
import AdminPromo from "./pages/admin/AdminPromo.jsx";
import AdminPaymentMethods from "./pages/admin/AdminPaymentMethods.jsx";
import AdminCustomers from "./pages/admin/AdminCustomers.jsx";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import "./App.css";

function App() {
  const location = useLocation();
  const isAdminArea = location.pathname.startsWith("/admin");
  const isAuthArea =
    location.pathname === "/login" ||
    location.pathname === "/register" ||
    location.pathname === "/reset-password";

  return (
    <div className={`app ${isAdminArea ? "app--admin" : ""}`}>
      {!isAdminArea && !isAuthArea && <Header />}
      <main className={isAdminArea ? "app__main--admin" : ""}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<ProductList />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/support/doi-tra" element={<DoiTra />} />
          <Route path="/support/huong-dan-size" element={<HuongDanSize />} />
          <Route path="/support/giao-hang" element={<GiaoHang />} />
          <Route
            path="/support/gioi-thieu-boombaby"
            element={<GioiThieuBoombaby />}
          />
          <Route path="/support/huong-dan-dat-hang" element={<HuongDanDatHang />} />
          <Route path="/support/huong-dan-giat-say" element={<HuongDanGiatSay />} />
          <Route
            path="/support/chinh-sach-bao-mat-thong-tin"
            element={<ChinhSachBaoMatThongTin />}
          />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="promo" element={<AdminPromo />} />
            <Route path="payment-methods" element={<AdminPaymentMethods />} />
          </Route>
        </Routes>
      </main>
      {!isAdminArea && !isAuthArea && <Footer />}
    </div>
  );
}

export default App;
