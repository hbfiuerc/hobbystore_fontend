import { useEffect, useState } from 'react';
import { Container, Table, Badge, Button, Image, Modal, Form, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';

const AdminUserPage = () => {
    const [users, setUsers] = useState([]);
    
    // State cho Modal thêm người dùng
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        username: '', password: '', fullName: '', email: '', phone_number: '', role: 'ROLE_STAFF'
    });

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
            fetchUsers(); 
        } catch (error) {
            alert("Lỗi: " + (error.response?.data || "Không thể thực hiện thao tác này"));
        }
    };

    // Xử lý tạo người dùng
    const handleCreateUser = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/users', formData);
            alert("Tạo người dùng thành công!");
            setShowModal(false);
            setFormData({ username: '', password: '', fullName: '', email: '', phone_number: '', role: 'ROLE_STAFF' });
            fetchUsers(); // Tải lại danh sách
        } catch (error) {
            alert("Lỗi: " + (error.response?.data || "Không thể tạo người dùng"));
        }
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Hàm render badge role cho đẹp
    const renderRoleBadge = (roleName) => {
        switch (roleName) {
            case 'ROLE_ADMIN': return <Badge bg="danger" className="me-1">ADMIN</Badge>;
            case 'ROLE_STAFF': return <Badge bg="warning" text="dark" className="me-1">STAFF</Badge>;
            default: return <Badge bg="primary" className="me-1">USER</Badge>;
        }
    };

    return (
        <AdminLayout>
            <Container fluid>
                <div className="mb-3 d-flex justify-content-between align-items-center">
                    <Link to="/admin/dashboard" className="btn btn-outline-secondary">
                        &larr; Quay lại Dashboard
                    </Link>
                    <Button variant="primary" onClick={() => setShowModal(true)}>
                        + Thêm người dùng
                    </Button>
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
                                        <span key={role.id}>{renderRoleBadge(role.name)}</span>
                                    ))}
                                </td>
                                <td>
                                    {user.enabled ? 
                                        <Badge bg="success">Hoạt động</Badge> : 
                                        <Badge bg="secondary">Đang bị khóa</Badge>
                                    }
                                </td>
                                <td>
                                    {user.username !== 'admin' && (
                                        <>
                                            <Button 
                                                variant={user.enabled ? "outline-warning" : "outline-success"} 
                                                size="sm" 
                                                className="fw-bold px-3 me-2"
                                                onClick={() => handleToggleStatus(user.id)}
                                            >
                                                {user.enabled ? "Khóa" : "Mở khóa"}
                                            </Button>
                                            <Button variant="outline-danger" size="sm" onClick={() => handleDelete(user.id)}>
                                                Xóa
                                            </Button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>

                {/* Modal Thêm người dùng */}
                <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
                    <Modal.Header closeButton>
                        <Modal.Title>Thêm Người Dùng Mới</Modal.Title>
                    </Modal.Header>
                    <Form onSubmit={handleCreateUser}>
                        <Modal.Body>
                            <Row className="mb-3">
                                <Form.Group as={Col} md="6">
                                    <Form.Label>Tên đăng nhập *</Form.Label>
                                    <Form.Control required type="text" name="username" value={formData.username} onChange={handleInputChange} />
                                </Form.Group>
                                <Form.Group as={Col} md="6">
                                    <Form.Label>Mật khẩu *</Form.Label>
                                    <Form.Control required type="password" name="password" value={formData.password} onChange={handleInputChange} />
                                </Form.Group>
                            </Row>
                            <Row className="mb-3">
                                <Form.Group as={Col} md="12">
                                    <Form.Label>Họ và tên *</Form.Label>
                                    <Form.Control required type="text" name="fullName" value={formData.fullName} onChange={handleInputChange} />
                                </Form.Group>
                            </Row>
                            <Row className="mb-3">
                                <Form.Group as={Col} md="6">
                                    <Form.Label>Email *</Form.Label>
                                    <Form.Control required type="email" name="email" value={formData.email} onChange={handleInputChange} />
                                </Form.Group>
                                <Form.Group as={Col} md="6">
                                    <Form.Label>Số điện thoại</Form.Label>
                                    <Form.Control type="text" name="phone_number" value={formData.phone_number} onChange={handleInputChange} />
                                </Form.Group>
                            </Row>
                            <Form.Group className="mb-3">
                                <Form.Label>Phân quyền (Role) *</Form.Label>
                                <Form.Select name="role" value={formData.role} onChange={handleInputChange}>
                                    <option value="ROLE_USER">Khách hàng (User)</option>
                                    <option value="ROLE_STAFF">Nhân viên (Staff)</option>
                                    <option value="ROLE_ADMIN">Quản trị viên (Admin)</option>
                                </Form.Select>
                            </Form.Group>
                        </Modal.Body>
                        <Modal.Footer>
                            <Button variant="secondary" onClick={() => setShowModal(false)}>Hủy</Button>
                            <Button variant="primary" type="submit">Tạo tài khoản</Button>
                        </Modal.Footer>
                    </Form>
                </Modal>
            </Container>
        </AdminLayout>
    );
};

export default AdminUserPage;