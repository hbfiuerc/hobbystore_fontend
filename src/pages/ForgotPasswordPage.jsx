import { useState } from 'react';
import { Container, Form, Button, Card, Alert, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

const ForgotPasswordPage = () => {
    const navigate = useNavigate();
    
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    
    const [isOtpSent, setIsOtpSent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    // Hàm 1: Yêu cầu gửi mã OTP
    const handleSendOtp = async (e) => {
        e.preventDefault();
        if (!email) {
            setError('Vui lòng nhập địa chỉ email!'); return;
        }
        
        try {
            setLoading(true);
            setError('');
            await api.post('/auth/forgot-password', { email });
            
            setIsOtpSent(true);
            setSuccessMsg('Mã OTP đã được gửi đến email của bạn!');
        } catch (err) {
            setError(err.response?.data?.message || err.response?.data || 'Có lỗi xảy ra, vui lòng thử lại!');
        } finally {
            setLoading(false);
        }
    };

    // Hàm 2: Xác nhận đổi mật khẩu
    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError('');

        if (newPassword !== confirmPassword) {
            setError('Mật khẩu xác nhận không khớp!'); return;
        }

        try {
            setLoading(true);
            await api.post('/auth/reset-password', {
                email: email,
                otp: otp,
                newPassword: newPassword
            });

            alert('Đặt lại mật khẩu thành công! Vui lòng đăng nhập bằng mật khẩu mới.');
            navigate('/login');
            
        } catch (err) {
            setError(err.response?.data?.message || err.response?.data || 'Mã OTP không đúng hoặc đã hết hạn!');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container className="d-flex justify-content-center align-items-center py-5">
            <Card style={{ width: '450px' }} className="shadow border-0">
                <Card.Body className="p-4">
                    <h3 className="text-center mb-4 fw-bold">Khôi phục mật khẩu</h3>
                    
                    {error && <Alert variant="danger">{error}</Alert>}
                    {successMsg && <Alert variant="success">{successMsg}</Alert>}

                    {/* FORM 1: NHẬP EMAIL ĐỂ NHẬN MÃ */}
                    {!isOtpSent ? (
                        <Form onSubmit={handleSendOtp}>
                            <Form.Group className="mb-4">
                                <Form.Label>Email đăng ký tài khoản</Form.Label>
                                <Form.Control 
                                    type="email" 
                                    placeholder="Nhập email của bạn..."
                                    value={email} 
                                    onChange={(e) => setEmail(e.target.value)} 
                                    required 
                                />
                            </Form.Group>
                            
                            <Button variant="primary" type="submit" className="w-100 fw-bold" disabled={loading}>
                                {loading ? <Spinner size="sm" /> : 'Gửi mã xác nhận'}
                            </Button>
                        </Form>
                    ) : (
                        /* FORM 2: NHẬP OTP VÀ MẬT KHẨU MỚI */
                        <Form onSubmit={handleResetPassword}>
                            <Form.Group className="mb-3">
                                <Form.Label>Mã xác thực (OTP)</Form.Label>
                                <Form.Control 
                                    type="text" 
                                    placeholder="Nhập 6 số từ email..."
                                    value={otp} 
                                    onChange={(e) => setOtp(e.target.value)} 
                                    required 
                                    maxLength={6}
                                />
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label>Mật khẩu mới</Form.Label>
                                <Form.Control 
                                    type="password" 
                                    placeholder="Nhập mật khẩu mới"
                                    value={newPassword} 
                                    onChange={(e) => setNewPassword(e.target.value)} 
                                    required 
                                />
                            </Form.Group>

                            <Form.Group className="mb-4">
                                <Form.Label>Xác nhận mật khẩu mới</Form.Label>
                                <Form.Control 
                                    type="password" 
                                    placeholder="Nhập lại mật khẩu mới"
                                    value={confirmPassword} 
                                    onChange={(e) => setConfirmPassword(e.target.value)} 
                                    required 
                                />
                            </Form.Group>

                            <Button variant="success" type="submit" className="w-100 fw-bold" disabled={loading}>
                                {loading ? <Spinner size="sm" /> : 'Đổi mật khẩu'}
                            </Button>
                        </Form>
                    )}

                    <div className="text-center mt-4 border-top pt-3">
                        <Link to="/login" className="text-decoration-none text-muted">
                            &larr; Quay lại trang Đăng nhập
                        </Link>
                    </div>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default ForgotPasswordPage;