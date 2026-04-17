import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import Header from './components/Header';
import Footer from './components/Footer';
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
import AdminCouponPage from './pages/admin/AdminCouponPage';
import AdminBlogPage from './pages/admin/AdminBlogPage';
import AdminBlogCreatePage from './pages/admin/AdminBlogCreatePage';
import BlogListPage from './pages/BlogListPage';
import BlogDetailPage from './pages/BlogDetailPage';
import AdminPendingOrderPage from './pages/admin/AdminPendingOrderPage';

import AdminRoute from './components/AdminRoute';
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
            <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
            <Route path="/admin/products" element={<AdminRoute><AdminProductPage /></AdminRoute>} />
            <Route path="/admin/orders" element={<AdminRoute><AdminOrderPage /></AdminRoute>} />
            <Route path="/admin/orders/pending" element={<AdminRoute><AdminPendingOrderPage /></AdminRoute>} />
            <Route path="/admin/orders/:id" element={<AdminRoute><AdminOrderDetailPage /></AdminRoute>} />
            <Route path="/admin/users" element={<AdminRoute><AdminUserPage /></AdminRoute>} />
            <Route path="/admin/categories" element={<AdminRoute><AdminCategoryPage /></AdminRoute>} />
            <Route path="/admin/manufacturers" element={<AdminRoute><AdminManufacturerPage /></AdminRoute>} />
            <Route path="/admin/series" element={<AdminRoute><AdminSeriesPage /></AdminRoute>} />
            <Route path="/admin/coupons" element={<AdminRoute><AdminCouponPage /></AdminRoute>} />
            <Route path="/admin/blogs/create" element={<AdminBlogCreatePage />} />
            <Route path="/admin/blogs" element={<AdminBlogPage />} />
            <Route path="/admin/blogs/edit/:id" element={<AdminBlogCreatePage />} />

            <Route path="/blogs" element={<BlogListPage />} />
            <Route path="/blogs/:id" element={<BlogDetailPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/products" element={<ProductList />} />
            {/* <Route path="/search" element={<ProductList />} /> */}
            
            <Route path="/payment-result" element={<PaymentResultPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/my-addresses" element={<AddressPage />} />
            <Route path="/huong-dan-pre-order" element={<PreorderGuidePage />} />

            
          </Routes>
        </main>
        <Footer />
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