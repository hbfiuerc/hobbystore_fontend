import { Navbar, Container, Nav, NavDropdown } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';   
import { useLocation } from 'react-router-dom';

const Header = () => {
    const location = useLocation();
    // Nếu đang ở trang Admin thì KHÔNG hiện Header này
    if (location.pathname.startsWith('/admin')) {
        return null;
    }
    const { user, logout } = useContext(AuthContext); // Lấy user và hàm logout

    return (
        <Navbar bg="dark" variant="dark" expand="lg">
            <Container>
                <Navbar.Brand as={Link} to="/">🇯🇵 Hobby Store</Navbar.Brand>
                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="me-auto">
                        <Nav.Link as={Link} to="/">Trang chủ</Nav.Link>
                        {/* Chỉ hiện menu Đơn hàng nếu đã đăng nhập */}
                        {user && <Nav.Link as={Link} to="/my-orders">Lịch sử đơn hàng</Nav.Link>}
                    </Nav>
                    
                    <Nav className="ms-auto">
                        {user ? (
                            // Nếu ĐÃ đăng nhập
                            <NavDropdown title={`Xin chào, ${user.username}`} id="basic-nav-dropdown">
                                <NavDropdown.Item as={Link} to="/profile">Hồ sơ cá nhân</NavDropdown.Item>
                                <NavDropdown.Divider />

                                {/* Kiểm tra quyền Admin */}
                                {user && user.roles?.includes('ROLE_ADMIN') && (
                                    <>
                                        <NavDropdown.Item as={Link} to="/admin/dashboard" className="fw-bold text-primary">
                                            ⚡ Trang Quản Trị
                                        </NavDropdown.Item>
                                        <NavDropdown.Divider />
                                    </>
                                )}
                                <NavDropdown.Item onClick={logout} className="text-danger">
                                    Đăng xuất
                                </NavDropdown.Item>
                                
                            </NavDropdown>
                        ) : (
                            // Nếu CHƯA đăng nhập
                            <>
                                <Link to="/login" className="btn btn-outline-light me-2">Đăng nhập</Link>
                                <Link to="/register" className="btn btn-warning">Đăng ký</Link>
                            </>
                        )}
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};


export default Header;