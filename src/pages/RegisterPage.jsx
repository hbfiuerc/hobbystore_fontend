import { useState } from 'react';
import { Container, Form, Button, Card, Alert, Row, Col, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

const RegisterPage = () => {
    const navigate = useNavigate();
    
    // State lưu dữ liệu form 
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        confirmPassword: '',
        email: '',
        fullName: '',
        phoneNumber: '',
        otp: '' 
    });

    const [isOtpSent, setIsOtpSent] = useState(false); 
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Hàm xử lý gửi mã OTP
    const handleSendOtp = async () => {
        setError('');

        // Validate cơ bản trước khi bắt người dùng đợi gửi mail
        if (!formData.email || !formData.fullName || !formData.username || !formData.password) {
            setError("Vui lòng điền đầy đủ thông tin trước khi nhận mã OTP!");
            return;
        }
        if (formData.password !== formData.confirmPassword) {
            setError("Mật khẩu xác nhận không khớp!");
            return;
        }

        try {
            setLoading(true);
            await api.post('/auth/send-otp', { email: formData.email });
            
            setIsOtpSent(true); // Đổi giao diện sang bước nhập OTP
            alert("Mã xác thực đã được gửi vào Email của bạn! Vui lòng kiểm tra hộp thư.");
        } catch (err) {
            setError(err.response?.data?.message || err.response?.data || "Lỗi gửi mã OTP. Vui lòng thử lại!");
        } finally {
            setLoading(false);
        }
    };

    // Hàm xử lý khi người dùng nhập liệu
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Hàm xử lý Submit 
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Nếu chưa gửi OTP, nút Submit sẽ đóng vai trò là nút gửi mã
        if (!isOtpSent) {
            handleSendOtp();
            return;
        }

        setError('');
        setLoading(true);
        try {
            // Gọi API Backend 
            await api.post('/auth/register', {
                username: formData.username,
                password: formData.password,
                email: formData.email,
                fullName: formData.fullName,
                phoneNumber: formData.phoneNumber,
                otp: formData.otp //Gửi mã OTP lên cho Backend kiểm tra
            });

            
            alert("Đăng ký thành công! Vui lòng đăng nhập.");
            navigate('/login');

        } catch (err) {
            console.error(err);
            const errorMsg = err.response?.data?.message || err.response?.data || "Đăng ký thất bại hoặc mã OTP sai!";
            setError(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container className="d-flex justify-content-center align-items-center py-5">
            <Card style={{ width: '500px' }} className="shadow">
                <Card.Body>
                    <h3 className="text-center mb-4">Đăng Ký Tài Khoản</h3>
                    {error && <Alert variant="danger">{error}</Alert>}
                    
                    <Form onSubmit={handleSubmit}>
                        <Row>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Họ và Tên</Form.Label>
                                    <Form.Control 
                                        type="text" name="fullName" required
                                        value={formData.fullName} onChange={handleChange} 
                                        disabled={isOtpSent} // Khóa ô nhập nếu đã gửi OTP
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Form.Group className="mb-3">
                            <Form.Label>Tên đăng nhập</Form.Label>
                            <Form.Control 
                                type="text" name="username" required
                                value={formData.username} onChange={handleChange} 
                                disabled={isOtpSent}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Email</Form.Label>
                            <Form.Control 
                                type="email" name="email" required
                                value={formData.email} onChange={handleChange} 
                                disabled={isOtpSent}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Số điện thoại</Form.Label>
                            <Form.Control 
                                type="text" name="phoneNumber"
                                value={formData.phoneNumber} onChange={handleChange} 
                                disabled={isOtpSent}
                            />
                        </Form.Group>

                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Mật khẩu</Form.Label>
                                    <Form.Control 
                                        type="password" name="password" required
                                        value={formData.password} onChange={handleChange} 
                                        disabled={isOtpSent}
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Nhập lại mật khẩu</Form.Label>
                                    <Form.Control 
                                        type="password" name="confirmPassword" required
                                        value={formData.confirmPassword} onChange={handleChange} 
                                        disabled={isOtpSent}
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        {/*NẾU ĐÃ GỬI OTP THÌ HIỆN Ô NÀY LÊN */}
                        {isOtpSent && (
                            <Form.Group className="mb-4 p-3 border rounded bg-light">
                                <Form.Label className="fw-bold text-primary">Mã xác thực (OTP) <span className="text-danger">*</span></Form.Label>
                                <Form.Control 
                                    type="text" name="otp" required
                                    placeholder="Nhập mã 6 số từ Email..."
                                    value={formData.otp} onChange={handleChange} 
                                    maxLength={6}
                                />
                                <Form.Text className="text-muted">Kiểm tra hộp thư rác (Spam) nếu bạn không thấy email nhé.</Form.Text>
                            </Form.Group>
                        )}

                        {/* NÚT BẤM THAY ĐỔI THEO TRẠNG THÁI */}
                        {!isOtpSent ? (
                            <Button variant="primary" type="submit" className="w-100 fw-bold" disabled={loading}>
                                {loading ? <><Spinner size="sm" className="me-2"/> Đang gửi mã...</> : 'Nhận mã xác thực qua Email'}
                            </Button>
                        ) : (
                            <Button variant="success" type="submit" className="w-100 fw-bold" disabled={loading}>
                                {loading ? <><Spinner size="sm" className="me-2"/> Đang xử lý...</> : 'Xác nhận OTP & Đăng Ký'}
                            </Button>
                        )}
                    </Form>
                    
                    <div className="text-center mt-3">
                        <small>Đã có tài khoản? <Link to="/login">Đăng nhập ngay</Link></small>
                    </div>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default RegisterPage;