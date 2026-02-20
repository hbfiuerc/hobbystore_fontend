import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Row, Col, Card, Table, Badge, Form, Spinner } from 'react-bootstrap';
import api from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';

const AdminOrderDetailPage = () => {
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrderDetail();
    }, [id]);

    const fetchOrderDetail = async () => {
        try {
            const res = await api.get(`/admin/orders/${id}`);
            console.log("Order Data:", res.data); // Log để kiểm tra
            setOrder(res.data);
        } catch (error) {
            console.error(error);
            alert("Lỗi tải đơn hàng!");
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (newStatus) => {
        try {
            await api.put(`/admin/orders/${id}/status`, { status: newStatus });
            alert("Cập nhật thành công!");
            fetchOrderDetail(); 
        } catch (error) {
            alert("Lỗi: " + (error.response?.data || error.message));
        }
    };

    // --- HÀM XỬ LÝ DỮ LIỆU JSON PHỨC TẠP ---
    
    // 1. Lấy tên sản phẩm (Ưu tiên Tiếng Việt > Snapshot > Tiếng Nhật)
    const getProductName = (item) => {
        const product = item.product;
        
        // Cách 1: Tìm trong translations xem có tiếng Việt (vi) không
        if (product && product.translations) {
            const vi = product.translations.find(t => t.id.languageCode === 'vi');
            if (vi) return vi.name;
            // Nếu không có vi, lấy cái đầu tiên tìm được
            if (product.translations.length > 0) return product.translations[0].name;
        }

        // Cách 2: Lấy từ snapshot (tên lúc mua)
        if (item.productNameSnapshot) return item.productNameSnapshot;

        return "Sản phẩm không xác định";
    };

    // 2. Lấy hình ảnh (Ưu tiên Thumbnail > Ảnh đầu tiên)
    const getProductImage = (item) => {
        const product = item.product;
        if (product && product.images && product.images.length > 0) {
            const thumb = product.images.find(img => img.isThumbnail);
            return thumb ? thumb.imageUrl : product.images[0].imageUrl;
        }
        return "https://via.placeholder.com/50"; // Ảnh mặc định nếu không có
    };

    // 3. Hiển thị Badge trạng thái
    const getStatusBadge = (status) => {
        const map = {
            'PENDING': { bg: 'secondary', text: 'Chờ xử lý' },
            'CONFIRMED': { bg: 'primary', text: 'Đã xác nhận' },
            'PURCHASING_JP': { bg: 'info', text: 'Đang mua tại Nhật' },
            'SHIPPING_JP_VN': { bg: 'warning', text: 'Vận chuyển Nhật-Việt' },
            'WAREHOUSE_VN': { bg: 'info', text: 'Đã về kho VN' },
            'SHIPPING_USER': { bg: 'primary', text: 'Đang giao shipper' },
            'COMPLETED': { bg: 'success', text: 'Hoàn thành' },
            'CANCELLED': { bg: 'danger', text: 'Đã hủy' }
        };
        const s = map[status] || { bg: 'secondary', text: status };
        return <Badge bg={s.bg}>{s.text}</Badge>;
    };

    if (loading) return <Container className="text-center py-5"><Spinner animation="border"/></Container>;
    if (!order) return <Container className="text-center py-5">Không tìm thấy đơn hàng</Container>;

    // Lấy items an toàn
    const items = order.items || order.orderItems || [];

    return (
        <AdminLayout>
            <Container fluid>
                <div className="mb-3">
                    <Link to="/admin/orders" className="btn btn-outline-secondary">
                        &larr; Quay lại danh sách
                    </Link>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3>📦 Đơn hàng #{order.id}</h3>
                    <div><span className="me-2">Trạng thái:</span>{getStatusBadge(order.status)}</div>
                </div>

                <Row>
                    {/* CỘT TRÁI: THÔNG TIN */}
                    <Col md={4}>
                        <Card className="shadow-sm mb-4">
                            <Card.Header className="fw-bold bg-light">Thông tin khách hàng</Card.Header>
                            <Card.Body>
                                <p><strong>Họ tên:</strong> {order.recipientName || order.user?.fullName || '---'}</p>
                                <p><strong>SĐT:</strong> {order.recipientPhone || order.user?.phone_number || <span className="text-danger">Chưa cập nhật</span>}</p>
                                <p><strong>Địa chỉ:</strong> {order.shippingAddress || <span className="text-danger">Chưa cập nhật</span>}</p>
                                <p><strong>Ngày tạo:</strong> {new Date(order.createdAt).toLocaleString('vi-VN')}</p>
                                <hr/>
                                <Form.Label className="fw-bold">Cập nhật trạng thái:</Form.Label>
                                <Form.Select 
                                    value={order.status}
                                    onChange={(e) => handleStatusChange(e.target.value)}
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
                            </Card.Body>
                        </Card>
                    </Col>

                    {/* CỘT PHẢI: SẢN PHẨM */}
                    <Col md={8}>
                        <Card className="shadow-sm">
                            <Card.Header className="fw-bold bg-light">Sản phẩm</Card.Header>
                            <Table hover responsive className="mb-0 align-middle">
                                <thead>
                                    <tr>
                                        <th>Sản phẩm</th>
                                        <th className="text-center">SL</th>
                                        <th className="text-end">Đơn giá</th>
                                        <th className="text-end">Thành tiền</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.length > 0 ? items.map((item, index) => {
                                        // Sử dụng hàm helper đã viết ở trên để lấy dữ liệu an toàn
                                        const name = getProductName(item);
                                        const imgUrl = getProductImage(item);
                                        const price = item.priceAtPurchase || item.price || 0; // JSON của bạn dùng priceAtPurchase
                                        const total = price * item.quantity;

                                        return (
                                            <tr key={index}>
                                                <td>
                                                    <div className="d-flex align-items-center">
                                                        <img 
                                                            src={imgUrl} 
                                                            alt="product" 
                                                            style={{width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px', marginRight: '10px'}} 
                                                        />
                                                        <div>
                                                            <div className="fw-bold">{name}</div>
                                                            <small className="text-muted">SKU: {item.product?.sku || '---'}</small>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="text-center">{item.quantity}</td>
                                                <td className="text-end">{price.toLocaleString()} đ</td>
                                                <td className="text-end fw-bold">{total.toLocaleString()} đ</td>
                                            </tr>
                                        );
                                    }) : (
                                        <tr><td colSpan="4" className="text-center">Không có sản phẩm</td></tr>
                                    )}
                                </tbody>
                                <tfoot className="bg-light">
                                    <tr className="fs-5 text-danger fw-bold">
                                        <td colSpan="3" className="text-end">TỔNG CỘNG:</td>
                                        <td className="text-end">{order.finalAmount?.toLocaleString()} đ</td>
                                    </tr>
                                </tfoot>
                            </Table>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </AdminLayout>
    );
};

export default AdminOrderDetailPage;