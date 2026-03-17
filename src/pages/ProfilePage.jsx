import { useEffect, useState, useContext } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useTranslation } from 'react-i18next'; 

const ProfilePage = () => {
    const { t } = useTranslation(); 
    const { user } = useContext(AuthContext); 
    const [profile, setProfile] = useState({
        fullName: '',
        phone: '',
        email: '',
        address: ''
    });
    
    const [loading, setLoading] = useState(true);
    const [msg, setMsg] = useState({ type: '', content: '' }); 

    // --- STATE CHO ĐỊA CHỈ HÀNH CHÍNH VIỆT NAM ---
    const [provinces, setProvinces] = useState([]);
    const [districts, setDistricts] = useState([]);
    const [wards, setWards] = useState([]);

    const [addrForm, setAddrForm] = useState({
        provinceCode: '', provinceName: '',
        districtCode: '', districtName: '',
        wardCode: '', wardName: '',
        street: ''
    });

    useEffect(() => {
        fetchProfile();
        // Load danh sách Tỉnh/Thành phố từ Open API
        fetch('https://provinces.open-api.vn/api/p/')
            .then(res => res.json())
            .then(data => setProvinces(data))
            .catch(err => console.error("Lỗi API Tỉnh Thành:", err));
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await api.get('/users/profile');
            setProfile(response.data);
        } catch (error) {
            console.error(error);
            setMsg({ type: 'danger', content: t('profile.errLoad', 'Không thể tải thông tin cá nhân!') });
        } finally {
            setLoading(false);
        }
    };

    // --- HÀM XỬ LÝ KHI CHỌN TỈNH THÀNH ---
    const handleProvinceChange = (e) => {
        const code = e.target.value;
        const name = e.target.options[e.target.selectedIndex].text;
        setAddrForm(prev => ({ ...prev, provinceCode: code, provinceName: name, districtCode: '', districtName: '', wardCode: '', wardName: '' }));
        setDistricts([]); 
        setWards([]);

        if (code) {
            fetch(`https://provinces.open-api.vn/api/p/${code}?depth=2`)
                .then(res => res.json())
                .then(data => setDistricts(data.districts));
        }
    };

    const handleDistrictChange = (e) => {
        const code = e.target.value;
        const name = e.target.options[e.target.selectedIndex].text;
        setAddrForm(prev => ({ ...prev, districtCode: code, districtName: name, wardCode: '', wardName: '' }));
        setWards([]);

        if (code) {
            fetch(`https://provinces.open-api.vn/api/d/${code}?depth=2`)
                .then(res => res.json())
                .then(data => setWards(data.wards));
        }
    };

    const handleWardChange = (e) => {
        const code = e.target.value;
        const name = e.target.options[e.target.selectedIndex].text;
        setAddrForm(prev => ({ ...prev, wardCode: code, wardName: name }));
    };

    // --- XỬ LÝ LƯU THÔNG TIN ---
    const handleUpdate = async (e) => {
        e.preventDefault();
        setMsg({ type: '', content: '' });

        // Tự động nối chuỗi địa chỉ
        let finalAddress = profile.address;
        if (addrForm.provinceName && addrForm.districtName && addrForm.wardName && addrForm.street) {
            finalAddress = `${addrForm.street}, ${addrForm.wardName}, ${addrForm.districtName}, ${addrForm.provinceName}`;
        }

        const payload = {
            ...profile,
            address: finalAddress
        };

        try {
            await api.put('/users/profile', payload);
            setMsg({ type: 'success', content: t('profile.successUpdate', 'Cập nhật hồ sơ thành công!') });
            setProfile(payload); 
            setAddrForm({ provinceCode: '', provinceName: '', districtCode: '', districtName: '', wardCode: '', wardName: '', street: '' });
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

                                {/* PHẦN HIỂN THỊ & CẬP NHẬT ĐỊA CHỈ */}
                                <div className="mt-4 p-4 border rounded bg-light">
                                    <h5 className="fw-bold mb-3 text-primary">📍 {t('profile.addressTitle', 'Địa chỉ nhận hàng')}</h5>
                                    
                                    <Alert variant="info" className="mb-4 py-2">
                                        <strong>{t('profile.savedAddress', 'Đang lưu:')}</strong> {profile.address || <span className="text-muted fst-italic">{t('profile.noInfo', 'Chưa có thông tin')}</span>}
                                    </Alert>

                                    <p className="fw-bold mb-2">{t('profile.updateAddress', 'Cập nhật địa chỉ mới (Chọn từ danh sách):')}</p>
                                    <Row className="g-2 mb-3">
                                        <Col md={4}>
                                            <Form.Select value={addrForm.provinceCode} onChange={handleProvinceChange}>
                                                <option value="">{t('profile.selectProvince', '-- Chọn Tỉnh/Thành --')}</option>
                                                {provinces.map(p => (
                                                    <option key={p.code} value={p.code}>{p.name}</option>
                                                ))}
                                            </Form.Select>
                                        </Col>
                                        <Col md={4}>
                                            <Form.Select value={addrForm.districtCode} onChange={handleDistrictChange} disabled={!addrForm.provinceCode}>
                                                <option value="">{t('profile.selectDistrict', '-- Chọn Quận/Huyện --')}</option>
                                                {districts.map(d => (
                                                    <option key={d.code} value={d.code}>{d.name}</option>
                                                ))}
                                            </Form.Select>
                                        </Col>
                                        <Col md={4}>
                                            <Form.Select value={addrForm.wardCode} onChange={handleWardChange} disabled={!addrForm.districtCode}>
                                                <option value="">{t('profile.selectWard', '-- Chọn Phường/Xã --')}</option>
                                                {wards.map(w => (
                                                    <option key={w.code} value={w.code}>{w.name}</option>
                                                ))}
                                            </Form.Select>
                                        </Col>
                                    </Row>
                                    
                                    <Form.Group>
                                        <Form.Control 
                                            type="text" 
                                            placeholder={t('profile.streetPlaceholder', 'Nhập Số nhà, Tên đường/Ngõ/Xóm...')}
                                            value={addrForm.street}
                                            onChange={(e) => setAddrForm(prev => ({...prev, street: e.target.value}))}
                                            disabled={!addrForm.wardCode}
                                        />
                                    </Form.Group>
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