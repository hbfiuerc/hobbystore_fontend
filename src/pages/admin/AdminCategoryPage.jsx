import { useEffect, useState } from 'react';
import { Container, Table, Button, Modal, Form, Row, Col } from 'react-bootstrap';
import api from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';
import { Link } from 'react-router-dom';

const AdminCategoryPage = () => {
    const [categories, setCategories] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null); 
    
    const [formData, setFormData] = useState({
        id: null, slug: '' // Thêm các trường khác nếu Database của bạn có (vd: name, description)
    });

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const res = await api.get('/admin/categories');
            setCategories(res.data.content || res.data || []);
        } catch (error) {
            console.error("Lỗi tải danh mục:", error);
        }
    };

    const handleShowModal = (category = null) => {
        if (category) {
            setEditingCategory(category);
            setFormData({
                id: category.id,
                slug: category.slug || ''
            });
        } else {
            setEditingCategory(null);
            setFormData({ id: null, slug: '' });
        }
        setShowModal(true);
    };

    const handleSave = async () => {
        try {
            if (editingCategory) {
                await api.put(`/admin/categories/${editingCategory.id}`, formData);
                alert("Đã cập nhật danh mục!");
            } else {
                await api.post('/admin/categories', formData);
                alert("Đã thêm danh mục mới!");
            }
            setShowModal(false);
            fetchCategories(); 
        } catch (error) {
            console.error(error);
            alert("Lỗi lưu dữ liệu!");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa danh mục này?")) {
            try {
                await api.delete(`/admin/categories/${id}`);
                alert("Đã xóa thành công!");
                fetchCategories();
            } catch (error) {
                alert("Lỗi: Không thể xóa danh mục này vì đã có sản phẩm liên kết bên trong. Vui lòng xóa/đổi danh mục sản phẩm trước!");
            }
        }
    };

    return (
        <AdminLayout>
            <Container fluid className="py-4">
                <div className="mb-3">
                    <Link to="/admin/dashboard" className="btn btn-outline-secondary">
                        &larr; Quay lại Dashboard
                    </Link>
                </div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h2>🏷️ Quản Lý Danh Mục</h2>
                    <Button variant="success" onClick={() => handleShowModal(null)}>+ Thêm Danh Mục Mới</Button>
                </div>

                <div className="bg-white rounded shadow-sm border overflow-hidden">
                    <Table hover responsive className="mb-0 align-middle">
                        <thead className="bg-light text-secondary">
                            <tr>
                                <th className="py-3 px-4" style={{ width: '10%' }}>ID</th>
                                <th style={{ width: '60%' }}>Tên Danh Mục (Slug)</th>
                                <th className="text-center" style={{ width: '30%' }}>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {categories.map(c => (
                                <tr key={c.id}>
                                    <td className="px-4 fw-bold text-muted">#{c.id}</td>
                                    <td className="fw-bold text-dark">{c.slug}</td>
                                    <td className="text-center">
                                        <Button variant="outline-primary" size="sm" className="me-2 fw-bold px-3" onClick={() => handleShowModal(c)}>Sửa</Button>
                                        <Button variant="outline-danger" size="sm" className="fw-bold px-3" onClick={() => handleDelete(c.id)}>Xóa</Button>
                                    </td>
                                </tr>
                            ))}
                            {categories.length === 0 && (
                                <tr><td colSpan="3" className="text-center py-4 text-muted">Chưa có danh mục nào.</td></tr>
                            )}
                        </tbody>
                    </Table>
                </div>

                {/* MODAL THÊM/SỬA */}
                <Modal show={showModal} onHide={() => setShowModal(false)} backdrop="static">
                    <Modal.Header closeButton>
                        <Modal.Title>{editingCategory ? "Sửa danh mục" : "Thêm danh mục mới"}</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <Form>
                            <Form.Group className="mb-3">
                                <Form.Label className="fw-bold">Tên Danh mục (Slug)</Form.Label>
                                <Form.Control 
                                    type="text" 
                                    placeholder="Ví dụ: gundam-hg, scale-figure..." 
                                    value={formData.slug} 
                                    onChange={e => setFormData({...formData, slug: e.target.value})} 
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

export default AdminCategoryPage;