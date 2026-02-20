import { useEffect, useState } from 'react';
import { Container, Table, Badge, Button } from 'react-bootstrap';
import api from '../services/api';
import { Link } from 'react-router-dom';

const MyOrdersPage = () => {
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        api.get('/orders/my-orders')
            .then(res => setOrders(res.data.content))
            .catch(err => console.error(err));
    }, []);

    // Helper đổi màu trạng thái
    const getStatusBadge = (status) => {
        switch(status) {
            case 'PENDING': return <Badge bg="warning" text="dark">Chờ xử lý</Badge>;
            case 'COMPLETED': return <Badge bg="success">Hoàn thành</Badge>;
            case 'CANCELLED': return <Badge bg="danger">Đã hủy</Badge>;
            default: return <Badge bg="secondary">{status}</Badge>;
        }
    };

    return (
        <Container className="py-5">
            <h2 className="mb-4">📦 Lịch sử đơn hàng</h2>
            <Table hover responsive className="shadow-sm">
                <thead className="bg-light">
                    <tr>
                        <th>Mã Đơn</th>
                        <th>Ngày đặt</th>
                        <th>Sản phẩm</th>
                        <th>Tổng tiền</th>
                        <th>Trạng thái</th>
                        <th>Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    {orders.map(order => (
                        <tr key={order.id}>
                            <td>#{order.id}</td>
                            <td>{new Date(order.createdAt).toLocaleDateString('vi-VN')}</td>
                            <td>
                                {order.firstProductName} 
                                {order.totalItems > 1 && <span className="text-muted fst-italic"> (+{order.totalItems - 1} món khác)</span>}
                            </td>
                            <td className="fw-bold">{order.finalAmount.toLocaleString()} đ</td>
                            <td>{getStatusBadge(order.status)}</td>
                            <td>
                                <Link to={`/order/${order.id}`} className="btn btn-sm btn-outline-primary">
                                    Xem chi tiết
                                </Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </Container>
    );
};

export default MyOrdersPage;