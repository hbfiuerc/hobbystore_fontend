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
            console.log("Order Data:", res.data); 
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

    const getProductName = (item) => {
        const product = item.product;
        if (product && product.translations) {
            const vi = product.translations.find(t => t.id.languageCode === 'vi');
            if (vi) return vi.name;
            if (product.translations.length > 0) return product.translations[0].name;
        }
        if (item.productNameSnapshot) return item.productNameSnapshot;
        return "Sản phẩm không xác định";
    };

    const getProductImage = (item) => {
        const product = item.product;
        if (product && product.images && product.images.length > 0) {
            const thumb = product.images.find(img => img.isThumbnail);
            return thumb ? thumb.imageUrl : product.images[0].imageUrl;
        }
        return "https://placehold.co/50x50?text=No+Image"; 
    };

    const getStatusBadge = (status) => {
        const map = {
            'PENDING': { bg: 'secondary', text: 'Chờ xử lý' },
            'CONFIRMED': { bg: 'primary', text: 'Đã xác nhận' },
            'PURCHASING_JP': { bg: 'info', text: 'Đang mua tại Nhật' },
            'SHIPPING_JP_VN': { bg: 'warning', text: 'Vận chuyển Nhật-Việt' },
            'WAREHOUSE_VN': { bg: 'info', text: 'Đã về kho VN' },
            'SHIPPING_USER': { bg: 'primary', text: 'Đang giao shipper' },
            'COMPLETED': { bg: 'success', text: 'Hoàn thành' },
            'CANCELLED': { bg: 'danger', text: 'Đã hủy' },
            'PENDING_DEPOSIT': { bg: 'warning', text: 'Chờ thanh toán cọc' },
            'DEPOSITED': { bg: 'info', text: 'Đã đặt cọc' },
            'READY_TO_SHIP': { bg: 'success', text: 'Chờ thanh toán nốt' }
        };
        const s = map[status] || { bg: 'secondary', text: status };
        return <Badge bg={s.bg}>{s.text}</Badge>;
    };

    if (loading) return <Container className="text-center py-5"><Spinner animation="border"/></Container>;
    if (!order) return <Container className="text-center py-5">Không tìm thấy đơn hàng</Container>;

    const items = order.items || order.orderItems || [];

    return (
        <AdminLayout>
            <Container fluid>
                <div className="mb-3">
                    <Link to="/admin/orders" className="btn btn-outline-secondary fw-bold">
                        &larr; Quay lại danh sách
                    </Link>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3 className="fw-bold mb-0">📦 Đơn hàng #{order.id}</h3>
                    <div className="fs-5"><span className="me-2 text-muted">Trạng thái hiện tại:</span>{getStatusBadge(order.status)}</div>
                </div>

                <Row className="g-4">
                    {/* CỘT THÔNG TIN KHÁCH HÀNG */}
                    <Col lg={4}>
                        <Card className="shadow-sm border-0 h-100">
                            <Card.Header className="fw-bold bg-white py-3 fs-5 border-bottom">👤 Thông tin khách hàng</Card.Header>
                            <Card.Body>
                                <p className="mb-2"><strong>Họ tên:</strong> {order.recipientName || order.user?.fullName || '---'}</p>
                                <p className="mb-2"><strong>SĐT:</strong> {order.recipientPhone || order.user?.phone_number || <span className="text-danger">Chưa cập nhật</span>}</p>
                                <p className="mb-2"><strong>Địa chỉ:</strong> {order.shippingAddress || <span className="text-danger">Chưa cập nhật</span>}</p>
                                <p className="mb-2"><strong>Ngày tạo:</strong> {new Date(order.createdAt).toLocaleString('vi-VN')}</p>
                                <p className="mb-0"><strong>Phương thức TT:</strong> <span className="text-primary fw-bold">{order.paymentMethod}</span></p>
                                
                                <div className="mt-4 pt-3 border-top">
                                    <Form.Label className="fw-bold text-danger">Cập nhật trạng thái thủ công:</Form.Label>
                                    <Form.Select 
                                        value={order.status}
                                        onChange={(e) => {
                                            if(window.confirm("Bạn có chắc chắn muốn thay đổi trạng thái đơn hàng này?")) {
                                                handleStatusChange(e.target.value)
                                            }
                                        }}
                                        className="border-danger"
                                    >
                                        <option value="PENDING">Chờ xử lý (Chưa thanh toán/Chưa xác nhận)</option>
                                        <option value="CONFIRMED">Đã xác nhận</option>
                                        <option value="PURCHASING_JP">Đang mua tại Nhật</option>
                                        <option value="SHIPPING_JP_VN">Vận chuyển Nhật - VN</option>
                                        <option value="WAREHOUSE_VN">Đã về kho VN</option>
                                        <option value="SHIPPING_USER">Đang giao shipper (Giao cho khách)</option>
                                        <option value="COMPLETED">Hoàn thành (Đã giao hàng)</option>
                                        <option value="CANCELLED">Hủy đơn</option>
                                        <optgroup label="--- TRẠNG THÁI PRE-ORDER ---">
                                            <option value="PENDING_DEPOSIT">Chờ thanh toán cọc</option>
                                            <option value="DEPOSITED">Đã đặt cọc (Chờ hàng về)</option>
                                            <option value="READY_TO_SHIP">Hàng đã về (Chờ khách thanh toán nốt)</option>
                                        </optgroup>
                                    </Form.Select>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>

                    {/* CỘT DANH SÁCH SẢN PHẨM & TỔNG TIỀN */}
                    <Col lg={8}>
                        <Card className="shadow-sm border-0">
                            <Card.Header className="fw-bold bg-white py-3 fs-5 border-bottom">🛍️ Sản phẩm & Dòng tiền</Card.Header>
                            <Table hover responsive className="mb-0 align-middle">
                                <thead className="bg-light text-muted">
                                    <tr>
                                        <th>Sản phẩm</th>
                                        <th className="text-center">Số lượng</th>
                                        <th className="text-end">Đơn giá</th>
                                        <th className="text-end">Thành tiền</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.length > 0 ? items.map((item, index) => {
                                        const name = getProductName(item);
                                        const imgUrl = getProductImage(item);
                                        const price = item.priceAtPurchase || item.price || 0; 
                                        const total = price * item.quantity;

                                        return (
                                            <tr key={index}>
                                                <td>
                                                    <div className="d-flex align-items-center">
                                                        <img 
                                                            src={imgUrl} 
                                                            alt="product" 
                                                            className="rounded border me-3 bg-white"
                                                            style={{width: '60px', height: '60px', objectFit: 'contain'}} 
                                                        />
                                                        <div>
                                                            <div className="fw-bold">{name}</div>
                                                            <small className="text-muted">SKU: {item.product?.sku || '---'}</small>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="text-center fw-bold">{item.quantity}</td>
                                                <td className="text-end">{price.toLocaleString()} đ</td>
                                                <td className="text-end fw-bold text-danger">{total.toLocaleString()} đ</td>
                                            </tr>
                                        );
                                    }) : (
                                        <tr><td colSpan="4" className="text-center py-4">Không có sản phẩm</td></tr>
                                    )}
                                </tbody>
                                
                                {/* BẢNG THỐNG KÊ DÒNG TIỀN */}
                                <tfoot>
                                    <tr className="bg-light">
                                        <td colSpan="3" className="text-end text-muted py-2">Tổng giá trị sản phẩm:</td>
                                        <td className="text-end fw-bold py-2">{order.totalAmount?.toLocaleString()} đ</td>
                                    </tr>

                                    {/* DÒNG HIỂN THỊ GIẢM GIÁ */}
                                    {order.discountAmount > 0 && (
                                        <tr className="bg-light">
                                            <td colSpan="3" className="text-end fw-bold text-success py-2">
                                                <i className="bi bi-tags-fill me-2"></i> Giảm giá voucher ({order.couponCode}):
                                            </td>
                                            <td className="text-end fw-bold text-success py-2">
                                                - {order.discountAmount?.toLocaleString()} đ
                                            </td>
                                        </tr>
                                    )}

                                    <tr className="bg-light">
                                        <td colSpan="3" className="text-end text-muted py-3 border-bottom">TỔNG CẦN THANH TOÁN:</td>
                                        <td className="text-end fw-bold fs-5 text-danger py-3 border-bottom">{order.finalAmount?.toLocaleString()} đ</td>
                                    </tr>
                                    
                                    {/* LOGIC PHÂN TÍCH TIỀN NHƯ BÊN FRONTEND */}
                                    {order.paidAmount === order.finalAmount ? (
                                        <tr>
                                            <td colSpan="4" className="text-end text-success fw-bold bg-success bg-opacity-10 py-3">
                                                <i className="bi bi-check-circle-fill me-2"></i> KHÁCH ĐÃ THANH TOÁN TOÀN BỘ (100%)
                                            </td>
                                        </tr>
                                    ) : order.paidAmount > 0 ? (
                                        <>
                                            <tr>
                                                <td colSpan="3" className="text-end text-primary fst-italic">Khách đã thanh toán (Tiền cọc):</td>
                                                <td className="text-end fw-bold text-primary">
                                                    - {order.paidAmount?.toLocaleString()} đ
                                                </td>
                                            </tr>
                                            <tr>
                                                <td colSpan="3" className="text-end fw-bold text-danger fs-5 bg-warning bg-opacity-10 py-3">
                                                    SỐ TIỀN CẦN THU THÊM (COD):
                                                </td>
                                                <td className="text-end fw-bold fs-4 text-danger bg-warning bg-opacity-10 py-3">
                                                    {order.remainingAmount?.toLocaleString()} đ
                                                </td>
                                            </tr>
                                        </>
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="text-end fw-bold bg-danger bg-opacity-10 text-danger py-3">
                                                <i className="bi bi-exclamation-triangle-fill me-2"></i> ĐƠN CHƯA THANH TOÁN (Cần thu: {order.finalAmount?.toLocaleString()} đ)
                                            </td>
                                        </tr>
                                    )}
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