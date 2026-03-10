import { useEffect, useState } from 'react';
// 1. Đã xóa 'Carousel' khỏi import vì chúng ta không dùng trực tiếp ở đây nữa
import { Container, Row, Col, Card, Badge } from 'react-bootstrap'; 
import api from '../services/api';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// 2. IMPORT COMPONENT BANNER SLIDER VỪA TẠO 👇
import BannerSlider from '../components/BannerSlider';

const HomePage = () => {
    const { t, i18n } = useTranslation(); 
    const [products, setProducts] = useState([]);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await api.get(`/products?lang=${i18n.language}`);
                setProducts(response.data.content || response.data);
            } catch (error) {
                console.error("Lỗi gọi API:", error);
                setProducts([]); 
            }
        };
        fetchProducts();
    }, [i18n.language]);

    return (
        <div className="bg-light pb-5">
            
            {/* 3. GỌI BANNER SLIDER RA ĐÂY (Thay thế cho toàn bộ cục Carousel cũ) 👇 */}
            <BannerSlider />

            <Container>
                {/* CHÍNH SÁCH CỬA HÀNG */}
                <Row className="mb-5 text-center g-4 mt-2">
                    <Col md={4}>
                        <Card className="border-0 shadow-sm h-100 py-3">
                            <Card.Body>
                                <i className="bi bi-box-seam fs-1 text-primary mb-3 d-block"></i>
                                <h5 className="fw-bold">{t('home.trust1.title', 'Giao Hàng Tốc Độ')}</h5>
                                <p className="text-muted mb-0">{t('home.trust1.desc', 'Miễn phí vận chuyển cho đơn hàng từ 1.000.000đ')}</p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={4}>
                        <Card className="border-0 shadow-sm h-100 py-3">
                            <Card.Body>
                                <i className="bi bi-patch-check fs-1 text-success mb-3 d-block"></i>
                                <h5 className="fw-bold">{t('home.trust2.title', 'Chính Hãng 100%')}</h5>
                                <p className="text-muted mb-0">{t('home.trust2.desc', 'Cam kết hàng nhập khẩu trực tiếp từ Nhật Bản')}</p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={4}>
                        <Card className="border-0 shadow-sm h-100 py-3">
                            <Card.Body>
                                <i className="bi bi-headset fs-1 text-danger mb-3 d-block"></i>
                                <h5 className="fw-bold">{t('home.trust3.title', 'Hỗ Trợ Tận Tâm')}</h5>
                                <p className="text-muted mb-0">{t('home.trust3.desc', 'Tư vấn chọn mẫu và hỗ trợ lắp ráp mô hình')}</p>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>

                {/* KHU VỰC SẢN PHẨM MỚI NHẤT */}
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 border-bottom pb-3">
                    <h2 className="fw-bold text-uppercase mb-3 mb-md-0">
                        <span className="text-danger">🔥</span> {t('home.latestProducts', 'Sản phẩm mới nhất')}
                    </h2>
                </div>
                
                <Row className="g-4">
                    {products?.map((product) => (
                        <Col key={product.id} xl={3} lg={4} md={6} sm={6}>
                            <Card className="h-100 shadow-sm border-0 position-relative" style={{ transition: 'transform 0.2s', cursor: 'pointer' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                                
                                <div className="position-absolute top-0 start-0 p-2 z-1">
                                    {product.status === 'PRE_ORDER' ? (
                                        <Badge bg="warning" text="dark" className="px-2 py-1">PRE-ORDER</Badge>
                                    ) : (
                                        <Badge bg="danger" className="px-2 py-1">NEW</Badge>
                                    )}
                                </div>

                                <Link to={`/products/${product.id}`} className="text-decoration-none text-dark d-flex flex-column h-100">
                                    <div className="bg-white p-3 text-center" style={{ height: '250px' }}>
                                        <Card.Img 
                                            variant="top" 
                                            src={product.thumbnail || "https://placehold.co/300x300?text=No+Image"} 
                                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                        />
                                    </div>
                                    <Card.Body className="d-flex flex-column border-top bg-white">
                                        <Card.Title className="fs-6 mb-2 fw-bold text-truncate-2" style={{minHeight: '40px', lineHeight: '1.4'}}>
                                            {product.name}
                                        </Card.Title>
                                        
                                        <div className="mt-auto">
                                            <Card.Text className="text-danger fw-bold fs-5 mb-0">
                                                {product.price_vnd?.toLocaleString()} đ
                                            </Card.Text>
                                        </div>
                                    </Card.Body>
                                </Link>
                                <Card.Footer className="bg-white border-0 p-3 pt-0 mt-2">
                                    <Link to={`/products/${product.id}`} className="btn btn-outline-primary w-100 fw-bold">
                                        {t('home.viewDetail', 'XEM CHI TIẾT')}
                                    </Link>
                                </Card.Footer>
                            </Card>
                        </Col>
                    ))}

                    {products.length === 0 && (
                        <div className="text-center text-muted my-5 py-5 bg-white rounded shadow-sm w-100">
                            <i className="bi bi-box2 fs-1 mb-3 d-block"></i>
                            <h4>{t('home.emptyTitle', 'Hiện chưa có sản phẩm nào.')}</h4>
                            <p>{t('home.emptyDesc', 'Vui lòng quay lại sau nhé!')}</p>
                        </div>
                    )}
                </Row>
            </Container>
        </div>
    );
};

export default HomePage;