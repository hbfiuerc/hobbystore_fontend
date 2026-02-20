import { useEffect, useState } from 'react';
import { Container, Table, Badge, Form, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';

const AdminOrderPage = () => {
    const [orders, setOrders] = useState([]);

    // Load danh sách đơn hàng
    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const res = await api.get('/admin/orders');
            setOrders(res.data);
        } catch (error) {
            console.error("Lỗi tải đơn hàng:", error);
        }
    };

    // Hàm đổi màu trạng thái cho đẹp
    const getStatusBadge = (status) => {
        switch(status) {
            case 'PENDING': return <Badge bg="secondary">Chờ xử lý</Badge>;
            case 'CONFIRMED': return <Badge bg="primary">Đã xác nhận</Badge>;
            case 'PURCHASING_JP': return <Badge bg="info" text="dark">Đang mua tại Nhật</Badge>;
            case 'SHIPPING_JP_VN': return <Badge bg="warning" text="dark">Vận chuyển Nhật ✈ VN</Badge>;
            case 'WAREHOUSE_VN': return <Badge bg="info">Đã về kho VN</Badge>;
            case 'SHIPPING_USER': return <Badge bg="primary">Đang giao cho khách</Badge>;
            case 'COMPLETED': return <Badge bg="success">Hoàn thành</Badge>;
            case 'CANCELLED': return <Badge bg="danger">Đã hủy</Badge>;
            default: return <Badge bg="secondary">{status}</Badge>;
        }
    };

    // Hàm xử lý khi Admin chọn trạng thái mới
    const handleStatusChange = async (orderId, newStatus) => {
        try {
            await api.put(`/admin/orders/${orderId}/status`, { status: newStatus });
            alert("Đã cập nhật trạng thái!");
            fetchOrders(); // Load lại bảng để thấy thay đổi
        } catch (error) {
            alert("Lỗi cập nhật: " + error.message);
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

                <h2 className="mb-4">📝 Quản Lý Đơn Hàng</h2>

                <Table hover responsive className="bg-white shadow-sm">
                    <thead className="bg-light">
                        <tr>
                            <th>Mã ĐH</th>
                            <th>Khách hàng</th>
                            <th>Ngày đặt</th>
                            <th>Tổng tiền</th>
                            <th>Trạng thái hiện tại</th>
                            <th>Thao tác (Đổi trạng thái)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => (
                            <tr key={order.id}>
                                <td>#{order.id}</td>
                                <td>
                                    <strong>{order.recipientName}</strong><br/>
                                    <small className="text-muted">{order.recipientPhone}</small>
                                </td>
                                <td>{new Date(order.createdAt).toLocaleString('vi-VN')}</td>
                                <td className="fw-bold text-danger">
                                    {order.finalAmount?.toLocaleString()} đ
                                </td>
                                <td>{getStatusBadge(order.status)}</td>
                                <td>
                                    {/* Dropdown chọn trạng thái nhanh */}
                                    <Form.Select 
                                        size="sm" 
                                        style={{width: '180px'}} // Tăng chiều rộng xíu cho dễ đọc
                                        value={order.status}
                                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                    >
                                        <option value="PENDING">Chờ xử lý</option>
                                        <option value="CONFIRMED">Đã xác nhận</option>
                                        <option value="PURCHASING_JP">Đang mua tại Nhật</option>
                                        <option value="SHIPPING_JP_VN">Vận chuyển Nhật - VN</option>
                                        <option value="WAREHOUSE_VN">Đã về kho VN</option>
                                        <option value="SHIPPING_USER">Đang giao shipper</option>
                                        <option value="COMPLETED">Hoàn thành</option>
                                        <option value="CANCELLED">Hủy đơn</option>
                                    </Form.Select>
                                </td>
                                <td>
                                    <Link to={`/admin/orders/${order.id}`} className="btn btn-sm btn-primary">
                                        Xem & Xử lý
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </Container>
        </AdminLayout>
    );
};

export default AdminOrderPage;