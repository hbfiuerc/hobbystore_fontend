import { Link, useLocation } from 'react-router-dom';
import { Nav } from 'react-bootstrap';

const AdminSidebar = () => {
    const location = useLocation(); // Để biết đang ở trang nào mà tô màu active

    // Hàm kiểm tra active
    const isActive = (path) => location.pathname === path;

    return (
        <div className="d-flex flex-column flex-shrink-0 p-3 text-white bg-dark" style={{ width: '280px', minHeight: '100vh' }}>
            <a href="/" className="d-flex align-items-center mb-3 mb-md-0 me-md-auto text-white text-decoration-none">
                <span className="fs-4 fw-bold">⚡ Admin Panel</span>
            </a>
            <hr />
            <Nav className="flex-column mb-auto">
                <Nav.Item>
                    <Link 
                        to="/admin/dashboard" 
                        className={`nav-link text-white ${isActive('/admin/dashboard') ? 'active bg-primary' : ''}`}
                    >
                        📊 Thống kê (Dashboard)
                    </Link>
                </Nav.Item>
                
                <Nav.Item>
                    <Link 
                        to="/admin/products" 
                        className={`nav-link text-white ${isActive('/admin/products') ? 'active bg-primary' : ''}`}
                    >
                        📦 Quản lý Sản phẩm
                    </Link>
                </Nav.Item>

                <Nav.Item>
                    <Link 
                        to="/admin/categories" 
                        className={`nav-link text-white ${isActive('/admin/categories') ? 'active bg-primary' : ''}`}
                    >
                        🏷️ Quản lý Danh mục
                    </Link>
                </Nav.Item>

                <Nav.Item>
                    <Link 
                        to="/admin/manufacturers" 
                        className={`nav-link text-white ${isActive('/admin/manufacturers') ? 'active bg-primary' : ''}`}
                    >
                        🏭 Quản lý Hãng sản xuất
                    </Link>
                </Nav.Item>

                <Nav.Item>
                    <Link 
                        to="/admin/series" 
                        className={`nav-link text-white ${isActive('/admin/series') ? 'active bg-primary' : ''}`}
                    >
                        📚 Quản lý Series
                    </Link>
                </Nav.Item>

                <Nav.Item>
                    <Link 
                        to="/admin/orders" 
                        className={`nav-link text-white ${isActive('/admin/orders') ? 'active bg-primary' : ''}`}
                    >
                        📝 Quản lý Đơn hàng
                    </Link>
                </Nav.Item>

                <Nav.Item>
                    <Link 
                        to="/admin/users" 
                        className={`nav-link text-white ${isActive('/admin/users') ? 'active bg-primary' : ''}`}
                    >
                        👥 Quản lý Người dùng
                    </Link>
                </Nav.Item>
            </Nav>
            <hr />
            
            {/* Phần User ở dưới cùng */}
            <div className="dropdown">
                <a href="#" className="d-flex align-items-center text-white text-decoration-none" data-bs-toggle="dropdown">
                    <img src="https://github.com/mdo.png" alt="" width="32" height="32" className="rounded-circle me-2" />
                    <strong>Admin</strong>
                </a>
                <Link to="/" className="btn btn-outline-light btn-sm mt-2 w-100">
                    Về trang bán hàng
                </Link>
            </div>
        </div>
    );
};

export default AdminSidebar;