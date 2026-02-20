import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Container, Card, Row, Col, Table, Badge, Spinner, Button } from 'react-bootstrap';
import api from '../services/api';

const OrderDetailPage = () => {
    const { id } = useParams(); // Lấy ID đơn hàng từ URL
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrderDetail = async () => {
            try {
                const response = await api.get(`/orders/${id}`);
                setOrder(response.data);
            } catch (error) {
                console.error("Lỗi:", error);
                alert("Không thể tải thông tin đơn hàng (hoặc bạn không có quyền xem)!");
                navigate('/my-orders');
            } finally {
                setLoading(false);
            }
        };

        fetchOrderDetail();
    }, [id, navigate]);

    if (loading) return <Container className="text-center py-5"><Spinner animation="border" /></Container>;
    if (!order) return null;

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
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="mb-0">Chi tiết đơn hàng #{order.id}</h2>
                <Link to="/my-orders" className="btn btn-outline-secondary">← Quay lại danh sách</Link>
            </div>

            <Row>
                {/* CỘT TRÁI: THÔNG TIN CHUNG */}
                <Col md={4} className="mb-4">
                    <Card className="shadow-sm h-100">
                        <Card.Header className="fw-bold bg-light">Thông tin nhận hàng</Card.Header>
                        <Card.Body>
                            <p><strong>Người nhận:</strong> {order.recipientName}</p>
                            <p><strong>SĐT:</strong> {order.recipientPhone}</p>
                            <p><strong>Địa chỉ:</strong> {order.shippingAddress}</p>
                            <p><strong>Ngày đặt:</strong> {new Date(order.createdAt).toLocaleString('vi-VN')}</p>
                            <p><strong>Thanh toán:</strong> {order.paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng' : order.paymentMethod}</p>
                            <p><strong>Trạng thái:</strong> {getStatusBadge(order.status)}</p>
                        </Card.Body>
                    </Card>
                </Col>

                {/* CỘT PHẢI: DANH SÁCH SẢN PHẨM */}
                <Col md={8}>
                    <Card className="shadow-sm">
                        <Card.Header className="fw-bold bg-light">Sản phẩm đã mua</Card.Header>
                        <Table responsive hover className="mb-0">
                            <thead>
                                <tr>
                                    <th>Sản phẩm</th>
                                    <th className="text-center">SL</th>
                                    <th className="text-end">Đơn giá</th>
                                    <th className="text-end">Thành tiền</th>
                                </tr>
                            </thead>
                            <tbody>
                                {order.items.map((item, index) => (
                                    <tr key={index}>
                                        <td>
                                            <div className="fw-bold">{item.productName}</div>
                                            {/* Nếu có ảnh thì hiển thị thêm ở đây */}
                                        </td>
                                        <td className="text-center">{item.quantity}</td>
                                        <td className="text-end">{item.price.toLocaleString()} đ</td>
                                        <td className="text-end fw-bold">{item.subTotal.toLocaleString()} đ</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-light">
                                <tr>
                                    <td colSpan="3" className="text-end">Tạm tính:</td>
                                    <td className="text-end">{order.totalAmount?.toLocaleString()} đ</td>
                                </tr>
                                <tr>
                                    <td colSpan="3" className="text-end">Phí vận chuyển:</td>
                                    <td className="text-end">{order.shippingFee?.toLocaleString()} đ</td>
                                </tr>
                                <tr className="fs-5 text-danger fw-bold">
                                    <td colSpan="3" className="text-end">TỔNG CỘNG:</td>
                                    <td className="text-end">{order.finalAmount.toLocaleString()} đ</td>
                                </tr>
                            </tfoot>
                        </Table>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default OrderDetailPage;
