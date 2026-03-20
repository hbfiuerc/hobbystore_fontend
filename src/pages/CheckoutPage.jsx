import { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Form, Button, Card, Alert, Spinner, Modal, Badge } from 'react-bootstrap';
import { useNavigate, Link, useLocation } from 'react-router-dom'; 
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useTranslation } from 'react-i18next'; 
import { toast } from 'react-toastify';

const CheckoutPage = () => {
    const { t } = useTranslation(); 
    const navigate = useNavigate();
    const location = useLocation(); 
    const { user } = useContext(AuthContext);

    const [couponCodeInput, setCouponCodeInput] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState(null); // Lưu thông tin mã đã áp dụng: { code, discountAmount }
    const [couponError, setCouponError] = useState('');
    const [applyingCoupon, setApplyingCoupon] = useState(false);

    const [cartItems, setCartItems] = useState([]); 
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [userId, setUserId] = useState(null);

    // STATE CHO SỔ ĐỊA CHỈ
    const [addresses, setAddresses] = useState([]);
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [showAddressModal, setShowAddressModal] = useState(false);

    // ÁP DỤNG MÃ GIẢM GIÁ
    const handleApplyCoupon = async () => {
        if (!couponCodeInput.trim()) return;
        setApplyingCoupon(true);
        setCouponError('');

        try {
            // Gọi API kiểm tra mã 
            const res = await api.post('/coupons/validate', {
                code: couponCodeInput,
                orderValue: totalAmount 
            });
            setAppliedCoupon(res.data); // Backend trả về { code, discountAmount }
            setCouponCodeInput('');
            toast.success('🎉 Áp dụng mã giảm giá thành công!');
        } catch (err) {
            setCouponError(err.response?.data || 'Mã giảm giá không hợp lệ.');
            setAppliedCoupon(null);
        } finally {
            setApplyingCoupon(false);
        }
    };

    const handleRemoveCoupon = () => {
        setAppliedCoupon(null);
        setCouponError('');
        toast.info('Đã gỡ mã giảm giá.');
    };
    const hasPreorder = cartItems.some(item => item.isPreorder);
    const [paymentOption, setPaymentOption] = useState('FULL');

    const totalAmount = cartItems.reduce((sum, item) => sum + ((item.price || 0) * (item.quantity || 1)), 0);

    const totalDeposit = cartItems.reduce((sum, item) => {
        if (item.isPreorder) {
            const deposit = item.depositAmount || (item.price * 0.5); 
            return sum + (deposit * (item.quantity || 1));
        }
        return sum + ((item.price || 0) * (item.quantity || 1));
    }, 0);


    const baseAmountToPay = (hasPreorder && paymentOption === 'DEPOSIT') ? totalDeposit : totalAmount;
    const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
    
    // Đảm bảo tiền thanh toán không bị âm
    const finalAmountToPay = Math.max(0, baseAmountToPay - discountAmount);

    // Chỉ còn giữ lại PaymentMethod trong Form
    const [formData, setFormData] = useState({
        paymentMethod: 'COD' 
    });

    // TẢI DANH SÁCH ĐỊA CHỈ
    useEffect(() => {
        const loadAddresses = async () => {
            try {
                const res = await api.get('/addresses');
                setAddresses(res.data);
                // Mặc định chọn địa chỉ đầu tiên (Vì backend đã xếp isDefault lên đầu)
                if (res.data.length > 0) {
                    setSelectedAddress(res.data[0]); 
                }
            } catch (error) {
                console.error("Lỗi tải địa chỉ:", error);
            }
        };
        if (user) loadAddresses();
    }, [user]);

    // XỬ LÝ AUTH VÀ GIỎ HÀNG
    useEffect(() => {
        if (!user) {
            alert(t('checkout.errLogin', "Vui lòng đăng nhập để tiến hành đặt hàng!"));
            navigate('/login');
            return;
        }

        const fetchUserProfile = async () => {
            try {
                const res = await api.get('/users/profile');
                if (res.data.id) {
                    setUserId(res.data.id);
                }
            } catch (err) {
                console.error("Không thể lấy thông tin profile:", err);
            }
        };
        fetchUserProfile();

        if (location.state && location.state.isBuyNow) {
            setCartItems(location.state.items); 
        } else {
            const savedCart = JSON.parse(localStorage.getItem('cart')) || [];
            if (savedCart.length === 0) {
                navigate('/cart'); 
                return;
            }
            setCartItems(savedCart); 
        }   
    }, [user, navigate, t, location]); 

    const amountToPay = (hasPreorder && paymentOption === 'DEPOSIT') ? totalDeposit : totalAmount;

    useEffect(() => {
        if (hasPreorder) {
            setFormData(prev => ({ ...prev, paymentMethod: 'VNPAY' }));
            setPaymentOption('DEPOSIT'); // Mặc định chọn Cọc 
        }
    }, [hasPreorder]);

    const formatMoney = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    // XỬ LÝ ĐẶT HÀNG
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        // Bắt lỗi nếu chưa có địa chỉ
        if (!selectedAddress) {
            setError(t('checkout.errNoAddress', "Vui lòng chọn hoặc thêm địa chỉ giao hàng trước khi đặt."));
            return;
        }

        const payload = {
            userId: userId,
            recipientName: selectedAddress.recipientName,
            phone: selectedAddress.phoneNumber, 
            address: `${selectedAddress.addressLine}, ${selectedAddress.ward}, ${selectedAddress.district}, ${selectedAddress.city}`,
            paymentMethod: formData.paymentMethod,
            
            // GỬI LÊN LỰA CHỌN THANH TOÁN
            isPreorder: hasPreorder,
            paymentOption: paymentOption, // 'DEPOSIT' hoặc 'FULL'

            couponCode: appliedCoupon ? appliedCoupon.code : null,
            discountAmount: appliedCoupon ? appliedCoupon.discountAmount : 0,
            amountPaid: finalAmountToPay,      // Truyền số tiền thực tế khách đã trả qua VNPay

            items: cartItems.map(item => ({
                productId: item.productId,
                quantity: item.quantity
            }))
        };

        try {
            setLoading(true);
            const orderRes = await api.post('/orders', payload);
            
            const createdOrder = orderRes.data; 
            const newOrderId = createdOrder.id;

            if (!location.state?.isBuyNow) {
                localStorage.removeItem('cart');
                window.dispatchEvent(new Event('storage')); 
            }
            
            if (formData.paymentMethod === 'VNPAY') {
                const vnpayRes = await api.get(`/payment/create_url?amount=${finalAmountToPay}&orderInfo=Thanh toan don hang JPHobby&orderId=${newOrderId}`);
                window.location.href = vnpayRes.data.url; 
            } 
            else {
                toast.success(t('checkout.success', "Đặt hàng thành công! Cảm ơn bạn đã mua sắm."));
                setTimeout(() => {
                    navigate('/my-orders'); 
                }, 2000);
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
                    {/* CỘT TRÁI - THÔNG TIN GIAO HÀNG */}
                    <Col lg={7}>
                        <Card className="shadow-sm border-0 mb-4">
                            <Card.Header className="bg-white py-3 d-flex justify-content-between align-items-center border-bottom">
                                <h5 className="fw-bold mb-0 text-danger">📍 {t('checkout.shippingInfo', 'Thông tin giao hàng')}</h5>
                                <Button variant="outline-primary" size="sm" onClick={() => setShowAddressModal(true)}>
                                    {t('checkout.changeAddress', 'Thay đổi')}
                                </Button>
                            </Card.Header>
                            <Card.Body className="p-4">
                                {selectedAddress ? (
                                    <div className="bg-light p-3 rounded border">
                                        <div className="fw-bold fs-5 mb-2">
                                            {selectedAddress.recipientName} <span className="text-muted fw-normal ms-2 border-start ps-2">{selectedAddress.phoneNumber}</span>
                                        </div>
                                        <div className="text-muted mb-1">{selectedAddress.addressLine}</div>
                                        <div className="text-muted">{selectedAddress.ward}, {selectedAddress.district}, {selectedAddress.city}</div>
                                        {selectedAddress.isDefault && (
                                            <Badge bg="danger" className="mt-2 text-uppercase" style={{ letterSpacing: '1px' }}>
                                                {t('address.defaultBadge', 'Mặc định')}
                                            </Badge>
                                        )}
                                    </div>
                                ) : (
                                    <Alert variant="warning" className="text-center mb-0">
                                        <i className="bi bi-exclamation-triangle-fill me-2"></i>
                                        {t('checkout.noAddress', 'Bạn chưa có địa chỉ giao hàng nào.')}
                                        <br />
                                        <Link to="/my-addresses" className="btn btn-sm btn-primary mt-2">Thêm địa chỉ mới</Link>
                                    </Alert>
                                )}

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
                                        disabled={hasPreorder} 
                                    />
                                    <Form.Check 
                                        type="radio"
                                        label={t('checkout.vnpay', 'Thanh toán trực tuyến VNPay')}
                                        name="paymentMethod"
                                        value="VNPAY"
                                        id="pay-vnpay"
                                        checked={formData.paymentMethod === 'VNPAY'}
                                        onChange={handleChange}
                                        className="mt-2"
                                    />
                                </div>                              
                            </Card.Body>
                        </Card>
                    </Col>

                    {/* CỘT PHẢI - ĐƠN HÀNG */}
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
                                                    alt={item.name}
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

                                <div className="mb-4">
                                    <h6 className="fw-bold mb-3">
                                        <i className="bi bi-ticket-perforated-fill me-2 text-danger fs-5 align-middle"></i>
                                        Mã giảm giá / Voucher
                                    </h6>
                                    
                                    {!appliedCoupon ? (
                                        <>
                                            <div className="d-flex gap-2 shadow-sm rounded">
                                                <Form.Control 
                                                    placeholder="Nhập mã tại đây..." 
                                                    value={couponCodeInput}
                                                    onChange={(e) => {
                                                        setCouponCodeInput(e.target.value.toUpperCase());
                                                        setCouponError('');
                                                    }}
                                                    className="border-danger-subtle"
                                                    style={{ textTransform: 'uppercase', fontWeight: '500' }}
                                                    onKeyPress={(e) => e.key === 'Enter' && handleApplyCoupon()}
                                                />
                                                <Button 
                                                    variant="danger" 
                                                    className="fw-bold px-4" 
                                                    onClick={handleApplyCoupon}
                                                    disabled={applyingCoupon || !couponCodeInput.trim()}
                                                >
                                                    {applyingCoupon ? <Spinner size="sm" animation="border" /> : 'ÁP DỤNG'}
                                                </Button>
                                            </div>
                                            {couponError && (
                                                <div className="text-danger small mt-2 fw-medium">
                                                    <i className="bi bi-exclamation-circle-fill me-1"></i> {couponError}
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <div className="d-flex justify-content-between align-items-center bg-success bg-opacity-10 border border-success rounded p-3 shadow-sm">
                                            <div className="text-success fw-bold d-flex align-items-center">
                                                <i className="bi bi-check-circle-fill me-2 fs-5"></i>
                                                Đã áp dụng mã: <span className="ms-2 badge bg-success fs-6">{appliedCoupon.code}</span>
                                            </div>
                                            <Button variant="link" className="text-danger p-0 text-decoration-none fw-bold" onClick={handleRemoveCoupon}>
                                                Gỡ bỏ
                                            </Button>
                                        </div>
                                    )}
                                </div>
                                <hr className="text-muted mb-4" />

                                <div className="d-flex justify-content-between mb-2">
                                    <span className="text-muted">{t('checkout.tempPrice', 'Tạm tính:')}</span>
                                    <span>{formatMoney(totalAmount)}</span>
                                </div>
                                <div className="d-flex justify-content-between mb-3 pb-3 border-bottom">
                                    <span className="text-muted">{t('checkout.shippingFee', 'Phí vận chuyển:')}</span>
                                    <span className="text-success fw-bold">{t('checkout.free', 'Miễn phí')}</span>
                                </div>
                                {appliedCoupon && (
                                    <div className="d-flex justify-content-between mb-3 pb-3 border-bottom text-success">
                                        <span className="fw-bold"><i className="bi bi-tags-fill me-2"></i>Giảm giá ({appliedCoupon.code}):</span>
                                        <span className="fw-bold">- {formatMoney(appliedCoupon.discountAmount)}</span>
                                    </div>
                                )}

                                

                                {/* PRE-ORDER */}
                                {hasPreorder && (
                                    <div className="bg-warning bg-opacity-10 p-3 rounded border border-warning mb-3">
                                        <h6 className="fw-bold text-warning-emphasis mb-2">
                                            <i className="bi bi-info-circle-fill me-2"></i> Đơn hàng có sản phẩm Pre-order
                                        </h6>
                                        <Form.Check 
                                            type="radio"
                                            id="pay-deposit"
                                            label={
                                                <span>
                                                    Đặt cọc trước 1 phần
                                                    <div className="text-muted small">Số tiền còn lại sẽ thanh toán khi hàng về.</div>
                                                </span>
                                            }
                                            name="paymentOption"
                                            checked={paymentOption === 'DEPOSIT'}
                                            onChange={() => setPaymentOption('DEPOSIT')}
                                            className="mb-2 fw-bold"
                                        />
                                        <Form.Check 
                                            type="radio"
                                            id="pay-full"
                                            label={
                                                <span>
                                                    Thanh toán toàn bộ
                                                    <div className="text-muted small">Miễn phí vận chuyển khi hàng về.</div>
                                                </span>
                                            }
                                            name="paymentOption"
                                            checked={paymentOption === 'FULL'}
                                            onChange={() => setPaymentOption('FULL')}
                                            className="fw-bold"
                                        />
                                    </div>
                                )}

                                
                                {/* TỔNG THANH TOÁN */}
                                {hasPreorder && paymentOption === 'DEPOSIT' ? (
                                    <>
                                        {/* Nếu chọn CỌC: Hiện tổng đơn, và bôi đậm số tiền Cần Cọc */}
                                        <div className="d-flex justify-content-between mb-2 align-items-center">
                                            <span className="fw-bold fs-6 text-muted">Tổng giá trị đơn hàng:</span>
                                            <span className="fw-bold fs-5 text-muted text-decoration-line-through">{formatMoney(totalAmount)}</span>
                                        </div>
                                        <div className="d-flex justify-content-between mb-4 align-items-center bg-danger bg-opacity-10 p-3 rounded border border-danger">
                                            <span className="fw-bold fs-5 text-danger">{t('checkout.totalDeposit', 'CẦN THANH TOÁN (CỌC):')}</span>
                                            <span className="text-danger fw-bold fs-3">{formatMoney(finalAmountToPay)}</span>
                                        </div>
                                    </>
                                ) : (
                                    /* Nếu là đơn thường hoặc chọn Thanh toán FULL */
                                    <div className="d-flex justify-content-between mb-4 align-items-center">
                                        <span className="fw-bold fs-5">{t('checkout.total', 'TỔNG THANH TOÁN:')}</span>
                                        <span className="text-danger fw-bold fs-3">{formatMoney(finalAmountToPay )}</span>
                                    </div>
                                )}
                                
                                {/* <div className="d-flex justify-content-between mb-4 align-items-center">
                                    <span className="fw-bold fs-5">{t('checkout.total', 'TỔNG THANH TOÁN:')}</span>
                                    <span className="text-danger fw-bold fs-3">{formatMoney(totalAmount)}</span>
                                </div> */}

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

            {/* MODAL CHỌN ĐỊA CHỈ GIAO HÀNG */}
            <Modal show={showAddressModal} onHide={() => setShowAddressModal(false)} centered scrollable>
                <Modal.Header closeButton>
                    <Modal.Title className="fw-bold">{t('checkout.selectAddressTitle', 'Chọn địa chỉ giao hàng')}</Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-0">
                    <div className="list-group list-group-flush">
                        {addresses.length === 0 ? (
                            <div className="text-center p-4 text-muted">
                                Bạn chưa có địa chỉ nào. <br/>
                                <Link to="/my-addresses" className="text-primary text-decoration-none">Nhấn vào đây để thêm địa chỉ</Link>
                            </div>
                        ) : (
                            addresses.map(addr => (
                                <button 
                                    key={addr.id} 
                                    className={`list-group-item list-group-item-action p-3 position-relative ${selectedAddress?.id === addr.id ? 'bg-light border-primary' : ''}`}
                                    onClick={() => {
                                        setSelectedAddress(addr);
                                        setShowAddressModal(false);
                                    }}
                                    type="button"
                                >
                                    <div className="d-flex justify-content-between align-items-center mb-1 pe-4">
                                        <span className="fw-bold text-dark">{addr.recipientName}</span>
                                        <span className="text-muted border-start ps-2">{addr.phoneNumber}</span>
                                    </div>
                                    <div className="small text-muted mb-1">{addr.addressLine}</div>
                                    <div className="small text-muted">{addr.ward}, {addr.district}, {addr.city}</div>
                                    
                                    {addr.isDefault && <Badge bg="danger" className="mt-2 text-uppercase">Mặc định</Badge>}
                                    
                                    {selectedAddress?.id === addr.id && (
                                        <i className="bi bi-check-circle-fill text-primary position-absolute top-50 end-0 translate-middle-y me-3 fs-4"></i>
                                    )}
                                </button>
                            ))
                        )}
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="outline-secondary" className="w-100" as={Link} to="/my-addresses">
                        <i className="bi bi-plus-circle me-2"></i> {t('checkout.manageAddress', 'Quản lý sổ địa chỉ')}
                    </Button>
                </Modal.Footer>
            </Modal>

        </Container>
    );
};

export default CheckoutPage;