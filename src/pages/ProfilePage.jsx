import { useEffect, useState, useContext } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useTranslation } from 'react-i18next'; 

const ProfilePage = () => {
    const { t } = useTranslation(); 
    const { user } = useContext(AuthContext); 
    const [profile, setProfile] = useState({
        fullName: '',
        phone: '',
        email: ''
    });
    
    
    const [defaultAddress, setDefaultAddress] = useState(null);
    const [loading, setLoading] = useState(true);
    const [msg, setMsg] = useState({ type: '', content: '' }); 

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            
            const profileRes = await api.get('/users/profile');
            setProfile(profileRes.data);

            
            const addressRes = await api.get('/addresses');
            const addresses = addressRes.data;
            if (addresses && addresses.length > 0) {
                
                const defAddr = addresses.find(a => a.isDefault) || addresses[0];
                setDefaultAddress(defAddr);
            }

        } catch (error) {
            console.error(error);
            setMsg({ type: 'danger', content: t('profile.errLoad', 'Không thể tải thông tin cá nhân!') });
        } finally {
            setLoading(false);
        }
    };

    // --- XỬ LÝ LƯU THÔNG TIN ---
    const handleUpdate = async (e) => {
        e.preventDefault();
        setMsg({ type: '', content: '' });

        const payload = { ...profile };

        try {
            await api.put('/users/profile', payload);
            setMsg({ type: 'success', content: t('profile.successUpdate', 'Cập nhật hồ sơ thành công!') });
        } catch (error) {
            console.error(error);
            setMsg({ type: 'danger', content: t('profile.errUpdate', 'Lỗi cập nhật: ') + (error.response?.data || t('profile.sysErr', 'Lỗi hệ thống')) });
        }
    };

    if (loading) return <Container className="text-center py-5"><Spinner animation="border" variant="primary" /></Container>;

    return (
        <Container className="py-5">
            <h2 className="mb-4 text-center fw-bold">{t('profile.title', 'Hồ Sơ Của Tôi')}</h2>

            <Row className="justify-content-center">
                <Col md={8}>
                    <Card className="shadow-sm border-0">
                        <Card.Header className="bg-primary text-white fw-bold py-3 fs-5">
                            {t('profile.accountInfo', 'Thông tin tài khoản:')} {user?.username}
                        </Card.Header>
                        <Card.Body className="p-4">
                            {msg.content && <Alert variant={msg.type}>{msg.content}</Alert>}

                            <Form onSubmit={handleUpdate}>
                                
                                <Form.Group className="mb-4">
                                    <Form.Label className="fw-bold">{t('profile.emailLabel', 'Email đăng nhập')}</Form.Label>
                                    <Form.Control 
                                        type="email" 
                                        value={profile.email || ''} 
                                        disabled 
                                        className="bg-light text-muted"
                                    />
                                    <Form.Text className="text-muted">
                                        {t('profile.emailNote', 'Email không thể thay đổi.')}
                                    </Form.Text>
                                </Form.Group>
                                
                                <Row>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label className="fw-bold">{t('profile.fullName', 'Họ và tên')}</Form.Label>
                                            <Form.Control 
                                                type="text" 
                                                value={profile.fullName || ''} 
                                                onChange={(e) => setProfile({...profile, fullName: e.target.value})}
                                                required
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label className="fw-bold">{t('profile.phone', 'Số điện thoại')}</Form.Label>
                                            <Form.Control 
                                                type="tel" 
                                                value={profile.phone || ''} 
                                                onChange={(e) => setProfile({...profile, phone: e.target.value})}
                                                required
                                            />
                                        </Form.Group>
                                    </Col>
                                </Row>

                                
                                <div className="mt-4 p-4 border rounded bg-light">
                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                        <h5 className="fw-bold text-primary mb-0">📍 {t('profile.addressTitle', 'Địa chỉ giao hàng mặc định')}</h5>
                                        <Link to="/my-addresses" className="btn btn-sm btn-outline-primary fw-bold">
                                            <i className="bi bi-gear-fill me-1"></i> {t('profile.manageAddress', 'Quản lý sổ địa chỉ')}
                                        </Link>
                                    </div>
                                    
                                    {defaultAddress ? (
                                        <div className="bg-white p-3 rounded border shadow-sm">
                                            <div className="fw-bold fs-6 mb-1">
                                                {defaultAddress.recipientName} <span className="text-muted fw-normal mx-2">|</span> {defaultAddress.phoneNumber}
                                            </div>
                                            <div className="text-muted mb-1">{defaultAddress.addressLine}</div>
                                            <div className="text-muted">{defaultAddress.ward}, {defaultAddress.district}, {defaultAddress.city}</div>
                                            {defaultAddress.isDefault && (
                                                <Badge bg="danger" className="mt-2 text-uppercase" style={{ letterSpacing: '0.5px' }}>Mặc định</Badge>
                                            )}
                                        </div>
                                    ) : (
                                        <Alert variant="warning" className="mb-0 text-center">
                                            <i className="bi bi-exclamation-circle-fill me-2"></i>
                                            {t('profile.noAddress', 'Bạn chưa có địa chỉ giao hàng nào.')} 
                                            <Link to="/my-addresses" className="ms-2 fw-bold text-primary">Thêm ngay</Link>
                                        </Alert>
                                    )}
                                </div>

                                <div className="d-flex justify-content-end mt-4">
                                    <Button variant="primary" type="submit" size="lg" className="px-5 fw-bold rounded-pill">
                                        {t('profile.saveBtn', 'Lưu thay đổi')}
                                    </Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default ProfilePage;