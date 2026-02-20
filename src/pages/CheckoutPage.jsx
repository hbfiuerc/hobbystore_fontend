import { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Form, Button, Card, ListGroup, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const CheckoutPage = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [cart, setCart] = useState([]);
    const [totalAmount, setTotalAmount] = useState(0);
    const [loading, setLoading] = useState(false);
    
    // State lưu thông tin form
    const [formData, setFormData] = useState({
        recipientName: '',
        recipientPhone: '',
        shippingAddress: '',
        paymentMethod: 'COD' // Mặc định thanh toán khi nhận hàng
    });

    // 1. Load giỏ hàng từ LocalStorage khi vào trang
    useEffect(() => {
        if (!user) {
            alert("Vui lòng đăng nhập để thanh toán!");
            navigate('/login');
            return;
        }

        const savedCart = JSON.parse(localStorage.getItem('cart')) || [];
        setCart(savedCart); // Cập nhật State

        // SỬA LẠI ĐOẠN TÍNH TỔNG NÀY:
        const total = savedCart.reduce((sum, item) => {
            // Đảm bảo giá và số lượng là số (tránh trường hợp chuỗi "100.000")
            const price = Number(item.price) || 0;
            const quantity = Number(item.quantity) || 1;
            return sum + (price * quantity);
        }, 0);
        
        setTotalAmount(total);
    }, [user, navigate]);

    // 2. Xử lý nhập liệu
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // 3. Xử lý Đặt hàng (Submit)
    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        
        if (cart.length === 0) {
            alert("Giỏ hàng đang trống!");
            return;
        }

        setLoading(true);
        try {
            // Chuẩn bị dữ liệu gửi sang Backend
            const orderPayload = {
                recipientName: formData.recipientName,
                recipientPhone: formData.recipientPhone,
                shippingAddress: formData.shippingAddress,
                paymentMethod: formData.paymentMethod,
                items: cart.map(item => ({
                    productId: item.productId,
                    quantity: item.quantity
                }))
            };

            // Gọi API
            await api.post('/orders', orderPayload);

            // Thành công
            alert("🎉 Đặt hàng thành công!");
            
            // Xóa giỏ hàng
            localStorage.removeItem('cart');
            
            // Chuyển hướng đến trang Lịch sử đơn hàng để xem đơn vừa đặt
            navigate('/my-orders');

        } catch (error) {
            console.error(error);
            alert("Đặt hàng thất bại: " + (error.response?.data || "Lỗi hệ thống"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container className="py-5">
            <h2 className="mb-4 text-center">Thanh Toán Đơn Hàng</h2>
            
            <Row>
                {/* CỘT TRÁI: NHẬP THÔNG TIN */}
                <Col md={7}>
                    <Card className="shadow-sm mb-4">
                        <Card.Header className="bg-primary text-white">
                            Thông tin giao hàng
                        </Card.Header>
                        <Card.Body>
                            <Form onSubmit={handlePlaceOrder} id="checkout-form">
                                <Form.Group className="mb-3">
                                    <Form.Label>Người nhận</Form.Label>
                                    <Form.Control 
                                        type="text" name="recipientName" required 
                                        placeholder="Nhập họ tên người nhận"
                                        value={formData.recipientName} onChange={handleChange}
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>Số điện thoại</Form.Label>
                                    <Form.Control 
                                        type="text" name="recipientPhone" required 
                                        placeholder="Nhập số điện thoại"
                                        value={formData.recipientPhone} onChange={handleChange}
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>Địa chỉ giao hàng</Form.Label>
                                    <Form.Control 
                                        as="textarea" rows={3} name="shippingAddress" required 
                                        placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành..."
                                        value={formData.shippingAddress} onChange={handleChange}
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>Phương thức thanh toán</Form.Label>
                                    <Form.Select name="paymentMethod" value={formData.paymentMethod} onChange={handleChange}>
                                        <option value="COD">Thanh toán khi nhận hàng (COD)</option>
                                        <option value="BANK_TRANSFER">Chuyển khoản ngân hàng</option>
                                    </Form.Select>
                                </Form.Group>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>

                {/* CỘT PHẢI: TÓM TẮT ĐƠN HÀNG */}
                <Col md={5}>
                    <Card className="shadow-sm">
                        <Card.Header className="bg-light fw-bold">
                            Tóm tắt đơn hàng ({cart.length} sản phẩm)
                        </Card.Header>
                        <ListGroup variant="flush">
                            {cart.map((item, index) => (
                                <ListGroup.Item key={index} className="d-flex justify-content-between align-items-center">
                                    <div className="d-flex align-items-center">
                                        {/* Ảnh nhỏ */}
                                        <img 
                                            src={item.thumbnail || "https://placehold.co/50"} 
                                            alt="" 
                                            style={{width: '50px', height: '50px', objectFit: 'cover', marginRight: '10px'}} 
                                        />
                                        <div>
                                            <h6 className="my-0" style={{fontSize: '0.9rem'}}>{item.name}</h6>
                                            <small className="text-muted">SL: {item.quantity}</small>
                                        </div>
                                    </div>
                                    <span className="text-muted">
                                        {(item.price * item.quantity).toLocaleString()} đ
                                    </span>
                                </ListGroup.Item>
                            ))}
                            
                            <ListGroup.Item className="d-flex justify-content-between fw-bold">
                                <span>Tạm tính</span> {/* Sửa "tính chất" thành "Tạm tính" */}
                                <span>{totalAmount.toLocaleString()} đ</span>
                            </ListGroup.Item>

                            {/* Thêm đoạn phí ship nếu muốn hiển thị rõ */}
                            <ListGroup.Item className="d-flex justify-content-between">
                                <span>Phí vận chuyển</span>
                                <span>0 đ</span>
                            </ListGroup.Item>

                            <ListGroup.Item className="d-flex justify-content-between fs-5 text-danger fw-bold">
                                <span>TỔNG CỘNG</span>
                                <span>{totalAmount.toLocaleString()} đ</span>
                            </ListGroup.Item>
                        </ListGroup>
                        <Card.Body>
                            <Button variant="danger" size="lg" className="w-100" type="submit" form="checkout-form" disabled={loading}>
                                {loading ? 'Đang xử lý...' : 'ĐẶT HÀNG NGAY'}
                            </Button>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default CheckoutPage;