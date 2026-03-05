import { useState, useEffect } from 'react';
import { Container, Row, Col, Table, Button, Card } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';

const CartPage = () => {
    const [cartItems, setCartItems] = useState([]);
    const navigate = useNavigate();

    // 1. Lấy dữ liệu giỏ hàng từ LocalStorage khi vào trang
    useEffect(() => {
        const savedCart = JSON.parse(localStorage.getItem('cart')) || [];
        setCartItems(savedCart);
    }, []);

    // 2. Hàm xóa sản phẩm khỏi giỏ
    const handleRemoveItem = (productId) => {
        const updatedCart = cartItems.filter(item => item.productId !== productId);
        setCartItems(updatedCart);
        localStorage.setItem('cart', JSON.stringify(updatedCart));
        // Mẹo nhỏ: Reload lại trang để Header cập nhật số lượng badge
        window.location.reload(); 
    };

    // 3. Hàm tính tổng tiền
    const totalAmount = cartItems.reduce((sum, item) => {
        return sum + ((item.price || 0) * (item.quantity || 1));
    }, 0);

    const formatMoney = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
    };

    // NẾU GIỎ HÀNG TRỐNG
    if (cartItems.length === 0) {
        return (
            <Container className="py-5 text-center">
                <div className="mb-4">
                    <i className="bi bi-cart-x text-muted" style={{ fontSize: '5rem' }}></i>
                </div>
                <h3 className="mb-3 fw-bold">Giỏ hàng của bạn đang trống</h3>
                <p className="text-muted mb-4">Hãy dạo một vòng xem có mô hình nào ưng ý không nhé!</p>
                <Link to="/" className="btn btn-primary px-4 py-2 rounded-pill">Quay lại mua sắm</Link>
            </Container>
        );
    }

    // NẾU CÓ SẢN PHẨM
    return (
        <Container className="py-5">
            <h2 className="mb-4 fw-bold">🛒 Giỏ Hàng Của Bạn</h2>
            
            <Row className="g-4">
                {/* Bảng danh sách sản phẩm */}
                <Col lg={8}>
                    <div className="table-responsive shadow-sm bg-white rounded p-3">
                        <Table hover className="align-middle mb-0">
                            <thead className="bg-light">
                                <tr>
                                    <th>Sản phẩm</th>
                                    <th>Đơn giá</th>
                                    <th className="text-center">Số lượng</th>
                                    <th>Thành tiền</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {cartItems.map((item, index) => (
                                    <tr key={index}>
                                        <td>
                                            <div className="d-flex align-items-center">
                                                <img 
                                                    src={item.thumbnail || "https://placehold.co/80x80?text=No+Image"} 
                                                    alt={item.name}
                                                    className="rounded border me-3"
                                                    style={{ width: '60px', height: '60px', objectFit: 'contain' }}
                                                />
                                                <Link to={`/products/${item.productId}`} className="text-decoration-none text-dark fw-bold">
                                                    {item.name}
                                                </Link>
                                            </div>
                                        </td>
                                        <td>{formatMoney(item.price)}</td>
                                        <td className="text-center fw-bold">{item.quantity}</td>
                                        <td className="text-danger fw-bold">
                                            {formatMoney(item.price * item.quantity)}
                                        </td>
                                        <td className="text-end">
                                            <Button 
                                                variant="outline-danger" 
                                                size="sm"
                                                onClick={() => handleRemoveItem(item.productId)}
                                            >
                                                Xóa
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </div>
                </Col>

                {/* Bảng tóm tắt thanh toán */}
                <Col lg={4}>
                    <Card className="shadow-sm border-0">
                        <Card.Body className="p-4">
                            <h5 className="fw-bold mb-4 border-bottom pb-3">Tóm tắt đơn hàng</h5>
                            
                            <div className="d-flex justify-content-between mb-3">
                                <span className="text-muted">Tạm tính:</span>
                                <span className="fw-bold">{formatMoney(totalAmount)}</span>
                            </div>
                            <div className="d-flex justify-content-between mb-4 pb-3 border-bottom">
                                <span className="text-muted">Phí vận chuyển:</span>
                                <span className="text-success fw-bold">Miễn phí</span>
                            </div>
                            
                            <div className="d-flex justify-content-between mb-4">
                                <span className="fw-bold fs-5">TỔNG CỘNG:</span>
                                <span className="text-danger fw-bold fs-4">{formatMoney(totalAmount)}</span>
                            </div>

                            <Button 
                                variant="primary" 
                                size="lg" 
                                className="w-100 fw-bold py-3"
                                onClick={() => navigate('/checkout')}
                            >
                                TIẾN HÀNH THANH TOÁN
                            </Button>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default CartPage;