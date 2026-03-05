import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Container, Row, Col, Card, Spinner, Alert, Badge } from 'react-bootstrap';
import api from '../services/api';

const SearchPage = () => {
    // Lấy từ khóa từ URL (VD: ?keyword=luffy)
    const [searchParams] = useSearchParams();
    const keyword = searchParams.get('keyword') || '';
    
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Nếu không có từ khóa thì không gọi API
        if (!keyword.trim()) return;

        const fetchSearchResults = async () => {
            setLoading(true);
            setError(null);
            try {
                // Gọi API tìm kiếm xuống Backend (truyền thêm lang=vi để lấy tiếng Việt)
                const res = await api.get('/products/search', {
                    params: { 
                        keyword: keyword,
                        lang: 'vi' 
                    }
                });
                if (res.data && res.data.content) {
                    setProducts(res.data.content); // Lấy mảng sản phẩm bên trong 'content'
                } else {
                    setProducts(res.data || []);   // Phòng hờ backend trả về null
                }
            } catch (err) {
                console.error("Lỗi khi tìm kiếm:", err);
                setError("Có lỗi xảy ra khi tải kết quả tìm kiếm.");
            } finally {
                setLoading(false);
            }
        };

        fetchSearchResults();
    }, [keyword]); // Chạy lại mỗi khi keyword trên URL thay đổi

    // Hàm format tiền tệ
    const formatMoney = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
    };

    return (
        <Container className="py-5">
            <h3 className="mb-4">
                🔍 Kết quả tìm kiếm cho: <span className="text-primary">"{keyword}"</span>
            </h3>

            {/* Trạng thái Loading */}
            {loading && (
                <div className="text-center py-5">
                    <Spinner animation="border" variant="primary" />
                    <p className="mt-2 text-muted">Đang tìm kiếm...</p>
                </div>
            )}

            {/* Trạng thái Lỗi */}
            {error && <Alert variant="danger">{error}</Alert>}

            {/* Trạng thái Không tìm thấy */}
            {!loading && !error && products.length === 0 && keyword && (
                <div className="text-center py-5 bg-white shadow-sm rounded">
                    <i className="bi bi-emoji-frown fs-1 text-muted mb-3 d-block"></i>
                    <h5>Rất tiếc, không tìm thấy sản phẩm nào khớp với "{keyword}"</h5>
                    <p className="text-muted">Vui lòng thử lại với từ khóa khác (Ví dụ: Nendoroid, Figma, Luffy...)</p>
                    <Link to="/" className="btn btn-outline-primary mt-3">Quay lại trang chủ</Link>
                </div>
            )}

            {/* Hiển thị danh sách sản phẩm */}
            {!loading && !error && products.length > 0 && (
                <Row className="g-4">
                    {products.map((product) => (
                        <Col key={product.id} xs={6} md={4} lg={3}>
                            <Card className="h-100 shadow-sm border-0 product-card">
                                {/* Ảnh sản phẩm (Dùng padding-bottom để giữ khung vuông) */}
                                <div style={{ position: 'relative', paddingBottom: '100%', backgroundColor: '#f8f9fa' }}>
                                    <Link to={`/products/${product.id}`}>
                                        <Card.Img 
                                            variant="top" 
                                            src={product.thumbnail || "https://via.placeholder.com/300?text=No+Image"} 
                                            alt={product.name}
                                            style={{ 
                                                position: 'absolute', top: 0, left: 0, 
                                                width: '100%', height: '100%', 
                                                objectFit: 'contain', padding: '10px'
                                            }}
                                            onError={(e) => { e.target.src = "https://via.placeholder.com/300?text=Lỗi+Ảnh" }} 
                                        />
                                    </Link>
                                    {/* Badge Trạng thái kho */}
                                    {product.stock_quantity <= 0 && (
                                        <Badge bg="danger" className="position-absolute top-0 end-0 m-2">
                                            Hết hàng
                                        </Badge>
                                    )}
                                </div>
                                
                                <Card.Body className="d-flex flex-column">
                                    <Link to={`/products/${product.id}`} className="text-decoration-none text-dark">
                                        <Card.Title className="fs-6 fw-bold mb-2 text-truncate-2" style={{ minHeight: '40px' }}>
                                            {product.name}
                                        </Card.Title>
                                    </Link>
                                    
                                    <div className="mt-auto">
                                        <div className="text-danger fw-bold fs-5 mb-3">
                                            {formatMoney(product.price_vnd)}
                                        </div>
                                        <Link to={`/products/${product.id}`} className="btn btn-outline-primary w-100">
                                            Xem chi tiết
                                        </Link>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>
            )}
        </Container>
    );
};

export default SearchPage;