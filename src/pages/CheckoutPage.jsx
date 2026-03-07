import { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Form, Button, Card, Alert, Spinner } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useTranslation } from 'react-i18next'; // 1. Import hook

const CheckoutPage = () => {
    const { t } = useTranslation(); // 2. Khởi tạo hàm dịch
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);

    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [userId, setUserId] = useState(null);

    const [formData, setFormData] = useState({
        recipientName: '',
        phone: '',
        address: '',
        paymentMethod: 'COD' 
    });

    useEffect(() => {
        if (!user) {
            alert(t('checkout.errLogin', "Vui lòng đăng nhập để tiến hành đặt hàng!"));
            navigate('/login');
            return;
        }

        const savedCart = JSON.parse(localStorage.getItem('cart')) || [];
        if (savedCart.length === 0) {
            navigate('/cart'); 
            return;
        }
        setCartItems(savedCart);

        const fetchUserProfile = async () => {
            try {
                const res = await api.get('/users/profile');
                const profileData = res.data;
                
                setFormData(prev => ({
                    ...prev,
                    recipientName: profileData.fullName || user.username || '',
                    phone: profileData.phone || '',
                    address: profileData.address || ''
                }));
                
                if (profileData.id) {
                    setUserId(profileData.id);
                }
            } catch (err) {
                console.error("Không thể lấy thông tin profile:", err);
            }
        };

        fetchUserProfile();
    }, [user, navigate, t]);

    const totalAmount = cartItems.reduce((sum, item) => sum + ((item.price || 0) * (item.quantity || 1)), 0);

    const formatMoney = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (!formData.recipientName || !formData.phone || !formData.address) {
            setError(t('checkout.errFillAll', "Vui lòng điền đầy đủ thông tin giao hàng."));
            return;
        }

        const payload = {
            userId: userId,
            recipientName: formData.recipientName,
            phone: formData.phone,
            address: formData.address,
            paymentMethod: formData.paymentMethod,
            items: cartItems.map(item => ({
                productId: item.productId,
                quantity: item.quantity
            }))
        };

        try {
            setLoading(true);
            
            // 1. Luôn tạo đơn hàng trước (Trạng thái mặc định: PENDING)
            await api.post('/orders', payload);
            
            // Xóa giỏ hàng sau khi tạo đơn thành công
            localStorage.removeItem('cart');
            window.dispatchEvent(new Event('storage')); 

            // 2. NẾU CHỌN THANH TOÁN VNPAY -> CHUYỂN HƯỚNG
            if (formData.paymentMethod === 'VNPAY') {
                // Gọi API lấy link VNPay
                const vnpayRes = await api.get(`/payment/create_url?amount=${totalAmount}&orderInfo=Thanh toan don hang JPHobby`);
                // Chuyển trang sang hệ thống VNPay
                window.location.href = vnpayRes.data.url; 
            } 
            // 3. NẾU LÀ COD -> VỀ TRANG LỊCH SỬ ĐƠN HÀNG NHƯ CŨ
            else {
                alert(t('checkout.success', "Đặt hàng thành công! Cảm ơn bạn đã mua sắm."));
                navigate('/my-orders'); 
            }

        } catch (err) {
            console.error("Lỗi đặt hàng:", err);
            setError(err.response?.data || t('checkout.errCreate', "Có lỗi xảy ra khi tạo đơn hàng. Vui lòng thử lại."));
        } finally {
            setLoading(false);
        }
    };

    if (cartItems.length === 0) return null;

    return (
        <Container className="py-5">
            <h2 className="mb-4 fw-bold">{t('checkout.title', 'Thanh Toán Đơn Hàng')}</h2>
            
            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={handleSubmit}>
                <Row className="g-5">
                    {/* CỘT TRÁI */}
                    <Col lg={7}>
                        <Card className="shadow-sm border-0 mb-4">
                            <Card.Body className="p-4">
                                <h5 className="fw-bold mb-4 border-bottom pb-3">📍 {t('checkout.shippingInfo', 'Thông tin giao hàng')}</h5>
                                
                                <Form.Group className="mb-3">
                                    <Form.Label>{t('checkout.fullName', 'Họ và tên người nhận')} <span className="text-danger">*</span></Form.Label>
                                    <Form.Control 
                                        type="text" 
                                        name="recipientName"
                                        placeholder={t('checkout.fullNamePlaceholder', 'Nhập họ và tên')} 
                                        value={formData.recipientName}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>{t('checkout.phone', 'Số điện thoại')} <span className="text-danger">*</span></Form.Label>
                                    <Form.Control 
                                        type="tel" 
                                        name="phone"
                                        placeholder={t('checkout.phonePlaceholder', 'Nhập số điện thoại')} 
                                        value={formData.phone}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-4">
                                    <Form.Label>{t('checkout.address', 'Địa chỉ nhận hàng cụ thể')} <span className="text-danger">*</span></Form.Label>
                                    <Form.Control 
                                        as="textarea" 
                                        rows={3} 
                                        name="address"
                                        placeholder={t('checkout.addressPlaceholder', 'Số nhà, Tên đường, Phường/Xã, Quận/Huyện, Tỉnh/Thành phố')} 
                                        value={formData.address}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>

                                <h5 className="fw-bold mb-3 border-bottom pb-3 mt-5">💳 {t('checkout.paymentMethod', 'Phương thức thanh toán')}</h5>
                                <div className="p-3 border rounded mb-2 bg-light">
                                    <Form.Check 
                                        type="radio"
                                        label={t('checkout.cod', 'Thanh toán khi nhận hàng (COD)')}
                                        name="paymentMethod"
                                        value="COD"
                                        id="pay-cod"
                                        checked={formData.paymentMethod === 'COD'}
                                        onChange={handleChange}
                                    />
                                    {/*VNPAY*/}
                                    <Form.Check 
                                        type="radio"
                                        label={<span>Thanh toán trực tuyến VNPay <img src="https://vnpay.vn/s1/vnpay/assests/images/logo-vnpay.png" alt="vnpay" style={{height: '20px', marginLeft: '5px'}}/></span>}
                                        name="paymentMethod"
                                        value="VNPAY"
                                        id="pay-vnpay"
                                        checked={formData.paymentMethod === 'VNPAY'}
                                        onChange={handleChange}
                                    />
                                </div>                              
                            </Card.Body>
                        </Card>
                    </Col>

                    {/* CỘT PHẢI */}
                    <Col lg={5}>
                        <Card className="shadow-sm border-0 position-sticky" style={{ top: '20px' }}>
                            <Card.Body className="p-4">
                                <h5 className="fw-bold mb-4 border-bottom pb-3">{t('checkout.orderSummary', 'Sản phẩm trong đơn')}</h5>
                                
                                <div className="mb-4" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                    {cartItems.map((item, index) => (
                                        <div key={index} className="d-flex mb-3 align-items-center">
                                            <div className="position-relative me-3">
                                                <img 
                                                    src={item.thumbnail || "https://placehold.co/60x60"} 
                                                    className="rounded border bg-white p-1" 
                                                    style={{ width: '60px', height: '60px', objectFit: 'contain' }}
                                                />
                                                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-secondary">
                                                    {item.quantity}
                                                </span>
                                            </div>
                                            <div className="flex-grow-1">
                                                <div className="fw-bold text-truncate" style={{ maxWidth: '180px' }}>{item.name}</div>
                                                <div className="text-danger">{formatMoney(item.price)}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="d-flex justify-content-between mb-2">
                                    <span className="text-muted">{t('checkout.tempPrice', 'Tạm tính:')}</span>
                                    <span>{formatMoney(totalAmount)}</span>
                                </div>
                                <div className="d-flex justify-content-between mb-3 pb-3 border-bottom">
                                    <span className="text-muted">{t('checkout.shippingFee', 'Phí vận chuyển:')}</span>
                                    <span className="text-success fw-bold">{t('checkout.free', 'Miễn phí')}</span>
                                </div>
                                
                                <div className="d-flex justify-content-between mb-4 align-items-center">
                                    <span className="fw-bold fs-5">{t('checkout.total', 'TỔNG THANH TOÁN:')}</span>
                                    <span className="text-danger fw-bold fs-3">{formatMoney(totalAmount)}</span>
                                </div>

                                <Button 
                                    variant="primary" 
                                    size="lg" 
                                    type="submit"
                                    className="w-100 fw-bold py-3"
                                    disabled={loading}
                                >
                                    {loading ? <><Spinner animation="border" size="sm" className="me-2"/> {t('checkout.processing', 'ĐANG XỬ LÝ...')}</> : t('checkout.confirmBtn', 'XÁC NHẬN ĐẶT HÀNG')}
                                </Button>
                                <div className="text-center mt-3">
                                    <Link to="/cart" className="text-decoration-none text-muted">&larr; {t('checkout.backToCart', 'Quay lại giỏ hàng')}</Link>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Form>
        </Container>
    );
};

export default CheckoutPage;