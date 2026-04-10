import { useEffect, useState } from 'react';
import { Container, Table, Button, Modal, Form,Badge  } from 'react-bootstrap';
import api from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';
import { Link } from 'react-router-dom';

const AdminSeriesPage = () => {
    const [seriesList, setSeriesList] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingSeries, setEditingSeries] = useState(null); 
    
    const [formData, setFormData] = useState({ id: null, slug: '' });

    useEffect(() => {
        fetchSeries();
    }, []);

    const fetchSeries = async () => {
        try {
            const res = await api.get('/admin/series');
            setSeriesList(res.data.content || res.data || []);
        } catch (error) {
            console.error("Lỗi tải series:", error);
        }
    };

    const handleShowModal = (series = null) => {
        if (series) {
            setEditingSeries(series);
            setFormData({ id: series.id, slug: series.slug || '' });
        } else {
            setEditingSeries(null);
            setFormData({ id: null, slug: '' });
        }
        setShowModal(true);
    };

    const handleSave = async () => {
        try {
            if (editingSeries) {
                await api.put(`/admin/series/${editingSeries.id}`, formData);
                alert("Đã cập nhật Series!");
            } else {
                await api.post('/admin/series', formData);
                alert("Đã thêm Series mới!");
            }
            setShowModal(false);
            fetchSeries(); 
        } catch (error) {
            console.error(error);
            alert("Lỗi lưu dữ liệu!");
        }
    };

    // const handleDelete = async (id) => {
    //     if (window.confirm("Bạn có chắc chắn muốn xóa Series này?")) {
    //         try {
    //             await api.delete(`/admin/series/${id}`);
    //             alert("Đã xóa thành công!");
    //             fetchSeries();
    //         } catch (error) {
    //             alert(error.response?.data || "Không thể xóa Series này vì đã có sản phẩm liên kết!");
    //         }
    //     }
    // };

    const handleRestore = async (id) => {
        try {
            await api.put(`/admin/series/${id}/restore`);
            alert("Đã hiển thị lại series!");
            fetchSeries();
        } catch (error) {
            alert("Lỗi khi khôi phục series!");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn ẨN series này? Khách hàng sẽ không thấy series này trên Menu nữa.")) {
            try {
                await api.delete(`/admin/series/${id}`);
                alert("Đã ẩn series thành công!");
                fetchSeries();
            } catch (error) {
                alert("Lỗi: " + (error.response?.data || "Không thể ẩn series này"));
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
                    <h2>Quản Lý Series (Tác Phẩm)</h2>
                    <Button variant="success" onClick={() => handleShowModal(null)}>+ Thêm Series Mới</Button>
                </div>

                <div className="bg-white rounded shadow-sm border overflow-hidden">
                    <Table hover responsive className="mb-0 align-middle">
                        <thead className="bg-light text-secondary">
                            <tr>
                                <th className="py-3 px-4" style={{ width: '10%' }}>ID</th>
                                <th style={{ width: '40%' }}>Tên Series (Slug)</th>
                                <th className="text-center" style={{ width: '20%' }}>Trạng thái</th> {/* THÊM CỘT NÀY */}
                                <th className="text-center" style={{ width: '30%' }}>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {seriesList.map(s => (
                                <tr key={s.id} className={s.enabled === false ? "bg-light opacity-75" : ""}>
                                    <td className="px-4 fw-bold text-muted">#{s.id}</td>
                                    <td className="fw-bold text-dark">{s.slug}</td>

                                    {/* CỘT TRẠNG THÁI MỚI */}
                                    <td className="text-center">
                                        {s.enabled !== false ? (
                                            <Badge bg="success" pill>Hoạt động</Badge>
                                        ) : (
                                            <Badge bg="secondary" pill>Tạm ẩn</Badge>
                                        )}
                                    </td>

                                    <td className="text-center">
                                        <Button variant="outline-primary" size="sm" className="me-2 fw-bold" onClick={() => handleShowModal(s)}>Sửa</Button>
                                        {s.enabled !== false ? (
                                            <Button variant="outline-danger" size="sm" className="fw-bold px-3" onClick={() => handleDelete(s.id)}>Ẩn</Button>
                                        ) : (
                                            <Button variant="success" size="sm" className="fw-bold px-3" onClick={() => handleRestore(s.id)}>Hiện</Button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </div>

                <Modal show={showModal} onHide={() => setShowModal(false)} backdrop="static">
                    <Modal.Header closeButton>
                        <Modal.Title>{editingSeries ? "Sửa Series" : "Thêm Series Mới"}</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <Form>
                            <Form.Group className="mb-3">
                                <Form.Label className="fw-bold">Tên Series (Slug)</Form.Label>
                                <Form.Control 
                                    type="text" 
                                    placeholder="Ví dụ: gundam-seed, spy-x-family..." 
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

export default AdminSeriesPage;