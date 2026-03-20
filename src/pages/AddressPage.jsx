import { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Button, Badge, Modal, Form, Spinner } from 'react-bootstrap';
import { toast } from 'react-toastify';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';

const AddressPage = () => {
    const { t } = useTranslation();
    const { user } = useContext(AuthContext);
    
    const [addresses, setAddresses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    
    // State cho Form thêm địa chỉ
    const [formData, setFormData] = useState({
        recipientName: '',
        phoneNumber: '',
        addressLine: '',
        city: '',
        district: '',
        ward: ''
    });

    const [provinces, setProvinces] = useState([]);
    const [districts, setDistricts] = useState([]);
    const [wards, setWards] = useState([]);

    useEffect(() => {
        fetch('https://provinces.open-api.vn/api/?depth=3')
            .then(res => res.json())
            .then(data => setProvinces(data))
            .catch(err => console.error("Lỗi tải tỉnh thành:", err));
    }, []);

    useEffect(() => {
        if (user) {
            fetchAddresses();
        }
    }, [user]);

    const handleProvinceChange = (e) => {
        const provinceName = e.target.value;
        const selectedProv = provinces.find(p => p.name === provinceName);
        
        setFormData({ ...formData, city: provinceName, district: '', ward: '' });
        setDistricts(selectedProv?.districts || []);
        setWards([]); 
    };

    const handleDistrictChange = (e) => {
        const districtName = e.target.value;
        const selectedDist = districts.find(d => d.name === districtName);
        
        setFormData({ ...formData, district: districtName, ward: '' });
        setWards(selectedDist?.wards || []);
    };

    const handleWardChange = (e) => {
        setFormData({ ...formData, ward: e.target.value });
    };

    const fetchAddresses = async () => {
        try {
            setLoading(true);
            const res = await api.get('/addresses');
            setAddresses(res.data);
        } catch (error) {
            console.error("Lỗi tải địa chỉ:", error);
            toast.error(t('address.errLoad', "Không thể tải danh sách địa chỉ."));
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleAddAddress = async (e) => {
        e.preventDefault();
        try {
            await api.post('/addresses', formData);
            toast.success(t('address.addSuccess', "Đã thêm địa chỉ mới!"));
            setShowModal(false);
            setFormData({ recipientName: '', phoneNumber: '', addressLine: '', city: '', district: '', ward: '' });
            fetchAddresses(); 
        } catch (error) {
            toast.error(t('address.addFailed', "Thêm địa chỉ thất bại."));
        }
    };

    const handleSetDefault = async (id) => {
        try {
            await api.put(`/addresses/${id}/set-default`);
            toast.success(t('address.setDefaultSuccess', "Đã thay đổi địa chỉ mặc định."));
            fetchAddresses(); // Load lại danh sách để cập nhật Badge
        } catch (error) {
            toast.error(t('address.setDefaultFailed', "Lỗi khi thiết lập mặc định."));
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm(t('address.confirmDelete', "Bạn có chắc chắn muốn xóa địa chỉ này?"))) return;
        try {
            await api.delete(`/addresses/${id}`);
            toast.success(t('address.deleteSuccess', "Đã xóa địa chỉ."));
            fetchAddresses();
        } catch (error) {
            toast.error(t('address.deleteFailed', "Xóa địa chỉ thất bại."));
        }
    };

    if (loading) return <Container className="text-center py-5"><Spinner animation="border" variant="primary" /></Container>;

    return (
        <Container className="py-5" style={{ maxWidth: '800px' }}>
            <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
                <h2 className="fw-bold mb-0">
                    <i className="bi bi-geo-alt-fill text-danger me-2"></i>
                    {t('address.title', 'Địa chỉ của tôi')}
                </h2>
                <Button variant="danger" className="fw-bold px-4" onClick={() => setShowModal(true)}>
                    <i className="bi bi-plus-lg me-2"></i> {t('address.addNew', 'Thêm địa chỉ mới')}
                </Button>
            </div>

            {addresses.length === 0 ? (
                <div className="text-center py-5 bg-light rounded border">
                    <i className="bi bi-house-x text-muted" style={{ fontSize: '3rem' }}></i>
                    <p className="mt-3 text-muted">{t('address.empty', 'Bạn chưa có địa chỉ giao hàng nào.')}</p>
                </div>
            ) : (
                <div className="d-flex flex-column gap-3">
                    {addresses.map(addr => (
                        <Card key={addr.id} className={`border-0 shadow-sm ${addr.isDefault ? 'border-start border-danger border-4' : ''}`}>
                            <Card.Body className="p-4">
                                <Row>
                                    <Col md={8}>
                                        <div className="d-flex align-items-center mb-2">
                                            <span className="fw-bold fs-5 me-3">{addr.recipientName}</span>
                                            <span className="text-muted border-start border-2 ps-3">{addr.phoneNumber}</span>
                                        </div>
                                        <div className="text-muted mb-1">{addr.addressLine}</div>
                                        <div className="text-muted">{addr.ward},{addr.district}, {addr.city}</div>
                                        
                                        {addr.isDefault && (
                                            <Badge bg="danger" className="mt-2 text-uppercase" style={{ letterSpacing: '1px' }}>
                                                {t('address.defaultBadge', 'Mặc định')}
                                            </Badge>
                                        )}
                                    </Col>
                                    <Col md={4} className="d-flex flex-column justify-content-between align-items-end border-start">
                                        <div className="d-flex gap-2">
                                            {/* Nút Xóa (Ẩn đi nếu là địa chỉ mặc định để tránh lỗi logic) */}
                                            {!addr.isDefault && (
                                                <Button variant="link" className="text-danger p-0 text-decoration-none" onClick={() => handleDelete(addr.id)}>
                                                    {t('address.deleteBtn', 'Xóa')}
                                                </Button>
                                            )}
                                        </div>
                                        
                                        <Button 
                                            variant={addr.isDefault ? "outline-secondary" : "outline-danger"} 
                                            className="mt-3 px-3 w-100"
                                            disabled={addr.isDefault}
                                            onClick={() => handleSetDefault(addr.id)}
                                        >
                                            {t('address.setAsDefaultBtn', 'Thiết lập mặc định')}
                                        </Button>
                                    </Col>
                                </Row>
                            </Card.Body>
                        </Card>
                    ))}
                </div>
            )}

            {/* Modal Thêm Địa Chỉ Mới */}
            <Modal show={showModal} onHide={() => setShowModal(false)} centered backdrop="static">
                <Modal.Header closeButton>
                    <Modal.Title className="fw-bold">{t('address.modalTitle', 'Địa chỉ mới')}</Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleAddAddress}>
                    <Modal.Body>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>{t('address.nameLabel', 'Họ và tên')}</Form.Label>
                                    <Form.Control type="text" name="recipientName" value={formData.recipientName} onChange={handleInputChange} required placeholder="Nhập họ và tên" />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>{t('address.phoneLabel', 'Số điện thoại')}</Form.Label>
                                    <Form.Control 
                                        type="tel" 
                                        name="phoneNumber" 
                                        value={formData.phoneNumber} 
                                        onChange={handleInputChange} 
                                        required 
                                        pattern="[0-9]{10}" 
                                        title="Vui lòng nhập đúng 10 chữ số"
                                        placeholder="Nhập số điện thoại (10 số)" 
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        {/* 🌟 ĐÃ SỬA: Bỏ ra ngoài Row cũ để nó chiếm toàn bộ chiều rộng (12 cột) */}
                        <div className="bg-light p-3 rounded mb-3 border">
                            <Form.Label className="fw-bold text-primary mb-2">Địa chỉ nhận hàng (Chọn từ danh sách):</Form.Label>
                            <Row className="g-2">
                                <Col md={4}>
                                    <Form.Select value={formData.city} onChange={handleProvinceChange} required>
                                        <option value="">-- Chọn Tỉnh/Thành --</option>
                                        {provinces.map(p => (
                                            <option key={p.code} value={p.name}>{p.name}</option>
                                        ))}
                                    </Form.Select>
                                </Col>
                                <Col md={4}>
                                    <Form.Select value={formData.district} onChange={handleDistrictChange} disabled={!formData.city} required>
                                        <option value="">-- Chọn Quận/Huyện --</option>
                                        {districts.map(d => (
                                            <option key={d.code} value={d.name}>{d.name}</option>
                                        ))}
                                    </Form.Select>
                                </Col>
                                <Col md={4}>
                                    <Form.Select value={formData.ward} onChange={handleWardChange} disabled={!formData.district} required>
                                        <option value="">-- Chọn Phường/Xã --</option>
                                        {wards.map(w => (
                                            <option key={w.code} value={w.name}>{w.name}</option>
                                        ))}
                                    </Form.Select>
                                </Col>
                            </Row>
                        </div>

                        <Form.Group className="mb-3">
                            <Form.Label>{t('address.detailLabel', 'Địa chỉ cụ thể')}</Form.Label>
                            <Form.Control 
                                type="text" 
                                name="addressLine" 
                                value={formData.addressLine} 
                                onChange={handleInputChange} 
                                required 
                                placeholder="Nhập Số nhà, Tên đường/Ngõ/Xóm..." 
                            />
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowModal(false)}>{t('address.cancelBtn', 'Hủy')}</Button>
                        <Button variant="danger" type="submit">{t('address.saveBtn', 'Hoàn thành')}</Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </Container>
    );
};

export default AddressPage;
