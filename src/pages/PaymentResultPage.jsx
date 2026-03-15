import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Container, Card, Spinner, Button } from 'react-bootstrap';
import api from '../services/api';

const PaymentResultPage = () => {
    
    const [searchParams] = useSearchParams(); 
    
    // State quản lý giao diện: 'processing' (đang xử lý), 'success' (thành công), 'fail' (thất bại)
    const [status, setStatus] = useState('processing'); 
    const [message, setMessage] = useState('');

    useEffect(() => {
        const verifyPayment = async () => {
            try {
                // Gom toàn bộ tham số trên URL thành 1 chuỗi 
                const queryString = searchParams.toString();

                if (!queryString) {
                    setStatus('fail');
                    setMessage('Không tìm thấy thông tin giao dịch hợp lệ.');
                    return;
                }

                // Gọi xuống API hứng kết quả của Spring Boot 
                const res = await api.get(`/payment/vnpay-return?${queryString}`);
                
                setStatus('success');
                setMessage(res.data || 'Giao dịch thành công!');
                
                
                
            } catch (error) {
                console.error("Lỗi xác thực thanh toán:", error);
                setStatus('fail');
                setMessage(error.response?.data || 'Giao dịch thất bại hoặc đã bị hủy.');
            }
        };

        verifyPayment();
    }, [searchParams]);

    return (
        <Container className="py-5 d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
            <Card className="shadow-lg border-0 text-center" style={{ maxWidth: '500px', width: '100%', borderRadius: '15px' }}>
                <Card.Body className="p-5">
                    {status === 'processing' && (
                        <>
                            <Spinner animation="border" variant="primary" style={{ width: '4rem', height: '4rem' }} />
                            <h4 className="mt-4 fw-bold text-dark">Đang xử lý giao dịch...</h4>
                            <p className="text-muted">Vui lòng không đóng trình duyệt lúc này.</p>
                        </>
                    )}

                    {status === 'success' && (
                        <>
                            <div className="text-success mb-3">
                                <i className="bi bi-check-circle-fill" style={{ fontSize: '5rem' }}></i>
                            </div>
                            <h3 className="fw-bold text-success mb-3">Thanh Toán Thành Công!</h3>
                            <p className="text-muted mb-4">{message}</p>
                            <Link to="/my-orders">
                                <Button variant="success" size="lg" className="w-100 fw-bold rounded-pill">
                                    Xem Đơn Hàng Của Tôi
                                </Button>
                            </Link>
                        </>
                    )}

                    {status === 'fail' && (
                        <>
                            <div className="text-danger mb-3">
                                <i className="bi bi-x-circle-fill" style={{ fontSize: '5rem' }}></i>
                            </div>
                            <h3 className="fw-bold text-danger mb-3">Giao Dịch Thất Bại</h3>
                            <p className="text-muted mb-4">{message}</p>
                            <Link to="/checkout">
                                <Button variant="outline-danger" size="lg" className="w-100 fw-bold rounded-pill mb-2">
                                    Thử Thanh Toán Lại
                                </Button>
                            </Link>
                            <Link to="/">
                                <Button variant="link" className="text-muted text-decoration-none">
                                    Về trang chủ
                                </Button>
                            </Link>
                        </>
                    )}
                </Card.Body>
            </Card>
        </Container>
    );
};

export default PaymentResultPage;