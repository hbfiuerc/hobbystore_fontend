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
    const [lang, setLang] = useState('vi'); // Có thể lấy từ Context nếu muốn đồng bộ toàn web

    useEffect(() => {
        fetchProductDetail();
    }, [id, lang]);

    const fetchProductDetail = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/products/${id}?lang=${lang}`);
            const data = response.data;
            setProduct(data);
            
            // Mặc định hiển thị ảnh thumbnail
            setMainImage(data.thumbnail || "https://placehold.co/400x400?text=No+Image");
        } catch (error) {
            console.error("Lỗi:", error);
            alert("Không tìm thấy sản phẩm!");
            navigate('/');
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = () => {
        // Logic Đơn giản: Lưu vào LocalStorage
        const cartItem = {
            productId: product.id,
            name: product.name,
            price: product.price_vnd,
            thumbnail: product.thumbnail,
            quantity: parseInt(quantity)
        };

        // Lấy giỏ hàng cũ
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        
        // Kiểm tra xem sản phẩm đã có trong giỏ chưa
        const existingItem = cart.find(item => item.productId === product.id);
        if (existingItem) {
            existingItem.quantity += parseInt(quantity);
        } else {
            cart.push(cartItem);
        }

        // Lưu lại
        localStorage.setItem('cart', JSON.stringify(cart));
        
        // Thông báo và chuyển sang trang thanh toán (hoặc giỏ hàng)
        const confirmCheckout = window.confirm("Đã thêm vào giỏ hàng! Bạn có muốn thanh toán ngay không?");
        if (confirmCheckout) {
            navigate('/checkout'); // Chúng ta sẽ làm trang này tiếp theo
        }
    };

    if (loading) return <Container className="text-center py-5"><Spinner animation="border" /></Container>;
    if (!product) return null;

    return (
        <Container className="py-5">
            {/* Nút chuyển ngữ nhanh ở trang chi tiết */}
            <div className="d-flex justify-content-end mb-3">
                 <Form.Select style={{width: '120px'}} value={lang} onChange={(e) => setLang(e.target.value)}>
                    <option value="vi">Tiếng Việt</option>
                    <option value="ja">日本語</option>
                </Form.Select>
            </div>

            <Row>
                {/* CỘT TRÁI: HÌNH ẢNH */}
                <Col md={6}>
                    <div className="border rounded p-2 mb-3 d-flex justify-content-center bg-white">
                        <Image src={mainImage} fluid style={{ maxHeight: '450px' }} />
                    </div>
                    {/* List ảnh nhỏ (Giả sử API trả về list ảnh, ở đây demo dùng lại ảnh thumbnail) */}
                    <div className="d-flex gap-2 overflow-auto">
                        <Image 
                            src={product.thumbnail} 
                            thumbnail 
                            style={{ width: '80px', height: '80px', cursor: 'pointer', borderColor: mainImage === product.thumbnail ? '#0d6efd' : '' }}
                            onClick={() => setMainImage(product.thumbnail)}
                        />
                        {/* Nếu có thêm ảnh khác trong list images thì map ra đây */}
                    </div>
                </Col>

                {/* CỘT PHẢI: THÔNG TIN */}
                <Col md={6}>
                    <h2 className="fw-bold">{product.name}</h2>
                    <p className="text-muted">Mã SP: {product.sku}</p>
                    
                    <h3 className="text-danger fw-bold my-3">
                        {product.price_vnd.toLocaleString()} đ
                        <small className="text-muted fs-6 ms-2 text-decoration-line-through">
                            {(product.price_jpy * 200).toLocaleString()} đ
                        </small>
                    </h3>

                    <div className="mb-3">
                        Trạng thái: {' '}
                        {product.status === 'IN_STOCK' ? (
                            <Badge bg="success">Còn hàng</Badge>
                        ) : product.status === 'OUT_OF_STOCK' ? (
                            <Badge bg="secondary">Hết hàng</Badge>
                        ) : (
                            <Badge bg="warning" text="dark">Đặt trước (Pre-order)</Badge>
                        )}
                    </div>

                    <p>{product.description}</p>

                    {/* Chọn số lượng */}
                    {product.status !== 'OUT_OF_STOCK' && (
                        <div className="d-flex align-items-center mb-4">
                            <span className="me-3 fw-bold">Số lượng:</span>
                            <Form.Control 
                                type="number" 
                                min="1" 
                                max={product.stock_quantity}
                                value={quantity} 
                                onChange={(e) => setQuantity(e.target.value)}
                                style={{ width: '80px' }}
                            />
                            <span className="ms-3 text-muted">({product.stock_quantity} sản phẩm có sẵn)</span>
                        </div>
                    )}

                    <div className="d-grid gap-2">
                        <Button 
                            variant="primary" 
                            size="lg" 
                            disabled={product.status === 'OUT_OF_STOCK'}
                            onClick={handleAddToCart}
                        >
                            {product.status === 'PRE_ORDER' ? 'ĐẶT TRƯỚC NGAY' : 'THÊM VÀO GIỎ HÀNG'}
                        </Button>
                    </div>
                </Col>
            </Row>
        </Container>
    );
};

export default ProductDetailPage;