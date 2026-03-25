import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next'; 
import api from '../services/api'; // <--- PHẢI CÓ DÒNG NÀY THAY CHO AXIOS
import { toast } from 'react-toastify';

const CartPage = () => {
    const { t } = useTranslation(); 
    const navigate = useNavigate();
    
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);

    
    const fetchCart = async () => {
        try {
            
            const response = await api.get('/cart'); 
            
            
            console.log("DATA GIỎ HÀNG TỪ BE:", response.data);
            
            setCartItems(response.data || []);
        } catch (error) {
            console.error("Lỗi tải giỏ hàng:", error);
            
            if(error.response && (error.response.status === 401 || error.response.status === 403)){
                 navigate('/login');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    
    const removeFromCart = async (cartItemId) => {
        try {
            await api.delete(`/cart/remove/${cartItemId}`);
            setCartItems(cartItems.filter(item => item.id !== cartItemId));
            toast.success("Đã xóa khỏi giỏ hàng");
            
            
            window.dispatchEvent(new Event('cartUpdated')); 
        } catch (error) {
            console.error("Lỗi xóa sản phẩm:", error);
            toast.error("Không thể xóa sản phẩm lúc này!");
        }
    };

    
    const totalAmount = cartItems.reduce((sum, item) => sum + (item.product.priceVnd * item.quantity), 0);

    if (loading) {
        return <Container className="py-5 text-center"><Spinner animation="border" /></Container>;
    }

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
                                {cartItems.map((item) => (
                                    <tr key={item.id}>
                                        <td>
                                            <div className="d-flex align-items-center">
                                                
                                                <img 
                                                    src={item.product.images?.[0]?.imageUrl || "https://placehold.co/60"} 
                                                    alt={item.product.name} 
                                                    style={{ width: '60px', height: '60px', objectFit: 'contain' }} 
                                                    className="me-3 rounded border bg-white" 
                                                />
                                                <span className="fw-bold text-truncate" style={{ maxWidth: '200px' }}>
                                                    {item.product.name}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="text-nowrap">{item.product.priceVnd.toLocaleString()} đ</td>
                                        <td className="text-center fw-bold">{item.quantity}</td>
                                        <td className="text-end fw-bold text-danger text-nowrap">
                                            {(item.product.priceVnd * item.quantity).toLocaleString()} đ
                                        </td>
                                        <td className="text-end">
                                            
                                            <Button variant="outline-danger" size="sm" onClick={() => removeFromCart(item.id)}>
                                                {t('cart.delete', 'Xóa')}
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </Card>
                </Col>

                <Col lg={4}>
                    <Card className="shadow-sm border-0 position-sticky" style={{ top: '20px' }}>
                        <Card.Body className="p-4">
                            <h5 className="fw-bold mb-4 border-bottom pb-3">{t('cart.summary', 'Tóm tắt đơn hàng')}</h5>
                            
                            <div className="d-flex justify-content-between mb-3">
                                <span className="text-muted">{t('cart.tempPrice', 'Tạm tính:')}</span>
                                <span className="fw-bold">{totalAmount.toLocaleString()} đ</span>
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