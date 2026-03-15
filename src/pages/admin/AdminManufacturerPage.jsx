import { useEffect, useState } from 'react';
import { Container, Table, Button, Modal, Form } from 'react-bootstrap';
import api from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';
import { Link } from 'react-router-dom';

const AdminManufacturerPage = () => {
    const [manufacturers, setManufacturers] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingManufacturer, setEditingManufacturer] = useState(null); 
    
    const [formData, setFormData] = useState({ id: null, name: '' });

    useEffect(() => {
        fetchManufacturers();
    }, []);

    const fetchManufacturers = async () => {
        try {
            const res = await api.get('/admin/manufacturers');
            setManufacturers(res.data.content || res.data || []);
        } catch (error) {
            console.error("Lỗi tải hãng sản xuất:", error);
        }
    };

    const handleShowModal = (manufacturer = null) => {
        if (manufacturer) {
            setEditingManufacturer(manufacturer);
            setFormData({ id: manufacturer.id, name: manufacturer.name || '' });
        } else {
            setEditingManufacturer(null);
            setFormData({ id: null, name: '' });
        }
        setShowModal(true);
    };

    const handleSave = async () => {
        try {
            if (editingManufacturer) {
                await api.put(`/admin/manufacturers/${editingManufacturer.id}`, formData);
                alert("Đã cập nhật hãng sản xuất!");
            } else {
                await api.post('/admin/manufacturers', formData);
                alert("Đã thêm hãng mới!");
            }
            setShowModal(false);
            fetchManufacturers(); 
        } catch (error) {
            console.error(error);
            alert("Lỗi lưu dữ liệu!");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa hãng này?")) {
            try {
                await api.delete(`/admin/manufacturers/${id}`);
                alert("Đã xóa thành công!");
                fetchManufacturers();
            } catch (error) {
                alert(error.response?.data || "Không thể xóa hãng này vì đã có sản phẩm liên kết!");
            }
        }
    };

    return (
        <AdminLayout>
            <Container fluid className="py-4">
                <div className="mb-3">
                    <Link to="/admin/dashboard" className="btn btn-outline-secondary">&larr; Quay lại Dashboard</Link>
                </div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h2>🏭 Quản Lý Hãng Sản Xuất</h2>
                    <Button variant="success" onClick={() => handleShowModal(null)}>+ Thêm Hãng Mới</Button>
                </div>

                <div className="bg-white rounded shadow-sm border overflow-hidden">
                    <Table hover responsive className="mb-0 align-middle">
                        <thead className="bg-light text-secondary">
                            <tr>
                                <th className="py-3 px-4" style={{ width: '10%' }}>ID</th>
                                <th style={{ width: '60%' }}>Tên Hãng</th>
                                <th className="text-center" style={{ width: '30%' }}>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {manufacturers.map(m => (
                                <tr key={m.id}>
                                    <td className="px-4 fw-bold text-muted">#{m.id}</td>
                                    <td className="fw-bold text-dark">{m.name}</td>
                                    <td className="text-center">
                                        <Button variant="outline-primary" size="sm" className="me-2 fw-bold px-3" onClick={() => handleShowModal(m)}>Sửa</Button>
                                        <Button variant="outline-danger" size="sm" className="fw-bold px-3" onClick={() => handleDelete(m.id)}>Xóa</Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </div>

                <Modal show={showModal} onHide={() => setShowModal(false)} backdrop="static">
                    <Modal.Header closeButton>
                        <Modal.Title>{editingManufacturer ? "Sửa Hãng Sản Xuất" : "Thêm Hãng Mới"}</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <Form>
                            <Form.Group className="mb-3">
                                <Form.Label className="fw-bold">Tên Hãng Sản Xuất</Form.Label>
                                <Form.Control 
                                    type="text" 
                                    placeholder="Ví dụ: Bandai, Good Smile Company..." 
                                    value={formData.name} 
                                    onChange={e => setFormData({...formData, name: e.target.value})} 
                                />
                            </Form.Group>
                        </Form>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowModal(false)}>Hủy</Button>
                        <Button variant="primary" onClick={handleSave}>Lưu thông tin</Button>
                    </Modal.Footer>
                </Modal>
            </Container>
        </AdminLayout>
    );
};

export default AdminManufacturerPage;