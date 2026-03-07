import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Container, Card, Row, Col, Table, Badge, Spinner } from 'react-bootstrap';
import api from '../services/api';

const OrderDetailPage = () => {
    const { id } = useParams(); 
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

    if (loading) return <Container className="text-center py-5"><Spinner animation="border" variant="primary" /></Container>;
    if (!order) return null;

    const getStatusBadge = (status) => {
        switch(status) {
            case 'PENDING': return <Badge bg="warning" text="dark" className="px-3 py-2 fs-6">Chờ xử lý</Badge>;
            case 'PROCESSING': return <Badge bg="info" className="px-3 py-2 fs-6">Đang chuẩn bị</Badge>;
            case 'SHIPPED': return <Badge bg="primary" className="px-3 py-2 fs-6">Đang giao hàng</Badge>;
            case 'COMPLETED': return <Badge bg="success" className="px-3 py-2 fs-6">Hoàn thành</Badge>;
            case 'CANCELLED': return <Badge bg="danger" className="px-3 py-2 fs-6">Đã hủy</Badge>;
            default: return <Badge bg="secondary" className="px-3 py-2 fs-6">{status}</Badge>;
        }
    };

    // --- HÀM THÔNG MINH ĐỂ QUÉT ẢNH ---
    const getProductImage = (item) => {
        // 1. Nếu Backend trả về chuẩn trong productImage
        if (item.productImage) return item.productImage;
        
        // 2. Nếu Backend trả về object product lồng bên trong (giống Admin)
        const product = item.product;
        if (product) {
            if (product.thumbnail) return product.thumbnail;
            if (product.images && product.images.length > 0) {
                const thumb = product.images.find(img => img.isThumbnail);
                return thumb ? thumb.imageUrl : product.images[0].imageUrl;
            }
        }
        
        // 3. Fallback mặc định
        return "https://placehold.co/60x60?text=No+Image";
    };

    // --- TÍNH TOÁN LẠI TIỀN PHÒNG KHI BACKEND TRẢ VỀ NULL ---
    // Tính tổng tiền các món hàng (Tạm tính)
    const calculatedTotalAmount = order.items?.reduce((sum, item) => sum + (item.subTotal || (item.price * item.quantity) || 0), 0) || 0;
    const finalAmount = order.finalAmount || calculatedTotalAmount;
    const shippingFee = order.shippingFee || (finalAmount - calculatedTotalAmount); // Suy ra phí ship nếu có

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
                                                {/* GỌI HÀM LẤY ẢNH Ở ĐÂY 👇 */}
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
                                    {/* SỬ DỤNG BIẾN ĐÃ TÍNH TOÁN LẠI 👇 */}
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