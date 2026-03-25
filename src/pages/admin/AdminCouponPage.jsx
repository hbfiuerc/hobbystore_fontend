import { useState, useEffect } from 'react';
import { Container, Card, Table, Button, Modal, Form, Badge, Row, Col } from 'react-bootstrap';
import { toast } from 'react-toastify';
import api from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';

const AdminCouponPage = () => {
    const [coupons, setCoupons] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    
    const [formData, setFormData] = useState({
        id: null,
        code: '',
        discountType: 'FIXED',
        discountValue: '',
        minOrderValue: '',
        startDate: '',
        endDate: '',
        usageLimit: ''
    });

    const fetchCoupons = async () => {
        try {
            const res = await api.get('/coupons');
            setCoupons(res.data);
        } catch (error) {
            toast.error("Lỗi tải danh sách mã giảm giá!");
        }
    };

    useEffect(() => {
        fetchCoupons();
    }, []);

    const handleShowModal = (coupon = null) => {
        if (coupon) {
            setIsEditing(true);
            setFormData({
                id: coupon.id,
                code: coupon.code,
                discountType: coupon.discountType,
                discountValue: coupon.discountValue,
                minOrderValue: coupon.minOrderValue || '',
                startDate: coupon.startDate ? coupon.startDate.substring(0, 16) : '',
                endDate: coupon.endDate ? coupon.endDate.substring(0, 16) : '',
                usageLimit: coupon.usageLimit || ''
            });
        } else {
            setIsEditing(false);
            setFormData({
                id: null, code: '', discountType: 'FIXED', discountValue: '', minOrderValue: '', startDate: '', endDate: '', usageLimit: ''
            });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = { ...formData };
            if (isEditing) {
                await api.put(`/coupons/${formData.id}`, payload);
                toast.success("Cập nhật thành công!");
            } else {
                await api.post('/coupons', payload);
                toast.success("Thêm mã giảm giá thành công!");
            }
            setShowModal(false);
            fetchCoupons();
        } catch (error) {
            toast.error(error.response?.data || "Có lỗi xảy ra!");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa mã giảm giá này?")) {
            try {
                await api.delete(`/coupons/${id}`);
                toast.success("Đã xóa mã giảm giá!");
                fetchCoupons();
            } catch (error) {
                toast.error("Không thể xóa lúc này!");
            }
        }
    };

    return (
        <AdminLayout>
        <Container fluid className="py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h3 className="fw-bold"><i className="bi bi-ticket-perforated text-primary me-2"></i>Quản lý Mã giảm giá</h3>
                <Button variant="primary" onClick={() => handleShowModal()}>
                    + Thêm mã mới
                </Button>
            </div>

            <Card className="shadow-sm border-0">
                <Table responsive hover className="mb-0 align-middle">
                    <thead className="table-light">
                        <tr>
                            <th>Mã CODE</th>
                            <th>Kiểu giảm</th>
                            <th>Mức giảm</th>
                            <th>Đơn tối thiểu</th>
                            <th>Đã dùng / Giới hạn</th>
                            <th>Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {coupons.map((c) => (
                            <tr key={c.id}>
                                <td><Badge bg="success" className="fs-6">{c.code}</Badge></td>
                                <td>{c.discountType === 'FIXED' ? 'Tiền mặt' : 'Phần trăm (%)'}</td>
                                <td>
                                    {c.discountType === 'FIXED' 
                                        ? `${c.discountValue.toLocaleString()} đ` 
                                        : `${c.discountValue}%`}
                                </td>
                                <td>{c.minOrderValue ? `${c.minOrderValue.toLocaleString()} đ` : 'Không có'}</td>
                                <td>{c.usedCount} / {c.usageLimit || '∞'}</td>
                                <td>
                                    <Button variant="outline-primary" size="sm" className="me-2" onClick={() => handleShowModal(c)}>Sửa</Button>
                                    <Button variant="outline-danger" size="sm" onClick={() => handleDelete(c.id)}>Xóa</Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </Card>

            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>{isEditing ? 'Sửa Mã Giảm Giá' : 'Thêm Mã Mới'}</Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleSubmit}>
                    <Modal.Body>
                        <Row className="mb-3">
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>Mã Code (Chữ in hoa)</Form.Label>
                                    <Form.Control required disabled={isEditing} value={formData.code} onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})} />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>Kiểu giảm giá</Form.Label>
                                    <Form.Select value={formData.discountType} onChange={e => setFormData({...formData, discountType: e.target.value})}>
                                        <option value="FIXED">Giảm tiền mặt (VNĐ)</option>
                                        <option value="PERCENTAGE">Giảm phần trăm (%)</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>
                        <Row className="mb-3">
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>Mức giảm (VNĐ hoặc %)</Form.Label>
                                    <Form.Control type="number" required value={formData.discountValue} onChange={e => setFormData({...formData, discountValue: e.target.value})} />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>Đơn hàng tối thiểu (Tùy chọn)</Form.Label>
                                    <Form.Control type="number" value={formData.minOrderValue} onChange={e => setFormData({...formData, minOrderValue: e.target.value})} />
                                </Form.Group>
                            </Col>
                        </Row>
                        <Row className="mb-3">
                            <Col md={4}>
                                <Form.Group>
                                    <Form.Label>Lượt dùng tối đa</Form.Label>
                                    <Form.Control type="number" value={formData.usageLimit} onChange={e => setFormData({...formData, usageLimit: e.target.value})} />
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group>
                                    <Form.Label>Từ ngày</Form.Label>
                                    <Form.Control type="datetime-local" value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} />
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group>
                                    <Form.Label>Đến ngày</Form.Label>
                                    <Form.Control type="datetime-local" value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} />
                                </Form.Group>
                            </Col>
                        </Row>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowModal(false)}>Hủy</Button>
                        <Button variant="primary" type="submit">Lưu lại</Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </Container>
        </AdminLayout>
    );
};

export default AdminCouponPage;