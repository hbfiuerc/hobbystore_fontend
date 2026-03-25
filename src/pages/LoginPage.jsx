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

            const token = response.data.token; 
            const username = response.data.username || email; 
            const roles = response.data.roles || []; 

            login(token, username, roles); 

            alert("Đăng nhập thành công!");
            navigate('/');

        } catch (err) {
            console.error(err);
            setError('Sai email hoặc mật khẩu!'); 
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            const googleToken = credentialResponse.credential;
            const res = await api.post('/auth/google', { token: googleToken });
            
            const token = res.data.accessToken || res.data; 
            const username = res.data.user?.email || "Google User"; 
            const roles = res.data.roles || ['ROLE_USER']; 
            
            login(token, username, roles);
            
            alert("Đăng nhập bằng Google thành công!");
            navigate('/'); 
            
        } catch (error) {
            console.error("Lỗi đăng nhập Google:", error);
            alert("Đăng nhập bằng Google thất bại!");
        }
    };

    return (
        <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
            <Card style={{ width: '400px' }} className="shadow">
                <Card.Body>
                    <h3 className="text-center mb-4">Đăng Nhập</h3>
                    {error && <Alert variant="danger">{error}</Alert>}
                    
                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label>Email đăng nhập</Form.Label>
                            <Form.Control 
                                type="email" 
                                placeholder="Nhập email của bạn" 
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Password</Form.Label>
                            <Form.Control 
                                type="password" 
                                placeholder="Nhập password" 
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            <div className="text-end mt-2">
                                <Link to="/forgot-password" className="text-decoration-none fw-bold" style={{ fontSize: '0.9rem' }}>
                                    Quên mật khẩu?
                                </Link>
                            </div>
                        </Form.Group>
                            
                        <Button variant="primary" type="submit" className="w-100">
                            Đăng nhập
                        </Button>
                    </Form>
                    <hr />
                    <div className="text-center mb-3">Hoặc đăng nhập bằng</div>
                    <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={() => {
                            console.log('Login Failed');
                        }}
                    />
                    
                    <div className="text-center mt-4 border-top pt-3">
                        <small>Chưa có tài khoản? <Link to="/register" className="fw-bold">Đăng ký ngay</Link></small>
                    </div>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default LoginPage;