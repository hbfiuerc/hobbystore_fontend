import { useState } from 'react';
import { Container, Form, Button, Card, Alert, Row, Col } from 'react-bootstrap';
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
        phoneNumber: ''
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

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
        setError('');

        // 1. Validate cơ bản ở Frontend
        if (formData.password !== formData.confirmPassword) {
            setError("Mật khẩu xác nhận không khớp!");
            return;
        }

        setLoading(true);
        try {
            // 2. Gọi API Backend
            // Lưu ý: Cấu trúc body phải khớp với RegisterRequest DTO bên Spring Boot
            await api.post('/auth/register', {
                username: formData.username,
                password: formData.password,
                email: formData.email,
                fullName: formData.fullName,
                phoneNumber: formData.phoneNumber
            });

            // 3. Thành công -> Chuyển sang trang Login
            alert("Đăng ký thành công! Vui lòng đăng nhập.");
            navigate('/login');

        } catch (err) {
            console.error(err);
            // Lấy thông báo lỗi từ Backend trả về (nếu có)
            const errorMsg = err.response?.data?.message || err.response?.data || "Đăng ký thất bại. Vui lòng thử lại!";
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
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Form.Group className="mb-3">
                            <Form.Label>Tên đăng nhập</Form.Label>
                            <Form.Control 
                                type="text" name="username" required
                                value={formData.username} onChange={handleChange} 
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Email</Form.Label>
                            <Form.Control 
                                type="email" name="email" required
                                value={formData.email} onChange={handleChange} 
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Số điện thoại</Form.Label>
                            <Form.Control 
                                type="text" name="phoneNumber"
                                value={formData.phoneNumber} onChange={handleChange} 
                            />
                        </Form.Group>

                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Mật khẩu</Form.Label>
                                    <Form.Control 
                                        type="password" name="password" required
                                        value={formData.password} onChange={handleChange} 
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Nhập lại mật khẩu</Form.Label>
                                    <Form.Control 
                                        type="password" name="confirmPassword" required
                                        value={formData.confirmPassword} onChange={handleChange} 
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Button variant="warning" type="submit" className="w-100" disabled={loading}>
                            {loading ? 'Đang xử lý...' : 'Đăng Ký'}
                        </Button>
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