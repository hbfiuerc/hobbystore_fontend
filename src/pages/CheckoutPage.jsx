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
                                        label={<span>Thanh toán trực tuyến VNPay <img src="data:image/png;base64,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" alt="vnpay" style={{height: '20px', marginLeft: '5px'}}/></span>}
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