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
                
                // Mặc định hiển thị ảnh thumbnail, nếu không có thì dùng ảnh demo
                setMainImage(data.thumbnail || "https://placehold.co/400x400?text=No+Image");
            } catch (error) {
                console.error("Lỗi:", error);
                alert("Không tìm thấy sản phẩm!");
                navigate('/');
            } finally {
                setLoading(false);
            }
        };

        fetchProductDetail();
    }, [id, lang]);

    const handleAddToCart = () => {
        // Logic Đơn giản: Lưu vào LocalStorage
        const cartItem = {
            productId: product.id,
            name: product.name || "Sản phẩm",
            price: product.price_vnd || 0,
            thumbnail: product.thumbnail || "https://placehold.co/100x100?text=No+Image",
            quantity: parseInt(quantity)
        };

        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        
        const existingItem = cart.find(item => item.productId === product.id);
        if (existingItem) {
            existingItem.quantity += parseInt(quantity);
        } else {
            cart.push(cartItem);
        }

        localStorage.setItem('cart', JSON.stringify(cart));
        
        // Cập nhật lại Context Giỏ hàng nếu có, ở đây dùng tạm window.confirm
        const confirmCheckout = window.confirm("Đã thêm vào giỏ hàng! Bạn có muốn đến giỏ hàng ngay không?");
        if (confirmCheckout) {
            navigate('/cart'); 
            window.location.reload(); // Ép tải lại trang để Header cập nhật số lượng giỏ hàng
        }
    };

    if (loading) return <Container className="text-center py-5"><Spinner animation="border" variant="primary" /></Container>;
    if (!product) return null;

    return (
        <Container className="py-5">
            {/* Nút chuyển ngữ */}
            <div className="d-flex justify-content-end mb-4">
                 <Form.Select style={{width: '150px'}} value={lang} onChange={(e) => setLang(e.target.value)} className="shadow-sm">
                    <option value="vi">🇻🇳 Tiếng Việt</option>
                    <option value="ja">🇯🇵 日本語</option>
                </Form.Select>
            </div>

            <Row className="g-5">
                {/* CỘT TRÁI: HÌNH ẢNH */}
                <Col md={6}>
                    <div className="border rounded p-3 mb-3 d-flex justify-content-center bg-light shadow-sm">
                        <Image src={mainImage} fluid style={{ maxHeight: '450px', objectFit: 'contain' }} />
                    </div>
                    {/* List ảnh nhỏ */}
                    <div className="d-flex gap-2 overflow-auto">
                        <Image 
                            src={product.thumbnail || "https://placehold.co/400x400?text=No+Image"} 
                            thumbnail 
                            style={{ 
                                width: '80px', height: '80px', cursor: 'pointer', objectFit: 'cover',
                                borderColor: mainImage === product.thumbnail ? '#0d6efd' : '#dee2e6',
                                borderWidth: mainImage === product.thumbnail ? '2px' : '1px'
                            }}
                            onClick={() => setMainImage(product.thumbnail || "https://placehold.co/400x400?text=No+Image")}
                        />
                    </div>
                </Col>

                {/* CỘT PHẢI: THÔNG TIN */}
                <Col md={6}>
                    <h2 className="fw-bold mb-3">{product.name || "Chưa có tên"}</h2>
                    <p className="text-muted mb-2">Mã SP: <span className="fw-bold">{product.sku || "N/A"}</span></p>
                    
                    <h3 className="text-danger fw-bold my-4">
                        {/* Bọc || 0 để phòng trường hợp price null */}
                        {(product.price_vnd || 0).toLocaleString()} đ
                        
                        {/* Chỉ hiện quy đổi giá Yên nếu Backend có trả về price_jpy */}
                        {product.price_jpy && (
                            <small className="text-muted fs-6 ms-3 text-decoration-line-through">
                                ~ {(product.price_jpy * 200).toLocaleString()} đ
                            </small>
                        )}
                    </h3>

                    <div className="mb-4 d-flex align-items-center">
                        <span className="me-2">Trạng thái:</span>
                        {product.status === 'IN_STOCK' ? (
                            <Badge bg="success" className="fs-6 px-3 py-2">Có sẵn hàng</Badge>
                        ) : product.status === 'OUT_OF_STOCK' ? (
                            <Badge bg="secondary" className="fs-6 px-3 py-2">Hết hàng</Badge>
                        ) : (
                            <Badge bg="warning" text="dark" className="fs-6 px-3 py-2">Pre-order</Badge>
                        )}
                    </div>

                    <p className="mb-4" style={{ lineHeight: '1.8' }}>
                        {product.description || "Chưa có thông tin mô tả chi tiết cho sản phẩm này."}
                    </p>

                    {/* Chọn số lượng */}
                    {product.status !== 'OUT_OF_STOCK' && (
                        <div className="d-flex align-items-center mb-4 bg-light p-3 rounded">
                            <span className="me-3 fw-bold">Số lượng:</span>
                            <Form.Control 
                                type="number" 
                                min="1" 
                                max={product.stock_quantity || 1}
                                value={quantity} 
                                onChange={(e) => setQuantity(e.target.value)}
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
                            className="py-3 fw-bold"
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