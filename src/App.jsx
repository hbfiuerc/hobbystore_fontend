import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CheckoutPage from './pages/CheckoutPage';
import MyOrdersPage from './pages/MyOrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminProductPage from './pages/admin/AdminProductPage';
import AdminOrderPage from './pages/admin/AdminOrderPage';
import AdminOrderDetailPage from './pages/admin/AdminOrderDetailPage';
import AdminUserPage from './pages/admin/AdminUserPage';
import SearchPage from './pages/SearchPage';
import CartPage from './pages/CartPage';
import Chatbot from './components/Chatbot';
import ProductList from './pages/ProductList';
import AdminCategoryPage from './pages/admin/AdminCategoryPage'; 
import AdminManufacturerPage from './pages/admin/AdminManufacturerPage';
import AdminSeriesPage from './pages/admin/AdminSeriesPage';
import PaymentResultPage from './pages/PaymentResultPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import WishlistPage from './pages/WishlistPage';
import AddressPage from './pages/AddressPage';
import PreorderGuidePage from './pages/PreorderGuidePage';

function App() {
  return (
    <Router>
      <div className="d-flex flex-column min-vh-100">
        <Header />
        <main className="flex-grow-1 bg-light">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/my-orders" element={<MyOrdersPage />} />
            <Route path="/order/:id" element={<OrderDetailPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/products" element={<AdminProductPage />} />
            <Route path="/admin/orders" element={<AdminOrderPage />} />
            <Route path="/admin/orders/:id" element={<AdminOrderDetailPage />} />
            <Route path="/admin/users" element={<AdminUserPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/products" element={<ProductList />} />
            {/* <Route path="/search" element={<ProductList />} /> */}
            <Route path="/admin/categories" element={<AdminCategoryPage />} />
            <Route path="/admin/manufacturers" element={<AdminManufacturerPage />} />
            <Route path="/admin/series" element={<AdminSeriesPage />} />
            <Route path="/payment-result" element={<PaymentResultPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/my-addresses" element={<AddressPage />} />
            <Route path="/huong-dan-pre-order" element={<PreorderGuidePage />} />

            
          </Routes>
        </main>
        <footer className="bg-dark text-white text-center py-3">
          &copy; 2026 Shuminatsu - Nguyễn Xuân Tùng
        </footer>
      </div>
      <Chatbot />
      <ToastContainer 
          position="top-right" 
          autoClose={2000} 
          hideProgressBar={false}
          theme="colored" 
      />
    </Router>
  );
}

export default App;