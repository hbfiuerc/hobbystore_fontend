import { useState, useEffect } from 'react';
import { Container, Card, Table, Button, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../services/api';
import AdminLayout from "../../components/admin/AdminLayout";

const AdminBlogPage = () => {
    const [blogs, setBlogs] = useState([]);

    const fetchBlogs = async () => {
        try {
            const res = await api.get('/blogs/all');
            setBlogs(res.data);
        } catch (error) {
            toast.error("Lỗi tải danh sách bài viết!");
        }
    };

    useEffect(() => {
        fetchBlogs();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc muốn xóa bài viết này không?")) {
            try {
                await api.delete(`/blogs/${id}`);
                toast.success("Đã xóa bài viết!");
                fetchBlogs(); // Load lại danh sách
            } catch (error) {
                toast.error("Lỗi khi xóa bài viết!");
            }
        }
    };

    return (
        <AdminLayout>
            <Container fluid className="py-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3 className="fw-bold"><i className="bi bi-journal-text text-primary me-2"></i>Quản lý Bài viết (Blog)</h3>
                    {/* Nút này sẽ dẫn sang trang nhờ AI viết bài */}
                    <Link to="/admin/blogs/create" className="btn btn-primary">
                        + Viết bài mới bằng AI
                    </Link>
                </div>

                <Card className="shadow-sm border-0">
                    <Table responsive hover className="mb-0 align-middle">
                        <thead className="table-light">
                            <tr>
                                <th>ID</th>
                                <th>Tiêu đề</th>
                                <th>Ngày tạo</th>
                                <th>Trạng thái</th>
                                <th>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {blogs.length === 0 ? (
                                <tr><td colSpan="5" className="text-center py-4">Chưa có bài viết nào</td></tr>
                            ) : (
                                blogs.map((b) => (
                                    <tr key={b.id}>
                                        <td>#{b.id}</td>
                                        <td className="fw-bold" style={{ maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {b.title}
                                        </td>
                                        <td>{b.createdAt ? new Date(b.createdAt).toLocaleDateString('vi-VN') : 'N/A'}</td>
                                        <td>
                                            {b.published ? (
                                                <Badge bg="success">Đã xuất bản</Badge>
                                            ) : (
                                                <Badge bg="secondary">Bản nháp</Badge>
                                            )}
                                        </td>
                                        <td>
                                            <Link to={`/admin/blogs/edit/${b.id}`} className="btn btn-outline-primary btn-sm me-2">Sửa</Link>
                                            <Button variant="outline-danger" size="sm" onClick={() => handleDelete(b.id)}>Xóa</Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </Table>
                </Card>
            </Container>
        </AdminLayout>
    );
};

export default AdminBlogPage;