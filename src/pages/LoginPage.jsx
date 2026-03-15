import { useState, useContext } from 'react';
import { Container, Form, Button, Card, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../services/api'; // Axios instance đã cấu hình
import { AuthContext } from '../context/AuthContext'; // Gọi Context
import { GoogleLogin } from '@react-oauth/google';

const LoginPage = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    
    const { login } = useContext(AuthContext); 
    const navigate = useNavigate(); 

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            
            const response = await api.post('/auth/login', {
                username: username,
                password: password
            });

            
            const token = response.data; 
            login(token, username);

            
            alert("Đăng nhập thành công!");
            navigate('/');

        } catch (err) {
            console.error(err);
            setError('Sai tên đăng nhập hoặc mật khẩu!');
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            const googleToken = credentialResponse.credential;
            const res = await api.post('/auth/google', { token: googleToken });
            
            
            const token = res.data.accessToken || res.data; 
            const username = res.data.user?.email || "Google User"; 
            
            
            login(token, username);
            
            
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
                            <Form.Label>Username</Form.Label>
                            <Form.Control 
                                type="text" 
                                placeholder="Nhập username" 
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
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
                </Card.Body>
            </Card>
        </Container>
    );
};

export default LoginPage;