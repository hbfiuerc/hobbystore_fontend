import { useState, useContext } from 'react';
import { Container, Form, Button, Card, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../services/api'; 
import { AuthContext } from '../context/AuthContext'; 
import { GoogleLogin } from '@react-oauth/google';
import { Link } from 'react-router-dom';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    
    const { login } = useContext(AuthContext); 
    const navigate = useNavigate(); 

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const response = await api.post('/auth/login', {
                username: email, 
                password: password
            });

            const { token, username, roles } = response.data; 

            login(token, username || email, roles || []); 
            navigate('/');

        } catch (err) {
            console.error(err);
            const serverMessage = err.response?.data || 'Sai email hoặc mật khẩu!';
            setError(serverMessage); 
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        setError(''); // Xóa lỗi cũ nếu có
        try {
            const googleToken = credentialResponse.credential;
            const res = await api.post('/auth/google', { token: googleToken });
            
            const token = res.data.accessToken || res.data; 
            const username = res.data.user?.email || "Google User"; 
            const roles = res.data.roles || ['ROLE_USER']; 
            
            login(token, username, roles);
            navigate('/'); 
            
        } catch (err) {
            console.error("Lỗi đăng nhập Google:", err);
            const serverMessage = err.response?.data || 'Đăng nhập bằng Google thất bại!';
            setError(serverMessage);
        }
    };

    return (
        <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
            <Card style={{ width: '400px' }} className="shadow border-0">
                <Card.Body className="p-4">
                    <h3 className="text-center mb-4 fw-bold">Đăng Nhập</h3>
                    
                    {error && <Alert variant="danger" className="py-2 text-center small">{error}</Alert>}
                    
                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label className="fw-semibold">Email đăng nhập</Form.Label>
                            <Form.Control 
                                type="email" 
                                placeholder="name@example.com" 
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label className="fw-semibold">Mật khẩu</Form.Label>
                            <Form.Control 
                                type="password" 
                                placeholder="••••••••" 
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            <div className="text-end mt-2">
                                <Link to="/forgot-password" className="text-decoration-none small fw-bold">
                                    Quên mật khẩu?
                                </Link>
                            </div>
                        </Form.Group>
                            
                        <Button variant="primary" type="submit" className="w-100 fw-bold py-2 mb-3">
                            Đăng nhập
                        </Button>
                    </Form>

                    <div className="position-relative my-4">
                        <hr />
                        <span className="position-absolute top-50 start-50 translate-middle bg-white px-3 text-muted small">Hoặc</span>
                    </div>

                    <div className="d-flex justify-content-center">
                        <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            onError={() => setError('Không thể kết nối với dịch vụ Google!')}
                            useOneTap
                        />
                    </div>
                    
                    <div className="text-center mt-4 border-top pt-3">
                        <small className="text-muted">
                            Chưa có tài khoản? <Link to="/register" className="text-primary fw-bold text-decoration-none">Đăng ký ngay</Link>
                        </small>
                    </div>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default LoginPage;