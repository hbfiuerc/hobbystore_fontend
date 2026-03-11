import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Button, Form, Badge, Spinner, Image } from 'react-bootstrap';
import api from '../services/api';

const ProductDetailPage = () => {
    const { id } = useParams(); 
    const navigate = useNavigate();
    
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [mainImage, setMainImage] = useState('');
    const [lang, setLang] = useState('vi'); 

    // State điều khiển nút Xem thêm / Thu gọn
    const [isExpanded, setIsExpanded] = useState(false);

    useEffect(() => {
        const fetchProductDetail = async () => {
            try {
                setLoading(true);
                const response = await api.get(`/products/${id}?lang=${lang}`);
                const data = response.data;
                setProduct(data);
                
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
        const cartItem = {
            productId: product.id,
            name: product.name || "Sản phẩm",
            price: product.price_vnd || 0,
            thumbnail: product.thumbnail || "https://placehold.co/100x100?text=No+Image",
            quantity: parseInt(quantity),
            sku: product.sku
        };

        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        const existingItem = cart.find(item => item.productId === product.id);
        if (existingItem) {
            existingItem.quantity += parseInt(quantity);
        } else {
            cart.push(cartItem);
        }

        localStorage.setItem('cart', JSON.stringify(cart));
        window.dispatchEvent(new Event('storage'));
        
        const confirmCheckout = window.confirm("Đã thêm vào giỏ hàng! Bạn có muốn đến giỏ hàng ngay không?");
        if (confirmCheckout) {
            navigate('/cart'); 
        }
    };

    if (loading) return <Container className="text-center py-5"><Spinner animation="border" variant="primary" /></Container>;
    if (!product) return null;

    return (
        <Container className="py-5 bg-white mt-4 rounded shadow-sm">
            <Row className="g-5">
                {/* ================= CỘT TRÁI: HÌNH ẢNH & MÔ TẢ ================= */}
                <Col md={6}>
                    {/* HÌNH ẢNH SẢN PHẨM */}
                    <div className="border rounded p-3 mb-3 d-flex justify-content-center bg-light shadow-sm" style={{ height: '450px' }}>
                        <Image src={mainImage} fluid style={{ maxHeight: '100%', objectFit: 'contain' }} />
                    </div>
                    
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
                                style={{ width: '80px', height: '80px', cursor: 'pointer', objectFit: 'cover', borderColor: '#0d6efd', borderWidth: '2px' }}
                            />
                        )}
                    </div>

                    {/* MÔ TẢ SẢN PHẨM (Nằm bên trái dưới ảnh) */}
                    <div className="mt-5 border-top pt-4">
                        <h5 className="fw-bold mb-3 text-uppercase">🔧 Thông tin sản phẩm</h5>
                        
                        {/* Khối chứa nội dung mô tả có hiệu ứng gradient khi thu gọn */}
                        <div 
                            className="text-muted" 
                            style={{ 
                                lineHeight: '1.8', 
                                whiteSpace: 'pre-wrap',
                                maxHeight: isExpanded ? 'none' : '250px', // Đổi chiều cao tối đa khi thu gọn
                                overflow: 'hidden',
                                position: 'relative'
                            }}
                        >
                            {product.description || "Chưa có thông tin mô tả chi tiết cho sản phẩm này."}
                            
                            {/* Khung làm mờ dần ở dưới cùng nếu chưa bấm Xem thêm */}
                            {!isExpanded && (product.description && product.description.length > 200) && (
                                <div style={{
                                    position: 'absolute', bottom: 0, left: 0, right: 0, height: '80px',
                                    backgroundImage: 'linear-gradient(to bottom, transparent, white)'
                                }}></div>
                            )}
                        </div>
                        
                        {/* Nút Xem thêm / Thu gọn */}
                        {product.description && product.description.length > 200 && (
                            <div className="text-center mt-2">
                                <Button 
                                    variant="outline-primary" 
                                    size="sm" 
                                    className="px-4 rounded-pill fw-bold"
                                    onClick={() => setIsExpanded(!isExpanded)}
                                >
                                    {isExpanded ? 'Thu gọn ∧' : 'Xem thêm ∨'}
                                </Button>
                            </div>
                        )}
                    </div>
                </Col>


                {/* ================= CỘT PHẢI: MUA HÀNG & THÔNG TIN CƠ BẢN ================= */}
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
                    
                    <div className="text-muted mb-4 d-flex gap-4 border-bottom pb-3">
                        <span>Mã SP: <strong className="text-dark">{product.sku || "N/A"}</strong></span>
                        <span>Đã bán: <strong className="text-dark">0</strong></span>
                    </div>
                    
                    {/* KHỐI GIÁ */}
                    <div className="bg-light p-3 rounded mb-4 border d-flex align-items-center gap-3">
                        <h2 className="text-danger fw-bold mb-0">
                            {(product.price_vnd || 0).toLocaleString()} đ
                        </h2>
                        {product.price_jpy && (
                            <span className="text-muted fs-6 text-decoration-line-through">
                                (≈ {(product.price_jpy * 200).toLocaleString()} đ)
                            </span>
                        )}
                    </div>

                    {/* THÔNG TIN BỔ SUNG (Hãng, Series, Danh mục) */}
                    <div className="mb-4">
                        <Row className="mb-2">
                            <Col xs={4} className="text-muted">Nhà sản xuất:</Col>
                            <Col xs={8} className="fw-bold text-primary">
                                {product.manufacturer?.name || "Đang cập nhật"}
                            </Col>
                        </Row>
                        <Row className="mb-2">
                            <Col xs={4} className="text-muted">Series (Tác phẩm):</Col>
                            <Col xs={8} className="fw-bold">
                                {product.series?.slug || "Đang cập nhật"}
                            </Col>
                        </Row>
                        <Row className="mb-2">
                            <Col xs={4} className="text-muted">Danh mục:</Col>
                            <Col xs={8} className="fw-bold">
                                {product.category?.slug || "Đang cập nhật"}
                            </Col>
                        </Row>
                    </div>

                    {/* CHỌN SỐ LƯỢNG */}
                    {product.status !== 'OUT_OF_STOCK' && (
                        <div className="d-flex align-items-center mb-4 mt-4">
                            <span className="me-4 text-muted">Số lượng:</span>
                            <div className="d-flex align-items-center border rounded">
                                <Button 
                                    variant="light" 
                                    className="border-0 px-3" 
                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                > - </Button>
                                <Form.Control 
                                    type="number" 
                                    min="1" 
                                    max={product.stock_quantity || 1}
                                    value={quantity} 
                                    onChange={(e) => {
                                        const val = parseInt(e.target.value);
                                        if (!isNaN(val)) {
                                            setQuantity(Math.min(Math.max(1, val), product.stock_quantity || 1));
                                        } else {
                                            setQuantity(1);
                                        }
                                    }}
                                    className="border-0 text-center shadow-none"
                                    style={{ width: '60px' }}
                                />
                                <Button 
                                    variant="light" 
                                    className="border-0 px-3" 
                                    onClick={() => setQuantity(Math.min(product.stock_quantity || 1, quantity + 1))}
                                > + </Button>
                            </div>
                            <span className="ms-4 text-muted small">
                                {product.stock_quantity || 0} sản phẩm có sẵn
                            </span>
                        </div>
                    )}

                    {/* NÚT MUA HÀNG */}
                    <div className="d-flex gap-3 mt-4">
                        <Button 
                            variant="outline-primary" 
                            size="lg" 
                            className="py-3 fw-bold flex-grow-1"
                            disabled={product.status === 'OUT_OF_STOCK' || (product.stock_quantity || 0) <= 0}
                            onClick={handleAddToCart}
                            style={{ backgroundColor: 'rgba(13, 110, 253, 0.1)' }}
                        >
                            <i className="bi bi-cart-plus me-2"></i>
                            THÊM VÀO GIỎ
                        </Button>
                        <Button 
                            variant="primary" 
                            size="lg" 
                            className="py-3 fw-bold flex-grow-1 shadow"
                            disabled={product.status === 'OUT_OF_STOCK' || (product.stock_quantity || 0) <= 0}
                            onClick={() => {
                                handleAddToCart();
                                navigate('/cart');
                            }}
                        >
                            MUA NGAY
                        </Button>
                    </div>

                    <div className="mt-4 p-3 border rounded bg-light text-muted small">
                        <p className="mb-1">✅ <strong>Cam kết chính hãng 100%</strong></p>
                        <p className="mb-1">📦 <strong>Đóng gói cẩn thận</strong>, bọc chống sốc dày dặn</p>
                        <p className="mb-0">📞 Hỗ trợ đổi trả nếu lỗi từ nhà sản xuất</p>
                    </div>
                </Col>
            </Row>
        </Container>
    );
};

export default ProductDetailPage;