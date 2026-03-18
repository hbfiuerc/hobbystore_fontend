import { useEffect, useState, useContext } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Badge } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';

const WishlistPage = () => {
    const { t, i18n } = useTranslation();
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);

    const currentLang = i18n.language || 'vi';

    useEffect(() => {
        if (!user) {
            toast.info(t('wishlist.loginRequired', "Vui lòng đăng nhập để xem danh sách yêu thích!"));
            navigate('/login');
            return;
        }
        fetchWishlist();
    }, [user, currentLang, navigate, t]);

    const fetchWishlist = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/wishlists/my-wishlist?lang=${currentLang}`);
            setWishlist(res.data);
        } catch (error) {
            console.error("Lỗi tải Wishlist:", error);
            toast.error(t('wishlist.errLoad', "Không thể tải danh sách yêu thích."));
        } finally {
            setLoading(false);
        }
    };

    const handleRemove = async (productId) => {
        try {
            await api.post(`/wishlists/toggle?productId=${productId}`);
            setWishlist(wishlist.filter(item => item.id !== productId));
            toast.success(t('wishlist.removed', "Đã xóa khỏi danh sách yêu thích."));
        } catch (error) {
            toast.error(t('wishlist.errRemove', "Xóa thất bại!"));
        }
    };

    const getProductName = (product) => {
        if (!product.translations) return product.name || "Sản phẩm chưa có tên";
        
        
        const trans = product.translations[currentLang];
        if (trans && trans.name) return trans.name;

        
        if (product.translations['vi'] && product.translations['vi'].name) {
            return product.translations['vi'].name;
        }

        
        return product.name || "Sản phẩm chưa có tên";
    };

    const getProductImage = (product) => {
       
        if (product.thumbnail) return product.thumbnail;

        
        if (product.images && product.images.length > 0) {
            
            if (typeof product.images[0] === 'string') {
                return product.images[0];
            } 
            
            if (product.images[0].imageUrl) {
                return product.images[0].imageUrl;
            }
        }
        
        return "https://placehold.co/200x200?text=No+Image";
    };

    if (loading) return <Container className="text-center py-5"><Spinner animation="border" variant="danger" /></Container>;

    return (
        <Container className="py-5">
            <div className="d-flex align-items-center mb-4 border-bottom pb-3">
                <i className="bi bi-heart-fill text-danger fs-3 me-3"></i>
                <h2 className="fw-bold mb-0">{t('wishlist.title', 'Danh sách yêu thích của tôi')}</h2>
                <Badge bg="danger" className="ms-3 fs-6 rounded-pill">{wishlist.length}</Badge>
            </div>

            {wishlist.length === 0 ? (
                <div className="text-center py-5 bg-light rounded border">
                    <i className="bi bi-heartbreak text-muted" style={{ fontSize: '4rem' }}></i>
                    <h4 className="mt-3 text-muted">{t('wishlist.empty', 'Bạn chưa yêu thích sản phẩm nào.')}</h4>
                    <Button variant="primary" className="mt-3 px-4 rounded-pill" onClick={() => navigate('/')}>
                        {t('wishlist.goShopping', 'Khám phá ngay')}
                    </Button>
                </div>
            ) : (
                <Row className="g-4">
                    {wishlist.map(product => (
                        <Col key={product.id} xs={6} md={4} lg={3}>
                            <Card className="h-100 shadow-sm border-0 product-card position-relative">
                                {/* Nút Xóa */}
                                <Button 
                                    variant="light" 
                                    className="position-absolute top-0 end-0 m-2 rounded-circle shadow-sm text-danger border-0"
                                    style={{ zIndex: 10, width: '35px', height: '35px', padding: 0 }}
                                    onClick={() => handleRemove(product.id)}
                                >
                                    <i className="bi bi-trash-fill"></i>
                                </Button>

                                <Link to={`/products/${product.id}`} className="text-decoration-none text-dark">
                                    <div className="p-3 d-flex justify-content-center align-items-center" style={{ height: '220px', backgroundColor: '#f8f9fa' }}>
                                        <Card.Img 
                                            variant="top" 
                                            src={getProductImage(product)} 
                                            style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
                                        />
                                    </div>
                                    <Card.Body className="d-flex flex-column">
                                        <div className="text-muted small mb-1">{product.sku}</div>
                                        
                                        <Card.Title className="fs-6 fw-bold text-truncate-2" style={{ minHeight: '40px' }}>
                                            {getProductName(product)}
                                        </Card.Title>

                                        {(product.releaseDate || product.release_date) && (
                                            <div className="text-info small fw-bold mb-2">
                                                <i className="bi bi-calendar-event me-1"></i>
                                                {t('product.releaseDate', 'Phát hành:')} {new Date(product.releaseDate || product.release_date).toLocaleDateString('vi-VN')}
                                            </div>
                                        )}

                                        <div className="mt-auto">
                                            <h5 className="text-danger fw-bold mb-0">
                                                {((product.priceVnd || product.price_vnd) || 0).toLocaleString()} đ
                                            </h5>
                                            {(product.priceJpy || product.price_jpy) && (
                                                <small className="text-muted text-decoration-line-through">
                                                    (≈ {((product.priceJpy || product.price_jpy) * 200).toLocaleString()} đ)
                                                </small>
                                            )}
                                        </div>
                                    </Card.Body>
                                </Link>
                            </Card>
                        </Col>
                    ))}
                </Row>
            )}
        </Container>
    );
};

export default WishlistPage;