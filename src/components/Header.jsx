import { Navbar, Container, Nav, NavDropdown, Form, Button, Badge } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';  

const Header = () => {
    const { t, i18n } = useTranslation();
    const location = useLocation();
    const navigate = useNavigate(); 
    const { user, logout } = useContext(AuthContext); 

    const [keyword, setKeyword] = useState('');
    const [cartCount, setCartCount] = useState(0); 

    useEffect(() => {
        const updateCartCount = () => {
            const cart = JSON.parse(localStorage.getItem('cart')) || [];
            const total = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
            setCartCount(total);
        };

        updateCartCount();
        window.addEventListener('storage', updateCartCount);
        
        return () => {
            window.removeEventListener('storage', updateCartCount);
        };
    }, []);

    if (location.pathname.startsWith('/admin')) {
        return null;
    }

    const handleSearch = (e) => {
        e.preventDefault();
        if (keyword.trim()) {
            navigate(`/search?keyword=${encodeURIComponent(keyword.trim())}`);
        }
    };

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
    };

    return (
        <Navbar bg="dark" variant="dark" expand="lg" className="shadow-sm py-3">
            <Container>
                <Navbar.Brand as={Link} to="/" className="fw-bold fs-4 me-4">
                    🇯🇵 JP Hobby Store
                </Navbar.Brand>
                
                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                <Navbar.Collapse id="basic-navbar-nav">
                    
                    <Nav className="me-auto align-items-lg-center">
                        <Nav.Link as={Link} to="/" className="text-nowrap">{t('header.home', 'Trang chủ')}</Nav.Link>
                        {user && <Nav.Link as={Link} to="/my-orders" className="text-nowrap">{t('header.history', 'Lịch sử đơn hàng')}</Nav.Link>}
                    </Nav>
                    
                    {/* ĐÃ SỬA LẠI THANH TÌM KIẾM Ở ĐÂY 👇 (Bỏ w-50, thêm flex-grow-1 mx-lg-4) */}
                    <Form className="d-flex flex-grow-1 mx-lg-4 my-3 my-lg-0" onSubmit={handleSearch}>
                        <Form.Control
                            type="search"
                            placeholder={t('header.searchPlaceholder', 'Tìm kiếm mô hình, gundam, nendoroid...')}
                            className="me-2 rounded-pill px-3"
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                        />
                        <Button variant="primary" type="submit" className="rounded-pill px-4">
                            🔍 
                        </Button>
                    </Form>
                    {/* 👆 -------------------------------- 👆 */}

                    <Nav className="ms-auto align-items-lg-center">
                        
                        <NavDropdown 
                            title={i18n.language === 'ja' ? '🇯🇵 日本語' : '🇻🇳 Tiếng Việt'} 
                            id="language-dropdown" 
                            className="me-2 text-nowrap"
                        >
                            <NavDropdown.Item onClick={() => changeLanguage('vi')}>🇻🇳 Tiếng Việt</NavDropdown.Item>
                            <NavDropdown.Item onClick={() => changeLanguage('ja')}>🇯🇵 日本語</NavDropdown.Item>
                        </NavDropdown>

                        <Nav.Link as={Link} to="/cart" className="me-3 position-relative text-white text-nowrap">
                            {t('header.cart', 'Giỏ hàng')} 🛒
                            <Badge bg="danger" className="position-absolute top-0 start-100 translate-middle rounded-pill">
                                {cartCount}
                            </Badge>
                        </Nav.Link>

                        {user ? (
                            <NavDropdown title={`${t('header.hello', 'Xin chào')}, ${user.username}`} id="basic-nav-dropdown" className="text-nowrap">
                                <NavDropdown.Item as={Link} to="/profile">{t('header.profile', 'Hồ sơ cá nhân')}</NavDropdown.Item>
                                <NavDropdown.Divider />

                                {user.roles?.includes('ROLE_ADMIN') && (
                                    <>
                                        <NavDropdown.Item as={Link} to="/admin/dashboard" className="fw-bold text-primary">
                                            ⚡ {t('header.admin', 'Trang Quản Trị')}
                                        </NavDropdown.Item>
                                        <NavDropdown.Divider />
                                    </>
                                )}
                                <NavDropdown.Item onClick={logout} className="text-danger">
                                    {t('header.logout', 'Đăng xuất')}
                                </NavDropdown.Item>
                            </NavDropdown>
                        ) : (
                            <div className="d-flex mt-2 mt-lg-0">
                                <Link to="/login" className="btn btn-outline-light me-2 btn-sm rounded-pill px-3 text-nowrap">{t('header.login', 'Đăng nhập')}</Link>
                                <Link to="/register" className="btn btn-warning btn-sm rounded-pill px-3 text-nowrap">{t('header.register', 'Đăng ký')}</Link>
                            </div>
                        )}
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};

export default Header;