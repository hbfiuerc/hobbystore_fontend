import { Navbar, Container, Nav, NavDropdown, Form, Button, Badge } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import api from '../services/api';

const Header = () => {
    const { t, i18n } = useTranslation();
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useContext(AuthContext);

    const [keyword, setKeyword] = useState('');
    const [cartCount, setCartCount] = useState(0);
    const [catalog, setCatalog] = useState({ categories: [], manufacturers: [], series: [] });

    const checkIsAdminOrStaff = (userObj) => {
        if (!userObj) return false;
        const rolesData = userObj.roles || userObj.authorities || userObj.role || [];

        if (typeof rolesData === 'string') {
            return rolesData.includes('ADMIN') || rolesData.includes('STAFF');
        }

        if (Array.isArray(rolesData)) {
            return rolesData.some(r => {
                if (typeof r === 'string') return r.includes('ADMIN') || r.includes('STAFF');
                if (typeof r === 'object' && r !== null) {
                    const roleName = r.name || r.authority || r.roleName || '';
                    return roleName.includes('ADMIN') || roleName.includes('STAFF');
                }
                return false;
            });
        }
        return false;
    };

    const isAdminOrStaff = checkIsAdminOrStaff(user);

    useEffect(() => {
        const fetchMenuData = async () => {
            try {
                const response = await api.get('/catalog/menu');
                setCatalog(response.data);
            } catch (error) {
                console.error("Lỗi tải dữ liệu Menu:", error);
            }
        };
        fetchMenuData();

        const fetchCartCount = async () => {
            if (!user) {
                setCartCount(0);
                return;
            }
            try {
                const response = await api.get('/cart');
                const total = response.data.reduce((sum, item) => sum + (item.quantity || 1), 0);
                setCartCount(total);
            } catch (error) {
                console.error("Lỗi đếm số lượng giỏ hàng:", error);
                setCartCount(0);
            }
        };

        fetchCartCount();
        window.addEventListener('cartUpdated', fetchCartCount);

        return () => {
            window.removeEventListener('cartUpdated', fetchCartCount);
        };
    }, [user, location.pathname]);

    if (location.pathname.startsWith('/admin')) {
        return null;
    }

    const handleSearch = (e) => {
        e.preventDefault();
        if (keyword.trim()) {
            navigate(`/products?keyword=${encodeURIComponent(keyword.trim())}`);
        }
    };

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
    };

    return (
        <header className="bg-dark sticky-top shadow-sm">
            <div className="container py-3 d-flex flex-wrap align-items-center justify-content-between">
                
                <Link to="/" className="text-decoration-none text-white fw-bold fs-3 text-nowrap me-lg-5 mb-2 mb-lg-0">
                    🇯🇵 Shuminatsu
                </Link>

                <Form className="d-flex flex-grow-1 mx-lg-5 mb-3 mb-lg-0" onSubmit={handleSearch} style={{ maxWidth: '600px' }}>
                    <Form.Control
                        type="search"
                        placeholder={t('header.searchPlaceholder', 'Tìm kiếm mô hình, gundam, nendoroid...')}
                        className="me-2 rounded-pill px-4"
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                    />
                    <Button variant="primary" type="submit" className="rounded-pill px-4 fw-bold">
                        🔍  
                    </Button>
                </Form>

                <div className="d-flex align-items-center gap-3">
                    <NavDropdown 
                        title={i18n.language === 'ja' ? '🇯🇵' : '🇻🇳'} 
                        id="language-dropdown" 
                        className="text-white"
                        align="end"
                    >
                        <NavDropdown.Item onClick={() => changeLanguage('vi')}>🇻🇳 Tiếng Việt</NavDropdown.Item>
                        <NavDropdown.Item onClick={() => changeLanguage('ja')}>🇯🇵 日本語</NavDropdown.Item>
                    </NavDropdown>

                    <Link to="/cart" className="text-decoration-none text-white position-relative d-flex align-items-center me-2">
                        <span className="fs-5">🛒</span>
                        <Badge bg="danger" className="position-absolute top-0 start-100 translate-middle rounded-pill border border-light">
                            {cartCount}
                        </Badge>
                    </Link>
                    {user && (
                        <Link to="/wishlist" className="text-white text-decoration-none me-4 position-relative">
                            <i className="bi bi-heart fs-4"></i>
                        </Link>
                    )}
                    {user ? (
                        <NavDropdown title={<span className="text-warning fw-bold">{user.username}</span>} id="user-dropdown" align="end">
                            <NavDropdown.Item as={Link} to="/profile">{t('header.profile', 'Hồ sơ cá nhân')}</NavDropdown.Item>
                            <NavDropdown.Item as={Link} to="/my-orders">{t('header.history', 'Lịch sử đơn hàng')}</NavDropdown.Item>
                            <NavDropdown.Item as={Link} to="/my-addresses">{t('header.addresses', 'Sổ địa chỉ')} 📍</NavDropdown.Item>
                            <NavDropdown.Divider />
                            
                            {isAdminOrStaff && (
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
                        <div className="d-flex gap-2">
                            <Link to="/login" className="btn btn-outline-light btn-sm rounded-pill px-3">{t('header.login', 'Đăng nhập')}</Link>
                            <Link to="/register" className="btn btn-warning btn-sm rounded-pill px-3 text-dark fw-bold d-none d-md-block">{t('header.register', 'Đăng ký')}</Link>
                        </div>
                    )}
                </div>
            </div>

            <Navbar bg="dark" variant="dark" expand="lg" className="border-top border-secondary py-1">
                <Container>
                    <Navbar.Toggle aria-controls="menu-navbar-nav" className="ms-auto border-0" />
                    <Navbar.Collapse id="menu-navbar-nav">
                        <Nav className="me-auto fw-medium">
                            <Nav.Link as={Link} to="/" className="px-3 text-uppercase text-white">{t('header.home', 'Trang chủ')}</Nav.Link>
                            
                            <NavDropdown title={t('header.categories', 'DANH MỤC')} id="cat-dropdown" className="px-2">
                                {catalog.categories.map((cat) => (
                                    <NavDropdown.Item key={`cat-${cat.id}`} as={Link} to={`/products?category=${cat.slug}`}>
                                        <span className="text-capitalize">{cat.slug.replace(/-/g, ' ')}</span>
                                    </NavDropdown.Item>
                                ))}
                            </NavDropdown>

                            <NavDropdown title={t('header.series', 'SERIES')} id="series-dropdown" className="px-2">
                                {catalog.series.map((s) => (
                                    <NavDropdown.Item key={`series-${s.id}`} as={Link} to={`/products?series=${s.slug}`}>
                                        <span className="text-capitalize">{s.slug.replace(/-/g, ' ')}</span>
                                    </NavDropdown.Item>
                                ))}
                            </NavDropdown>

                            <NavDropdown title={t('header.manufacturers', 'HÃNG SẢN XUẤT')} id="brand-dropdown" className="px-2">
                                {catalog.manufacturers.map((m) => (
                                    <NavDropdown.Item key={`brand-${m.id}`} as={Link} to={`/products?manufacturer=${m.id}`}>
                                        {m.name}
                                    </NavDropdown.Item>
                                ))}
                            </NavDropdown>
                            <Nav.Link 
                                as={Link} 
                                to="/huong-dan-pre-order" 
                                className="px-3"
                            >
                                <i className="bi bi-journal-bookmark me-1"></i>
                                {t('header.preorderGuide', 'Hướng dẫn Pre-order')}
                            </Nav.Link>
                            <Nav.Link 
                                as={Link} 
                                to="/blogs" 
                                className="px-3"
                            >
                                <i className="bi bi-journal-bookmark me-1"></i>
                                {t('header.blogs', 'Tin Tức')}
                            </Nav.Link>
                        </Nav>
                    </Navbar.Collapse>
                </Container>
            </Navbar>
        </header>
    );
};

export default Header;