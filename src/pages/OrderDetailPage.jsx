import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Container, Card, Row, Col, Table, Badge, Spinner, Button } from 'react-bootstrap';
import api from '../services/api';

const OrderDetailPage = () => {
    const { id } = useParams(); 
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    
    const formatMoney = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
    };

    const fetchOrderDetail = useCallback(async () => {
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
    }, [id, navigate]);

    useEffect(() => {
        fetchOrderDetail();
    }, [fetchOrderDetail]);

    if (loading) return <Container className="text-center py-5"><Spinner animation="border" variant="primary" /></Container>;
    if (!order) return null;

    const getStatusBadge = (status) => {
        switch(status) {
            case 'PENDING': return <Badge bg="warning" text="dark" className="px-3 py-2 fs-6">Chờ xử lý</Badge>;
            case 'CONFIRMED': return <Badge bg="info" text="dark" className="px-3 py-2 fs-6">Đã xác nhận</Badge>; 
            case 'PROCESSING': return <Badge bg="primary" className="px-3 py-2 fs-6">Đang chuẩn bị</Badge>;
            case 'SHIPPED': return <Badge bg="info" className="px-3 py-2 fs-6">Đang giao hàng</Badge>;
            case 'COMPLETED': return <Badge bg="success" className="px-3 py-2 fs-6">Hoàn thành</Badge>;
            case 'CANCELLED': return <Badge bg="danger" className="px-3 py-2 fs-6">Đã hủy</Badge>;
            case 'PENDING_DEPOSIT': return <Badge bg="warning" text="dark" className="px-3 py-2 fs-6">Chờ thanh toán cọc</Badge>;
            case 'DEPOSITED': return <Badge bg="info" text="dark" className="px-3 py-2 fs-6">Đã cọc</Badge>;
            case 'READY_TO_SHIP': return <Badge bg="success" className="px-3 py-2 fs-6">Chờ thanh toán (Hàng đã về)</Badge>;
            default: return <Badge bg="secondary" className="px-3 py-2 fs-6">{status}</Badge>;
        }
    };

    const getProductImage = (item) => {
        if (item.productImage) return item.productImage;
        const product = item.product;
        if (product) {
            if (product.thumbnail) return product.thumbnail;
            if (product.images && product.images.length > 0) {
                const thumb = product.images.find(img => img.isThumbnail);
                return thumb ? thumb.imageUrl : product.images[0].imageUrl;
            }
        }
        return "https://placehold.co/60x60?text=No+Image";
    };

    const handleCancelOrder = async () => {
        const confirmCancel = window.confirm("Bạn có chắc chắn muốn hủy đơn hàng này không?");
        if (!confirmCancel) return;

        try {
            await api.put(`/orders/${id}/cancel`);
            alert("Đã hủy đơn hàng thành công!");
            fetchOrderDetail(); 
        } catch (err) {
            console.error(err);
            alert(err.response?.data || "Có lỗi xảy ra khi hủy đơn hàng.");
        }
    };

    const calculatedTotalAmount = order.items?.reduce((sum, item) => sum + (item.subTotal || (item.price * item.quantity) || 0), 0) || 0;
    const finalAmount = order.finalAmount || calculatedTotalAmount;

    return (
        <Container className="py-5">
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
                <h2 className="mb-0 fw-bold">Chi tiết đơn hàng <span className="text-primary">#{order.id}</span></h2>
                <Link to="/my-orders" className="btn btn-outline-secondary mt-3 mt-md-0 fw-bold">
                    &larr; Quay lại danh sách
                </Link>
            </div>

            <Row className="g-4">
                <Col lg={4}>
                    <Card className="shadow-sm border-0 h-100">
                        <Card.Header className="fw-bold bg-light py-3 fs-5">📍 Thông tin nhận hàng</Card.Header>
                        <Card.Body>
                            <div className="mb-3 border-bottom pb-3">
                                <p className="mb-1 text-muted">Trạng thái đơn hàng:</p>
                                {getStatusBadge(order.status)}
                            </div>
                            <p className="mb-2"><strong className="text-muted">Người nhận:</strong> <span className="fw-bold">{order.recipientName}</span></p>
                            <p className="mb-2"><strong className="text-muted">SĐT:</strong> {order.recipientPhone}</p>
                            <p className="mb-2"><strong className="text-muted">Địa chỉ:</strong> {order.shippingAddress}</p>
                            <p className="mb-2"><strong className="text-muted">Ngày đặt:</strong> {order.createdAt ? new Date(order.createdAt).toLocaleString('vi-VN') : 'N/A'}</p>
                            <p className="mb-0"><strong className="text-muted">Thanh toán:</strong> {order.paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng (COD)' : order.paymentMethod}</p>
                            
                            {/* Cho phép hủy nếu đang chờ xử lý hoặc chờ cọc */}
                            {(order.status === 'PENDING' || order.status === 'PENDING_DEPOSIT') && (
                                <div className="mt-4 pt-3 border-top">
                                    <Button 
                                        variant="outline-danger" 
                                        className="w-100 fw-bold"
                                        onClick={handleCancelOrder}
                                    >
                                        <i className="bi bi-x-circle me-2"></i>
                                        Hủy đơn hàng
                                    </Button>
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                </Col>

                <Col lg={8}>
                    <Card className="shadow-sm border-0">
                        <Card.Header className="fw-bold bg-light py-3 fs-5">📦 Sản phẩm đã mua</Card.Header>
                        <Table responsive hover className="mb-0 align-middle">
                            <thead className="bg-light text-muted">
                                <tr>
                                    <th>Sản phẩm</th>
                                    <th className="text-center">Số lượng</th>
                                    <th className="text-end">Đơn giá</th>
                                    <th className="text-end">Thành tiền</th>
                                </tr>
                            </thead>
                            <tbody>
                                {order.items?.map((item, index) => (
                                    <tr key={index}>
                                        <td>
                                            <div className="d-flex align-items-center">
                                                <img 
                                                    src={getProductImage(item)} 
                                                    alt={item.productName}
                                                    className="rounded border me-3 bg-white"
                                                    style={{ width: '60px', height: '60px', objectFit: 'contain' }}
                                                />
                                                <div className="fw-bold">{item.productName}</div>
                                            </div>
                                        </td>
                                        <td className="text-center fw-bold">{item.quantity}</td>
                                        <td className="text-end">{(item.price || 0).toLocaleString()} đ</td>
                                        <td className="text-end fw-bold text-danger">{(item.subTotal || (item.price * item.quantity) || 0).toLocaleString()} đ</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-light">
                                <tr>
                                    <td colSpan="3" className="text-end text-muted">Tạm tính:</td>
                                    <td className="text-end fw-bold">{formatMoney(order.finalAmount)}</td>
                                </tr>
                                <tr>
                                    <td colSpan="3" className="text-end text-muted">Phí vận chuyển:</td>
                                    <td className="text-end fw-bold text-success">Miễn phí</td>
                                </tr>
                                {order.discountAmount > 0 && (
                                    <tr>
                                        <td colSpan="3" className="text-end fw-bold text-success">
                                            <i className="bi bi-tags-fill me-2"></i> Giảm giá voucher ({order.couponCode}):
                                        </td>
                                        <td className="text-end fw-bold text-success">- {formatMoney(order.discountAmount)}</td>
                                    </tr>
                                )}
                                <tr>
                                    <td colSpan="3" className="text-end fw-bold fs-5">TỔNG CỘNG:</td>
                                    <td className="text-end fw-bold fs-5 text-danger">{formatMoney(order.finalAmount)}</td>
                                </tr>

                                {/* LOGIC MỚI ĐÃ ĐƯỢC CHUẨN HÓA */}
                                {order.paidAmount === order.finalAmount ? (
                                    <tr>
                                        <td colSpan="4" className="text-end text-success fw-bold bg-success bg-opacity-10 py-3">
                                            <i className="bi bi-check-circle-fill me-2"></i> ĐÃ THANH TOÁN TOÀN BỘ
                                        </td>
                                    </tr>
                                ) : order.paidAmount > 0 ? (
                                    <>
                                        <tr>
                                            <td colSpan="3" className="text-end text-primary fst-italic border-bottom-0">Đã thanh toán (Tiền cọc):</td>
                                            <td className="text-end fw-bold text-primary border-bottom-0">
                                                - {formatMoney(order.paidAmount)}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td colSpan="3" className="text-end fw-bold text-danger fs-5 bg-warning bg-opacity-10 py-3">
                                                CÒN LẠI CẦN THU (COD):
                                            </td>
                                            <td className="text-end fw-bold fs-4 text-danger bg-warning bg-opacity-10 py-3">
                                                {formatMoney(order.remainingAmount)}
                                            </td>
                                        </tr>
                                    </>
                                ) : (
                                    <tr>
                                        <td colSpan="4" className="text-end text-warning fw-bold bg-light py-3" style={{ color: '#d97706' }}>
                                            <i className="bi bi-info-circle-fill me-2"></i> CHƯA THANH TOÁN (Thu tiền mặt khi giao hàng)
                                        </td>
                                    </tr>
                                )}
                            </tfoot>
                        </Table>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default OrderDetailPage;