import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Container, Card, Row, Col, Table, Badge, Spinner, Button } from 'react-bootstrap';
import api from '../services/api';

const OrderDetailPage = () => {
    const { id } = useParams(); 
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    // 1. Hàm gọi API được đưa ra ngoài và bọc bởi useCallback để tái sử dụng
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

    // Hàm hiển thị Badge trạng thái
    const getStatusBadge = (status) => {
        switch(status) {
            case 'PENDING': return <Badge bg="warning" text="dark" className="px-3 py-2 fs-6">Chờ xử lý</Badge>;
            case 'CONFIRMED': return <Badge bg="info" text="dark" className="px-3 py-2 fs-6">Đã xác nhận</Badge>; // Cho VNPAY
            case 'PROCESSING': return <Badge bg="primary" className="px-3 py-2 fs-6">Đang chuẩn bị</Badge>;
            case 'SHIPPED': return <Badge bg="info" className="px-3 py-2 fs-6">Đang giao hàng</Badge>;
            case 'COMPLETED': return <Badge bg="success" className="px-3 py-2 fs-6">Hoàn thành</Badge>;
            case 'CANCELLED': return <Badge bg="danger" className="px-3 py-2 fs-6">Đã hủy</Badge>;
            default: return <Badge bg="secondary" className="px-3 py-2 fs-6">{status}</Badge>;
        }
    };

    // Hàm lấy ảnh sản phẩm an toàn
    const getProductImage = (item) => {
        // Ưu tiên lấy ảnh trực tiếp từ DTO (nếu Backend đã gửi)
        if (item.productImage) return item.productImage;
        
        // Hoặc tìm sâu vào object product (dự phòng)
        const product = item.product;
        if (product) {
            if (product.thumbnail) return product.thumbnail;
            if (product.images && product.images.length > 0) {
                const thumb = product.images.find(img => img.isThumbnail);
                return thumb ? thumb.imageUrl : product.images[0].imageUrl;
            }
        }
        
        // Fallback mặc định nếu không có ảnh nào
        return "https://placehold.co/60x60?text=No+Image";
    };

    // Hàm xử lý Hủy đơn hàng
    const handleCancelOrder = async () => {
        const confirmCancel = window.confirm("Bạn có chắc chắn muốn hủy đơn hàng này không?");
        if (!confirmCancel) return;

        try {
            // Dùng biến `id` lấy từ useParams ở trên
            await api.put(`/orders/${id}/cancel`);
            alert("Đã hủy đơn hàng thành công!");
            
            // Gọi lại hàm fetch để cập nhật giao diện ngay lập tức
            fetchOrderDetail(); 
            
        } catch (err) {
            console.error(err);
            alert(err.response?.data || "Có lỗi xảy ra khi hủy đơn hàng.");
        }
    };

    // Tính toán tiền bạc
    const calculatedTotalAmount = order.items?.reduce((sum, item) => sum + (item.subTotal || (item.price * item.quantity) || 0), 0) || 0;
    const finalAmount = order.finalAmount || calculatedTotalAmount;
    const shippingFee = order.shippingFee || (finalAmount - calculatedTotalAmount); 

    return (
        <Container className="py-5">
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
                <h2 className="mb-0 fw-bold">Chi tiết đơn hàng <span className="text-primary">#{order.id}</span></h2>
                <Link to="/my-orders" className="btn btn-outline-secondary mt-3 mt-md-0 fw-bold">
                    &larr; Quay lại danh sách
                </Link>
            </div>

            <Row className="g-4">
                {/* CỘT TRÁI: THÔNG TIN CHUNG */}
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
                            
                            {/* CHỈ HIỆN NÚT HỦY KHI ĐƠN HÀNG ĐANG CHỜ XỬ LÝ */}
                            {order.status === 'PENDING' && (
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

                {/* CỘT PHẢI: DANH SÁCH SẢN PHẨM */}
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
                                    <td className="text-end fw-bold">{calculatedTotalAmount.toLocaleString()} đ</td>
                                </tr>
                                <tr>
                                    <td colSpan="3" className="text-end text-muted">Phí vận chuyển:</td>
                                    <td className="text-end fw-bold text-success">{shippingFee <= 0 ? "Miễn phí" : `${shippingFee.toLocaleString()} đ`}</td>
                                </tr>
                                <tr>
                                    <td colSpan="3" className="text-end fw-bold fs-5">TỔNG CỘNG:</td>
                                    <td className="text-end fw-bold fs-4 text-danger">{finalAmount.toLocaleString()} đ</td>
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