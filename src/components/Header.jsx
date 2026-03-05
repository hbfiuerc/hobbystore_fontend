import { Navbar, Container, Nav, NavDropdown, Form, Button, Badge } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';   

const Header = () => {
    const location = useLocation();
    const navigate = useNavigate(); // Dùng để chuyển hướng trang
    const { user, logout } = useContext(AuthContext); 

    // State lưu trữ từ khóa người dùng nhập vào
    const [keyword, setKeyword] = useState('');

    // Nếu đang ở trang Admin thì KHÔNG hiện Header này
    if (location.pathname.startsWith('/admin')) {
        return null;
    }

    // Hàm xử lý khi người dùng bấm Tìm kiếm hoặc Enter
    const handleSearch = (e) => {
        e.preventDefault();
        if (keyword.trim()) {
            // Chuyển hướng sang trang kết quả tìm kiếm kèm theo từ khóa
            navigate(`/search?keyword=${encodeURIComponent(keyword.trim())}`);
        }
    };

    return (
        <Navbar bg="dark" variant="dark" expand="lg" className="shadow-sm py-3">
            <Container>
                {/* Logo */}
                <Navbar.Brand as={Link} to="/" className="fw-bold fs-4">
                    🇯🇵 JP Hobby Store
                </Navbar.Brand>
                
                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                <Navbar.Collapse id="basic-navbar-nav">
                    
                    {/* Menu Trái */}
                    <Nav className="me-auto">
                        <Nav.Link as={Link} to="/">Trang chủ</Nav.Link>
                        {user && <Nav.Link as={Link} to="/my-orders">Lịch sử đơn hàng</Nav.Link>}
                    </Nav>
                    
                    {/* GIỮA: THANH TÌM KIẾM */}
                    <Form className="d-flex mx-auto w-50" onSubmit={handleSearch}>
                        <Form.Control
                            type="search"
                            placeholder="Tìm kiếm mô hình, gundam, nendoroid..."
                            className="me-2 rounded-pill px-3"
                            aria-label="Search"
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                        />
                        <Button variant="primary" type="submit" className="rounded-pill px-4">
                            🔍 
                        </Button>
                    </Form>

                    {/* Menu Phải */}
                    <Nav className="ms-auto align-items-center mt-3 mt-lg-0">
                        {/* NÚT GIỎ HÀNG */}
                        <Nav.Link as={Link} to="/cart" className="me-3 position-relative text-white">
                            Giỏ hàng 🛒
                            {/* Tạm thời để số 0, sau này bạn có thể map số này với Context Giỏ hàng */}
                            <Badge bg="danger" className="position-absolute top-0 start-100 translate-middle rounded-pill">
                                0
                            </Badge>
                        </Nav.Link>

                        {user ? (
                            // Nếu ĐÃ đăng nhập
                            <NavDropdown title={`Xin chào, ${user.username}`} id="basic-nav-dropdown">
                                <NavDropdown.Item as={Link} to="/profile">Hồ sơ cá nhân</NavDropdown.Item>
                                <NavDropdown.Divider />

                                {/* Kiểm tra quyền Admin */}
                                {user.roles?.includes('ROLE_ADMIN') && (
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
                                <Link to="/login" className="btn btn-outline-light me-2 btn-sm rounded-pill px-3">Đăng nhập</Link>
                                <Link to="/register" className="btn btn-warning btn-sm rounded-pill px-3">Đăng ký</Link>
                            </>
                        )}
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};

export default Header;