import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Form, Carousel, Badge } from 'react-bootstrap';
import api from '../services/api';
import { Link } from 'react-router-dom';

const HomePage = () => {
    const [products, setProducts] = useState([]);
    const [lang, setLang] = useState('vi'); 

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await api.get(`/products?lang=${lang}`);
                setProducts(response.data); 
            } catch (error) {
                console.error("Lỗi gọi API:", error);
                setProducts([]); 
            }
        };
        fetchProducts();
    }, [lang]);

    return (
        <div className="bg-light pb-5">
            {/* 1. HERO BANNER (SLIDER) */}
            <Carousel className="mb-5 shadow-sm">
                <Carousel.Item>
                    <img
                        className="d-block w-100"
                        src="https://placehold.co/1200x400/212529/FFFFFF?text=Gundam+Series+-+Moi+Cap+Ben"
                        alt="Gundam Banner"
                        style={{ height: '400px', objectFit: 'cover' }}
                    />
                    <Carousel.Caption className="bg-dark bg-opacity-50 rounded p-3 mb-4">
                        <h2 className="fw-bold text-uppercase">Khám Phá Thế Giới Gundam</h2>
                        <p className="fs-5">Mô hình lắp ráp chính hãng từ Bandai Namco Nhật Bản.</p>
                    </Carousel.Caption>
                </Carousel.Item>
                <Carousel.Item>
                    <img
                        className="d-block w-100"
                        src="https://placehold.co/1200x400/0d6efd/FFFFFF?text=Nendoroid+Chinh+Hang"
                        alt="Nendoroid Banner"
                        style={{ height: '400px', objectFit: 'cover' }}
                    />
                    <Carousel.Caption className="bg-dark bg-opacity-50 rounded p-3 mb-4">
                        <h2 className="fw-bold text-uppercase">Nendoroid Dễ Thương</h2>
                        <p className="fs-5">Pre-order ngay các mẫu Nendoroid mới nhất từ Good Smile Company.</p>
                    </Carousel.Caption>
                </Carousel.Item>
            </Carousel>

            <Container>
                {/* 2. CHÍNH SÁCH CỬA HÀNG (TRUST BADGES) */}
                <Row className="mb-5 text-center g-4">
                    <Col md={4}>
                        <Card className="border-0 shadow-sm h-100 py-3">
                            <Card.Body>
                                <i className="bi bi-box-seam fs-1 text-primary mb-3 d-block"></i>
                                <h5 className="fw-bold">Giao Hàng Tốc Độ</h5>
                                <p className="text-muted mb-0">Miễn phí vận chuyển cho đơn hàng từ 1.000.000đ</p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={4}>
                        <Card className="border-0 shadow-sm h-100 py-3">
                            <Card.Body>
                                <i className="bi bi-patch-check fs-1 text-success mb-3 d-block"></i>
                                <h5 className="fw-bold">Chính Hãng 100%</h5>
                                <p className="text-muted mb-0">Cam kết hàng nhập khẩu trực tiếp từ Nhật Bản</p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={4}>
                        <Card className="border-0 shadow-sm h-100 py-3">
                            <Card.Body>
                                <i className="bi bi-headset fs-1 text-danger mb-3 d-block"></i>
                                <h5 className="fw-bold">Hỗ Trợ Tận Tâm</h5>
                                <p className="text-muted mb-0">Tư vấn chọn mẫu và hỗ trợ lắp ráp mô hình</p>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>

                {/* 3. KHU VỰC SẢN PHẨM MỚI NHẤT */}
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 border-bottom pb-3">
                    <h2 className="fw-bold text-uppercase mb-3 mb-md-0">
                        <span className="text-danger">🔥</span> Sản phẩm mới nhất
                    </h2>
                    
                    {/* Bộ chuyển đổi ngôn ngữ thu gọn */}
                    <Form.Select 
                        style={{ width: '160px' }} 
                        value={lang} 
                        onChange={(e) => setLang(e.target.value)}
                        className="shadow-sm border-primary"
                    >
                        <option value="vi">🇻🇳 Tiếng Việt</option>
                        <option value="ja">🇯🇵 日本語</option>
                        <option value="en">🇺🇸 English</option>
                    </Form.Select>
                </div>
                
                <Row className="g-4">
                    {products?.map((product) => (
                        <Col key={product.id} xl={3} lg={4} md={6} sm={6}>
                            <Card className="h-100 shadow-sm border-0 position-relative" style={{ transition: 'transform 0.2s', cursor: 'pointer' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                                
                                {/* Badge Mới / Trạng thái */}
                                <div className="position-absolute top-0 start-0 p-2 z-1">
                                    {product.status === 'PRE_ORDER' ? (
                                        <Badge bg="warning" text="dark" className="px-2 py-1">PRE-ORDER</Badge>
                                    ) : (
                                        <Badge bg="danger" className="px-2 py-1">NEW</Badge>
                                    )}
                                </div>

                                <Link to={`/products/${product.id}`} className="text-decoration-none text-dark">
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
                                            {product.price_jpy && (
                                                <small className="text-muted text-decoration-line-through">
                                                    {(product.price_jpy * 200).toLocaleString()} đ
                                                </small>
                                            )}
                                        </div>
                                    </Card.Body>
                                </Link>
                                <Card.Footer className="bg-white border-0 p-3 pt-0 mt-2">
                                    <Link to={`/products/${product.id}`} className="btn btn-outline-primary w-100 fw-bold">
                                        XEM CHI TIẾT
                                    </Link>
                                </Card.Footer>
                            </Card>
                        </Col>
                    ))}

                    {products.length === 0 && (
                        <div className="text-center text-muted my-5 py-5 bg-white rounded shadow-sm w-100">
                            <i className="bi bi-box2 fs-1 mb-3 d-block"></i>
                            <h4>Hiện chưa có sản phẩm nào.</h4>
                            <p>Vui lòng quay lại sau nhé!</p>
                        </div>
                    )}
                </Row>
            </Container>
        </div>
    );
};

export default HomePage;