import { useEffect, useState } from 'react';
import { Container, Table, Badge, Button, Image } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';

const AdminUserPage = () => {
    const [users, setUsers] = useState([]);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await api.get('/admin/users');
            setUsers(res.data);
        } catch (error) {
            console.error("Lỗi tải user:", error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm(`Bạn có chắc muốn xóa User ID: ${id}?`)) {
            try {
                await api.delete(`/admin/users/${id}`);
                alert("Đã xóa thành công!");
                fetchUsers(); 
            } catch (error) {
                alert("Lỗi: " + (error.response?.data || "Không thể xóa user này"));
            }
        }
    };

    const handleToggleStatus = async (id) => {
        try {
            await api.put(`/admin/users/${id}/status`);
            fetchUsers(); // Tải lại danh sách để cập nhật UI
        } catch (error) {
            alert("Lỗi: " + (error.response?.data || "Không thể thực hiện thao tác này"));
        }
    };

    return (
        <AdminLayout>
            <Container fluid>
                <div className="mb-3">
                    <Link to="/admin/dashboard" className="btn btn-outline-secondary">
                        &larr; Quay lại Dashboard
                    </Link>
                </div>

                <h2 className="mb-4">👥 Quản Lý Người Dùng</h2>

                <Table hover responsive className="bg-white shadow-sm align-middle">
                    <thead className="bg-light">
                        <tr>
                            <th>ID</th>
                            <th>Thông tin cá nhân</th>
                            <th>Liên hệ</th>
                            <th>Vai trò (Role)</th>
                            <th>Trạng thái</th>
                            <th>Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id}>
                                <td>{user.id}</td>
                                <td>
                                    <div className="d-flex align-items-center">
                                        <Image 
                                            src={user.avatarUrl || "https://via.placeholder.com/40"} 
                                            roundedCircle 
                                            style={{width: '40px', height: '40px', marginRight: '10px'}} 
                                        />
                                        <div>
                                            <div className="fw-bold">{user.fullName || user.username}</div>
                                            <small className="text-muted">@{user.username}</small>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <div>📧 {user.email}</div>
                                    <div>📞 {user.phone_number || "---"}</div>
                                </td>
                                <td>
                                    {user.roles && user.roles.map(role => (
                                        <Badge 
                                            key={role.id} 
                                            bg={role.name === 'ROLE_ADMIN' ? 'danger' : 'primary'} 
                                            className="me-1"
                                        >
                                            {role.name === 'ROLE_ADMIN' ? 'ADMIN' : 'USER'}
                                        </Badge>
                                    ))}
                                </td>
                                <td>
                                    {user.enabled ? 
                                        <Badge bg="success">Hoạt động</Badge> : 
                                        <Badge bg="danger">Đang bị khóa</Badge>
                                    }
                                </td>
                                <td>
                                    {user.username !== 'admin' && (
                                        <Button 
                                            variant={user.enabled ? "outline-danger" : "outline-success"} 
                                            size="sm" 
                                            className="fw-bold px-3"
                                            onClick={() => handleToggleStatus(user.id)}
                                        >
                                            {user.enabled ? "Khóa" : "Mở khóa"}
                                        </Button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </Container>
        </AdminLayout>
    );
};

export default AdminUserPage;