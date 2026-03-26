import { Link, useLocation } from 'react-router-dom';
import { Nav } from 'react-bootstrap';

const AdminSidebar = () => {
    const location = useLocation();

    const isActive = (path) => location.pathname === path;

    return (
        <div className="d-flex flex-column flex-shrink-0 p-3 text-white bg-dark" style={{ width: '280px', minHeight: '100vh' }}>
            <Link to="/admin/dashboard" className="d-flex align-items-center mb-3 mb-md-0 me-md-auto text-white text-decoration-none">
                <i className="bi bi-shield-lock-fill fs-4 me-2 text-warning"></i>
                <span className="fs-4 fw-bold">Admin Panel</span>
            </Link>
            <hr />
            <Nav className="flex-column mb-auto">
                <Nav.Item>
                    <Link 
                        to="/admin/dashboard" 
                        className={`nav-link text-white ${isActive('/admin/dashboard') ? 'active bg-primary' : ''}`}
                    >
                        <i className="bi bi-speedometer2 me-2"></i>
                        Thống kê (Dashboard)
                    </Link>
                </Nav.Item>
                
                <Nav.Item>
                    <Link 
                        to="/admin/products" 
                        className={`nav-link text-white ${isActive('/admin/products') ? 'active bg-primary' : ''}`}
                    >
                        <i className="bi bi-box-seam me-2"></i>
                        Quản lý Sản phẩm
                    </Link>
                </Nav.Item>

                <Nav.Item>
                    <Link 
                        to="/admin/categories" 
                        className={`nav-link text-white ${isActive('/admin/categories') ? 'active bg-primary' : ''}`}
                    >
                        <i className="bi bi-tags-fill me-2"></i>
                        Quản lý Danh mục
                    </Link>
                </Nav.Item>

                <Nav.Item>
                    <Link 
                        to="/admin/manufacturers" 
                        className={`nav-link text-white ${isActive('/admin/manufacturers') ? 'active bg-primary' : ''}`}
                    >
                        <i className="bi bi-building me-2"></i>
                        Quản lý Hãng sản xuất
                    </Link>
                </Nav.Item>

                <Nav.Item>
                    <Link 
                        to="/admin/series" 
                        className={`nav-link text-white ${isActive('/admin/series') ? 'active bg-primary' : ''}`}
                    >
                        <i className="bi bi-collection-play-fill me-2"></i>
                        Quản lý Series
                    </Link>
                </Nav.Item>

                <Nav.Item>
                    <Link 
                        to="/admin/orders" 
                        className={`nav-link text-white ${isActive('/admin/orders') ? 'active bg-primary' : ''}`}
                    >
                        <i className="bi bi-receipt-cutoff me-2"></i>
                        Quản lý Đơn hàng
                    </Link>
                </Nav.Item>

                <Nav.Item>
                    <Link 
                        to="/admin/coupons" 
                        className={`nav-link text-white ${isActive('/admin/coupons') ? 'active bg-primary' : ''}`}
                    >
                        <i className="bi bi-ticket-perforated-fill me-2 text-warning"></i>
                        Quản lý Mã giảm giá
                    </Link>
                </Nav.Item>

                <Nav.Item>
                    <Link 
                        to="/admin/users" 
                        className={`nav-link text-white ${isActive('/admin/users') ? 'active bg-primary' : ''}`}
                    >
                        <i className="bi bi-people-fill me-2"></i>
                        Quản lý Người dùng
                    </Link>
                </Nav.Item>

                <Nav.Item>
                    <Link 
                        to="/admin/blogs" 
                        className={`nav-link text-white ${isActive('/admin/blogs/create') ? 'active bg-primary' : ''}`}
                    >
                        <i className="bi bi-pen-fill me-2 text-info"></i>
                        Viết Blog (AI)
                    </Link>
                </Nav.Item>
            </Nav>
            <hr />
            
            <div className="dropdown">
                <a href="#" className="d-flex align-items-center text-white text-decoration-none" data-bs-toggle="dropdown">
                    <i className="bi bi-person-circle fs-4 me-2"></i>
                    <strong>Admin</strong>
                </a>
                <Link to="/" className="btn btn-outline-light btn-sm mt-3 w-100">
                    <i className="bi bi-house-door-fill me-2"></i> Về trang bán hàng
                </Link>
            </div>
        </div>
    );
};

export default AdminSidebar;