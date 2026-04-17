import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Badge, Spinner, Alert } from 'react-bootstrap';
import api from '../services/api';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import BannerSlider from '../components/BannerSlider';

const ProductCard = ({ product, t }) => {
    return (
        <Col xl={3} lg={4} md={6} sm={6}>
            <Card
                className="h-100 shadow-sm border-0 position-relative"
                style={{ transition: 'all 0.3s ease', cursor: 'pointer' }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-8px)';
                    e.currentTarget.classList.add('shadow');
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.classList.remove('shadow');
                }}
            >
                {/* Badge Trạng thái */}
                <div className="position-absolute top-0 start-0 p-2 z-1">
                    {product.status === 'PRE_ORDER' ? (
                        <Badge bg="warning" text="dark" className="px-2 py-1 shadow-sm">PRE-ORDER</Badge>
                    ) : (
                        <Badge bg="danger" className="px-2 py-1 shadow-sm">IN STOCK</Badge>
                    )}
                </div>

                <Link
                    to={`/products/${product.id}`}
                    className="text-decoration-none text-dark d-flex flex-column h-100"
                >
                    {/* Image Box */}
                    <div className="bg-white p-3 text-center d-flex align-items-center justify-content-center" style={{ height: 260 }}>
                        <Card.Img
                            variant="top"
                            src={product.thumbnail || 'https://placehold.co/300x300?text=No+Image'}
                            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                        />
                    </div>

                    {/* Card Body */}
                    <Card.Body className="d-flex flex-column border-top bg-white">
                        <Card.Title
                            className="fs-6 fw-bold mb-2"
                            style={{
                                display: '-webkit-box',
                                WebkitLineClamp: 2, // Chỉ hiển thị tối đa 2 dòng
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                minHeight: '42px',
                                lineHeight: '1.4'
                            }}
                            title={product.name} // Di chuột vào sẽ hiện full tên
                        >
                            {product.name}
                        </Card.Title>

                        <div className="mt-auto pt-2 border-top border-light">
                            <Card.Text className="text-danger fw-bold fs-5 mb-0">
                                {product.price_vnd?.toLocaleString()} đ
                            </Card.Text>
                            {product.status === 'PRE_ORDER' && (
                                <small className="text-muted fst-italic">Cọc trước: {(product.depositAmount || product.price_vnd * 0.5)?.toLocaleString()} đ</small>
                            )}
                        </div>
                    </Card.Body>
                </Link>

                {/* Footer Button */}
                <Card.Footer className="bg-white border-0 p-3 pt-0">
                    <Link to={`/products/${product.id}`} className="btn btn-outline-danger w-100 fw-bold">
                        <i className="bi bi-cart-plus me-2"></i>
                        {product.status === 'PRE_ORDER' ? 'ĐẶT TRƯỚC NGAY' : 'THÊM VÀO GIỎ'}
                    </Link>
                </Card.Footer>
            </Card>
        </Col>
    );
};

const HomePage = () => {
    const { t, i18n } = useTranslation();

    const [preOrderProducts, setPreOrderProducts] = useState([]);
    const [inStockProducts, setInStockProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            setError(null);

            try {
                const response = await api.get(`/products?lang=${i18n.language}`);
                const allProducts = response.data.content || response.data;
                
                // Tách list sản phẩm ra làm 2 mảng (Tối đa lấy 8 cái mỗi loại lên trang chủ)
                const preOrders = allProducts.filter(p => p.status === 'PRE_ORDER').slice(0, 4);
                const inStocks = allProducts.filter(p => p.status !== 'PRE_ORDER').slice(0, 8);

                setPreOrderProducts(preOrders);
                setInStockProducts(inStocks);

            } catch (err) {
                console.error('API Error:', err);
                setError('Không thể tải sản phẩm. Vui lòng kiểm tra kết nối.');
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [i18n.language]);

    return (
        <div className="bg-light pb-5">
            <BannerSlider />

            <Container>
                {/* Trust Section - Giữ nguyên của bạn */}
                <Row className="mb-5 text-center g-4 mt-2">
                    {[
                        { icon: 'bi-box-seam', color: 'primary', title: t('home.trust1.title'), desc: t('home.trust1.desc') },
                        { icon: 'bi-patch-check', color: 'success', title: t('home.trust2.title'), desc: t('home.trust2.desc') },
                        { icon: 'bi-headset', color: 'danger', title: t('home.trust3.title'), desc: t('home.trust3.desc') },
                    ].map((item, index) => (
                        <Col md={4} key={index}>
                            <Card className="border-0 shadow-sm h-100 py-3">
                                <Card.Body>
                                    <i className={`bi ${item.icon} fs-1 text-${item.color} mb-3 d-block`} />
                                    <h5 className="fw-bold">{item.title}</h5>
                                    <p className="text-muted mb-0">{item.desc}</p>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>

                {loading && (
                    <div className="text-center my-5 py-5">
                        <Spinner animation="border" variant="danger" />
                    </div>
                )}

                {error && (
                    <Alert variant="danger" className="text-center my-5 shadow-sm">
                        <i className="bi bi-exclamation-triangle-fill me-2"></i> {error}
                    </Alert>
                )}

                {!loading && !error && (
                    <>
                        {/* SECTION 1: HOT PRE-ORDER */}
                        {preOrderProducts.length > 0 && (
                            <div className="mb-5">
                                <div className="d-flex justify-content-between align-items-center mb-4 border-bottom border-warning pb-2">
                                    <h3 className="fw-bold text-uppercase mb-0 text-warning text-darken">
                                        <i className="bi bi-fire text-danger me-2"></i> Hot Pre-order
                                    </h3>
                                    <Link to="/products?status=PRE_ORDER" className="text-decoration-none text-muted fw-bold hover-danger">
                                        Xem tất cả <i className="bi bi-chevron-right"></i>
                                    </Link>
                                </div>
                                <Row className="g-4">
                                    {preOrderProducts.map((product) => (
                                        <ProductCard key={product.id} product={product} t={t} />
                                    ))}
                                </Row>
                            </div>
                        )}

                        {/* SECTION 2: HÀNG SẴN MỚI VỀ */}
                        <div className="mb-5">
                            <div className="d-flex justify-content-between align-items-center mb-4 border-bottom border-primary pb-2">
                                <h3 className="fw-bold text-uppercase mb-0 text-primary">
                                    <i className="bi bi-box2-heart me-2"></i> Hàng sẵn mới về
                                </h3>
                                <Link to="/products" className="text-decoration-none text-muted fw-bold hover-primary">
                                    Xem tất cả <i className="bi bi-chevron-right"></i>
                                </Link>
                            </div>
                            <Row className="g-4">
                                {inStockProducts.length > 0 ? (
                                    inStockProducts.map((product) => (
                                        <ProductCard key={product.id} product={product} t={t} />
                                    ))
                                ) : (
                                    <div className="text-center text-muted w-100 py-5">Chưa có sản phẩm nào.</div>
                                )}
                            </Row>
                        </div>
                    </>
                )}
            </Container>
        </div>
    );
};

export default HomePage;