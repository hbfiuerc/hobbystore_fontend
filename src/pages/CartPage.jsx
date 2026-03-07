import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next'; // 1. Import hook dịch thuật

const CartPage = () => {
    const { t } = useTranslation(); // 2. Lấy hàm t()
    const navigate = useNavigate();
    const [cartItems, setCartItems] = useState([]);

    useEffect(() => {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        setCartItems(cart);
    }, []);

    const removeFromCart = (indexToRemove) => {
        const newCart = cartItems.filter((_, index) => index !== indexToRemove);
        setCartItems(newCart);
        localStorage.setItem('cart', JSON.stringify(newCart));
        window.dispatchEvent(new Event('storage')); // Cập nhật số trên Header
    };

    const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    if (cartItems.length === 0) {
        return (
            <Container className="py-5 text-center" style={{ minHeight: '60vh' }}>
                <h2 className="mb-4">🛒 {t('cart.title', 'Giỏ Hàng Của Bạn')}</h2>
                <div className="bg-white p-5 shadow-sm rounded">
                    <h5 className="text-muted mb-4">Giỏ hàng của bạn đang trống.</h5>
                    <Link to="/" className="btn btn-primary px-4 rounded-pill">Tiếp tục mua sắm</Link>
                </div>
            </Container>
        );
    }

    return (
        <Container className="py-5" style={{ minHeight: '80vh' }}>
            <h2 className="mb-4 fw-bold">🛒 {t('cart.title', 'Giỏ Hàng Của Bạn')}</h2>
            <Row className="g-4">
                {/* CỘT TRÁI: BẢNG SẢN PHẨM */}
                <Col lg={8}>
                    <Card className="shadow-sm border-0 mb-4">
                        <Table responsive className="mb-0 align-middle table-hover">
                            <thead className="bg-light text-nowrap">
                                <tr>
                                    <th>{t('cart.product', 'Sản phẩm')}</th>
                                    <th>{t('cart.price', 'Đơn giá')}</th>
                                    <th className="text-center">{t('cart.quantity', 'Số lượng')}</th>
                                    <th className="text-end">{t('cart.total', 'Thành tiền')}</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {cartItems.map((item, index) => (
                                    <tr key={index}>
                                        <td>
                                            <div className="d-flex align-items-center">
                                                <img 
                                                    src={item.thumbnail || "https://placehold.co/60"} 
                                                    alt={item.name} 
                                                    style={{ width: '60px', height: '60px', objectFit: 'contain' }} 
                                                    className="me-3 rounded border bg-white" 
                                                />
                                                <span className="fw-bold text-truncate" style={{ maxWidth: '200px' }}>{item.name}</span>
                                            </div>
                                        </td>
                                        <td className="text-nowrap">{(item.price || 0).toLocaleString()} đ</td>
                                        <td className="text-center fw-bold">{item.quantity}</td>
                                        <td className="text-end fw-bold text-danger text-nowrap">
                                            {((item.price || 0) * item.quantity).toLocaleString()} đ
                                        </td>
                                        <td className="text-end">
                                            <Button variant="outline-danger" size="sm" onClick={() => removeFromCart(index)}>
                                                {t('cart.delete', 'Xóa')}
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </Card>
                </Col>

                {/* CỘT PHẢI: TÓM TẮT ĐƠN HÀNG */}
                <Col lg={4}>
                    <Card className="shadow-sm border-0 position-sticky" style={{ top: '20px' }}>
                        <Card.Body className="p-4">
                            <h5 className="fw-bold mb-4 border-bottom pb-3">{t('cart.summary', 'Tóm tắt đơn hàng')}</h5>
                            
                            <div className="d-flex justify-content-between mb-3">
                                <span className="text-muted">{t('cart.tempPrice', 'Tạm tính:')}</span>
                                <span className="fw-bold">{totalAmount.toLocaleString()} đ</span>
                            </div>
                            
                            <div className="d-flex justify-content-between mb-4 border-bottom pb-3">
                                <span className="text-muted">{t('cart.shipping', 'Phí vận chuyển:')}</span>
                                <span className="text-success fw-bold">{t('cart.free', 'Miễn phí')}</span>
                            </div>
                            
                            <div className="d-flex justify-content-between mb-4 align-items-center">
                                <span className="fw-bold fs-5">{t('cart.finalTotal', 'TỔNG CỘNG:')}</span>
                                <span className="text-danger fw-bold fs-3">{totalAmount.toLocaleString()} đ</span>
                            </div>
                            
                            <Button 
                                variant="primary" 
                                size="lg" 
                                className="w-100 fw-bold py-3" 
                                onClick={() => navigate('/checkout')}
                            >
                                {t('cart.checkout', 'TIẾN HÀNH THANH TOÁN')}
                            </Button>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default CartPage;