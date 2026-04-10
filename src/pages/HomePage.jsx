import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Badge, Spinner, Alert } from 'react-bootstrap';
import api from '../services/api';
import { Link ,useLocation} from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import BannerSlider from '../components/BannerSlider';


const ProductCard = ({ product, t }) => {
    return (
        <Col xl={3} lg={4} md={6} sm={6}>
            <Card
                className="h-100 shadow-sm border-0 position-relative"
                style={{ transition: 'all 0.2s ease', cursor: 'pointer' }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-5px)')}
                onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
            >
                {/* Badge */}
                <div className="position-absolute top-0 start-0 p-2 z-1">
                    {product.status === 'PRE_ORDER' ? (
                        <Badge bg="warning" text="dark">PRE-ORDER</Badge>
                    ) : (
                        <Badge bg="danger">NEW</Badge>
                    )}
                </div>

                <Link
                    to={`/products/${product.id}`}
                    className="text-decoration-none text-dark d-flex flex-column h-100"
                >
                    {/* Image */}
                    <div className="bg-white p-3 text-center" style={{ height: 250 }}>
                        <Card.Img
                            variant="top"
                            src={product.thumbnail || 'https://placehold.co/300x300?text=No+Image'}
                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        />
                    </div>

                    {/* Body */}
                    <Card.Body className="d-flex flex-column border-top bg-white">
                        <Card.Title
                            className="fs-6 fw-bold mb-2"
                            style={{ minHeight: 40, lineHeight: 1.4 }}
                        >
                            {product.name}
                        </Card.Title>

                        <div className="mt-auto">
                            <Card.Text className="text-danger fw-bold fs-5 mb-0">
                                {product.price_vnd?.toLocaleString()} đ
                            </Card.Text>
                        </div>
                    </Card.Body>
                </Link>

                {/* Footer */}
                <Card.Footer className="bg-white border-0 p-3 pt-0">
                    <Link to={`/products/${product.id}`} className="btn btn-outline-primary w-100 fw-bold">
                        {t('home.viewDetail', 'XEM CHI TIẾT')}
                    </Link>
                </Card.Footer>
            </Card>
        </Col>
    );
};

const HomePage = () => {
    const { t, i18n } = useTranslation();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            setError(null);

            try {
                const response = await api.get(`/products?lang=${i18n.language}`);
                setProducts(response.data.content || response.data);
            } catch (err) {
                console.error('API Error:', err);
                setError('Không thể tải sản phẩm');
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
                {/* Trust Section */}
                <Row className="mb-5 text-center g-4 mt-2">
                    {[
                        {
                            icon: 'bi-box-seam',
                            color: 'primary',
                            title: t('home.trust1.title'),
                            desc: t('home.trust1.desc'),
                        },
                        {
                            icon: 'bi-patch-check',
                            color: 'success',
                            title: t('home.trust2.title'),
                            desc: t('home.trust2.desc'),
                        },
                        {
                            icon: 'bi-headset',
                            color: 'danger',
                            title: t('home.trust3.title'),
                            desc: t('home.trust3.desc'),
                        },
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

                {/* Header */}
                <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
                    <h2 className="fw-bold text-uppercase mb-0">
                        🔥 {t('home.latestProducts', 'Sản phẩm mới nhất')}
                    </h2>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="text-center my-5">
                        <Spinner animation="border" />
                    </div>
                )}

                {/* Error */}
                {error && (
                    <Alert variant="danger" className="text-center">
                        {error}
                    </Alert>
                )}

                {/* Products */}
                {!loading && !error && (
                    <Row className="g-4">
                        {products.length > 0 ? (
                            products.map((product) => (
                                <ProductCard key={product.id} product={product} t={t} />
                            ))
                        ) : (
                            <div className="text-center text-muted my-5 py-5 bg-white rounded shadow-sm w-100">
                                <i className="bi bi-box2 fs-1 mb-3 d-block"></i>
                                <h4>{t('home.emptyTitle', 'Hiện chưa có sản phẩm nào.')}</h4>
                                <p>{t('home.emptyDesc', 'Vui lòng quay lại sau nhé!')}</p>
                            </div>
                        )}
                    </Row>
                )}
            </Container>
        </div>
    );
};

export default HomePage;