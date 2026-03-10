import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Button, Form, Badge, Spinner, Image } from 'react-bootstrap';
import api from '../services/api';

const ProductDetailPage = () => {
    const { id } = useParams(); // Lấy ID từ URL
    const navigate = useNavigate();
    
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [mainImage, setMainImage] = useState(''); // Ảnh đang hiển thị to
    const [lang, setLang] = useState('vi'); 

    useEffect(() => {
        const fetchProductDetail = async () => {
            try {
                setLoading(true);
                const response = await api.get(`/products/${id}?lang=${lang}`);
                const data = response.data;
                setProduct(data);
                
                // 🌟 MỚI: Ưu tiên lấy ảnh đầu tiên trong mảng images, nếu không có mới dùng thumbnail
                if (data.images && data.images.length > 0) {
                    setMainImage(data.images[0]);
                } else {
                    setMainImage(data.thumbnail || "https://placehold.co/400x400?text=No+Image");
                }
            } catch (error) {
                console.error("Lỗi:", error);
                alert("Không tìm thấy sản phẩm!");
                navigate('/');
            } finally {
                setLoading(false);
            }
        };

        fetchProductDetail();
    }, [id, lang, navigate]);

    const handleAddToCart = () => {
        // Logic Đơn giản: Lưu vào LocalStorage
        const cartItem = {
            productId: product.id,
            name: product.name || "Sản phẩm",
            price: product.price_vnd || 0,
            thumbnail: product.thumbnail || "https://placehold.co/100x100?text=No+Image",
            quantity: parseInt(quantity),
            sku: product.sku // Thêm SKU cho đầy đủ
        };

        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        
        const existingItem = cart.find(item => item.productId === product.id);
        if (existingItem) {
            existingItem.quantity += parseInt(quantity);
        } else {
            cart.push(cartItem);
        }

        localStorage.setItem('cart', JSON.stringify(cart));
        
        // 🌟 MỚI: Phát tín hiệu để Header tự động cập nhật số lượng giỏ hàng mà không cần reload web
        window.dispatchEvent(new Event('storage'));
        
        const confirmCheckout = window.confirm("Đã thêm vào giỏ hàng! Bạn có muốn đến giỏ hàng ngay không?");
        if (confirmCheckout) {
            navigate('/cart'); 
        }
    };

    if (loading) return <Container className="text-center py-5"><Spinner animation="border" variant="primary" /></Container>;
    if (!product) return null;

    return (
        <Container className="py-5">
            <Row className="g-5">
                {/* CỘT TRÁI: HÌNH ẢNH */}
                <Col md={6}>
                    <div className="border rounded p-3 mb-3 d-flex justify-content-center bg-light shadow-sm" style={{ height: '450px' }}>
                        <Image src={mainImage} fluid style={{ maxHeight: '100%', objectFit: 'contain' }} />
                    </div>
                    
                    {/* 🌟 MỚI: List ảnh nhỏ (Gallery) */}
                    <div className="d-flex gap-2 overflow-auto pb-2">
                        {product.images && product.images.length > 0 ? (
                            product.images.map((imgUrl, index) => (
                                <Image 
                                    key={index}
                                    src={imgUrl} 
                                    thumbnail 
                                    style={{ 
                                        width: '80px', height: '80px', cursor: 'pointer', objectFit: 'cover', flexShrink: 0,
                                        borderColor: mainImage === imgUrl ? '#0d6efd' : '#dee2e6',
                                        borderWidth: mainImage === imgUrl ? '2px' : '1px'
                                    }}
                                    onClick={() => setMainImage(imgUrl)}
                                />
                            ))
                        ) : (
                            <Image 
                                src={product.thumbnail || "https://placehold.co/400x400?text=No+Image"} 
                                thumbnail 
                                style={{ 
                                    width: '80px', height: '80px', cursor: 'pointer', objectFit: 'cover',
                                    borderColor: '#0d6efd',
                                    borderWidth: '2px'
                                }}
                            />
                        )}
                    </div>
                </Col>

                {/* CỘT PHẢI: THÔNG TIN */}
                <Col md={6}>
                    <div className="mb-2">
                        {product.status === 'IN_STOCK' ? (
                            <Badge bg="success" className="fs-6 px-3 py-2">Có sẵn hàng</Badge>
                        ) : product.status === 'OUT_OF_STOCK' ? (
                            <Badge bg="secondary" className="fs-6 px-3 py-2">Hết hàng</Badge>
                        ) : (
                            <Badge bg="warning" text="dark" className="fs-6 px-3 py-2">Pre-order</Badge>
                        )}
                    </div>

                    <h2 className="fw-bold mb-3">{product.name || "Chưa có tên"}</h2>
                    <p className="text-muted mb-2">Mã SP: <span className="fw-bold">{product.sku || "N/A"}</span></p>
                    
                    <h3 className="text-danger fw-bold my-4 bg-light p-3 rounded border">
                        {/* Bọc || 0 để phòng trường hợp price null */}
                        {(product.price_vnd || 0).toLocaleString()} đ
                        
                        {/* Chỉ hiện quy đổi giá Yên nếu Backend có trả về price_jpy */}
                        {product.price_jpy && (
                            <small className="text-muted fs-6 ms-3">
                                (≈ {(product.price_jpy).toLocaleString()} ¥)
                            </small>
                        )}
                    </h3>

                    <p className="mb-4 text-muted" style={{ lineHeight: '1.8', whiteSpace: 'pre-wrap' }}>
                        {product.description || "Chưa có thông tin mô tả chi tiết cho sản phẩm này."}
                    </p>

                    {/* Chọn số lượng */}
                    {product.status !== 'OUT_OF_STOCK' && (
                        <div className="d-flex align-items-center mb-4 bg-light p-3 rounded border">
                            <span className="me-3 fw-bold">Số lượng:</span>
                            <Form.Control 
                                type="number" 
                                min="1" 
                                max={product.stock_quantity || 1}
                                value={quantity} 
                                onChange={(e) => {
                                    const val = parseInt(e.target.value);
                                    if (!isNaN(val)) {
                                        // Không cho nhập quá số lượng tồn kho hoặc nhỏ hơn 1
                                        setQuantity(Math.min(Math.max(1, val), product.stock_quantity || 1));
                                    } else {
                                        setQuantity(1);
                                    }
                                }}
                                style={{ width: '90px', textAlign: 'center' }}
                            />
                            <span className="ms-3 text-muted">
                                ({product.stock_quantity || 0} sản phẩm trong kho)
                            </span>
                        </div>
                    )}

                    <div className="d-grid gap-2 mt-4">
                        <Button 
                            variant="primary" 
                            size="lg" 
                            className="py-3 fw-bold shadow-sm"
                            disabled={product.status === 'OUT_OF_STOCK' || (product.stock_quantity || 0) <= 0}
                            onClick={handleAddToCart}
                        >
                            <i className="bi bi-cart-plus me-2"></i>
                            {product.status === 'PRE_ORDER' ? 'ĐẶT TRƯỚC NGAY' : 'THÊM VÀO GIỎ HÀNG'}
                        </Button>
                    </div>
                </Col>
            </Row>
        </Container>
    );
};

export default ProductDetailPage;