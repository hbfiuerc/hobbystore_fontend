import { useEffect, useState, useContext } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const ProfilePage = () => {
    const { user } = useContext(AuthContext); // Lấy username từ Context để hiển thị chào mừng
    const [profile, setProfile] = useState({
        fullName: '',
        phone: '',
        email: '',
        address: '' // Nếu bạn có lưu địa chỉ trong bảng users
    });
    
    const [loading, setLoading] = useState(true);
    const [msg, setMsg] = useState({ type: '', content: '' }); // Thông báo thành công/lỗi

    // 1. Load dữ liệu khi vào trang
    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await api.get('/users/profile');
            setProfile(response.data);
        } catch (error) {
            console.error(error);
            setMsg({ type: 'danger', content: 'Không thể tải thông tin cá nhân!' });
        } finally {
            setLoading(false);
        }
    };

    // 2. Xử lý cập nhật
    const handleUpdate = async (e) => {
        e.preventDefault();
        setMsg({ type: '', content: '' });

        try {
            await api.put('/users/profile', profile);
            setMsg({ type: 'success', content: 'Cập nhật hồ sơ thành công!' });
        } catch (error) {
            console.error(error);
            setMsg({ type: 'danger', content: 'Lỗi cập nhật: ' + (error.response?.data || 'Lỗi hệ thống') });
        }
    };

    if (loading) return <Container className="text-center py-5"><Spinner animation="border" /></Container>;

    return (
        <Container className="py-5">
            <h2 className="mb-4 text-center">Hồ Sơ Của Tôi</h2>

            <Row className="justify-content-center">
                <Col md={8}>
                    <Card className="shadow">
                        <Card.Header className="bg-primary text-white fw-bold">
                            Thông tin tài khoản: {user?.username}
                        </Card.Header>
                        <Card.Body>
                            {msg.content && <Alert variant={msg.type}>{msg.content}</Alert>}

                            <Form onSubmit={handleUpdate}>
                                {/* Email (Thường không cho sửa) */}
                                <Form.Group className="mb-3">
                                    <Form.Label>Email</Form.Label>
                                    <Form.Control 
                                        type="email" 
                                        value={profile.email} 
                                        disabled 
                                        className="bg-light"
                                    />
                                    <Form.Text className="text-muted">
                                        Email không thể thay đổi.
                                    </Form.Text>
                                </Form.Group>

                                {/* Họ và tên */}
                                <Form.Group className="mb-3">
                                    <Form.Label>Họ và tên</Form.Label>
                                    <Form.Control 
                                        type="text" 
                                        value={profile.fullName} 
                                        onChange={(e) => setProfile({...profile, fullName: e.target.value})}
                                        required
                                    />
                                </Form.Group>

                                {/* Số điện thoại */}
                                <Form.Group className="mb-3">
                                    <Form.Label>Số điện thoại</Form.Label>
                                    <Form.Control 
                                        type="text" 
                                        value={profile.phone} 
                                        onChange={(e) => setProfile({...profile, phone: e.target.value})}
                                        required
                                    />
                                </Form.Group>

                                {/* Nút lưu */}
                                <div className="d-flex justify-content-end">
                                    <Button variant="primary" type="submit">
                                        Lưu thay đổi
                                    </Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>

                    {/* Phần mở rộng: Nếu sau này muốn thêm đổi mật khẩu thì thêm Card ở đây */}
                </Col>
            </Row>
        </Container>
    );
};

export default ProfilePage;