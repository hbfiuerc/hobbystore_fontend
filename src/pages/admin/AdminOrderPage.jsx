import { useEffect, useState } from 'react';
import { Container, Table, Badge, Form, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';

const AdminOrderPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    useEffect(() => {
        fetchOrders();
    }, [currentPage]);

    const fetchOrders = async (pageIndex = 0) => {
        try {
            setLoading(true);
            const res = await api.get(`/admin/orders?page=${pageIndex}&size=10`);
            
            setOrders(res.data.content); 
            setTotalPages(res.data.totalPages); 
        } catch (error) {
            console.error("Lỗi tải đơn hàng:", error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        switch(status) {
            case 'PENDING': return <Badge bg="secondary" className="px-2 py-1">Chờ xử lý</Badge>;
            case 'CONFIRMED': return <Badge bg="primary" className="px-2 py-1">Đã xác nhận</Badge>;
            case 'PURCHASING_JP': return <Badge bg="info" text="dark" className="px-2 py-1">Đang mua tại Nhật</Badge>;
            case 'SHIPPING_JP_VN': return <Badge bg="warning" text="dark" className="px-2 py-1">Vận chuyển Nhật ✈ VN</Badge>;
            case 'WAREHOUSE_VN': return <Badge bg="info" className="px-2 py-1">Đã về kho VN</Badge>;
            case 'SHIPPING_USER': return <Badge bg="primary" className="px-2 py-1">Đang giao cho khách</Badge>;
            case 'COMPLETED': return <Badge bg="success" className="px-2 py-1">Hoàn thành</Badge>;
            case 'CANCELLED': return <Badge bg="danger" className="px-2 py-1">Đã hủy</Badge>;
            default: return <Badge bg="secondary" className="px-2 py-1">{status}</Badge>;
        }
    };

    const handleStatusChange = async (orderId, newStatus) => {
        try {
            await api.put(`/admin/orders/${orderId}/status`, { status: newStatus });
            
            setOrders(prevOrders => 
                prevOrders.map(order => 
                    order.id === orderId ? { ...order, status: newStatus } : order
                )
            );
        } catch (error) {
            alert("Lỗi cập nhật: " + (error.response?.data || error.message));
        }
    };

    if (loading) return <AdminLayout><Container className="text-center py-5"><Spinner animation="border" variant="primary" /></Container></AdminLayout>;

   
    const handleDownloadInvoice = async (orderId) => {
        try {
            
            const response = await api.get(`/orders/${orderId}/export-invoice`, {
                responseType: 'blob' 
            });

            
            const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
            
            
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `JP_Hobby_Invoice_${orderId}.pdf`); 
            document.body.appendChild(link);
            link.click();
            
            
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);
            
        } catch (error) {
            console.error("Lỗi tải hóa đơn:", error);
            alert("Có lỗi xảy ra khi xuất hóa đơn! Vui lòng thử lại.");
        }
    };

    const handlePreviewInvoice = async (orderId) => {
        try {

            const response = await api.get(`/orders/${orderId}/export-invoice`, {
                responseType: 'blob' 
            });

            const file = new Blob([response.data], { type: 'application/pdf' });

            const fileURL = URL.createObjectURL(file);

            window.open(fileURL, '_blank');

        } catch (error) {
            console.error("Lỗi khi xem hóa đơn:", error);
            alert("Không thể hiển thị hóa đơn lúc này! Vui lòng thử lại sau.");
        }
    };

    return (
        <AdminLayout>
            <Container fluid className="py-4">
                <div className="mb-3">
                    <Link to="/admin/dashboard" className="btn btn-outline-secondary">
                        &larr; Quay lại Dashboard
                    </Link>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h2 className="mb-0 fw-bold">📝 Quản Lý Đơn Hàng</h2>
                </div>

                <Table hover responsive className="bg-white shadow-sm align-middle">
                    <thead className="bg-light">
                        <tr>
                            <th>Mã ĐH</th>
                            <th>Khách hàng</th>
                            <th>Ngày đặt</th>
                            <th className="text-end">Tổng tiền</th>
                            <th className="text-center">Trạng thái hiện tại</th>
                            <th className="text-center">Thao tác (Đổi trạng thái)</th>
                            <th className="text-center">Chi tiết</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.length > 0 ? orders.map(order => (
                            <tr key={order.id}>
                                <td className="fw-bold text-primary">#{order.id}</td>
                                <td>
                                    <strong>{order.recipientName || order.user?.fullName || 'Khách vãng lai'}</strong><br/>
                                    <small className="text-muted">{order.recipientPhone || 'Không có SĐT'}</small>
                                </td>
                                <td>{order.createdAt ? new Date(order.createdAt).toLocaleString('vi-VN') : 'N/A'}</td>
                                <td className="fw-bold text-danger text-end">
                                    {(order.finalAmount || 0).toLocaleString()} đ
                                </td>
                                <td className="text-center">{getStatusBadge(order.status)}</td>
                                <td className="text-center">
                                    <Form.Select 
                                        size="sm" 
                                        className="mx-auto"
                                        style={{ width: '180px', cursor: 'pointer' }} 
                                        value={order.status}
                                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                        disabled={order.status === 'COMPLETED' || order.status === 'CANCELLED'} 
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
                                <td className="text-center">
                                    <Link to={`/admin/orders/${order.id}`} className="btn btn-sm btn-outline-primary fw-bold px-3">
                                        Xem & Xử lý
                                    </Link>
                                    <button 
                                        onClick={() => handlePreviewInvoice(order.id)}
                                        className="btn btn-sm btn-info fw-bold px-3 text-nowrap ms-2 text-white" 
                                    >
                                        <i className="bi bi-eye-fill me-1"></i> Xem hóa đơn
                                    </button>
                                </td>
                            </tr>
                        )) : (
                            <tr><td colSpan="7" className="text-center py-4">Chưa có đơn hàng nào trong hệ thống.</td></tr>
                        )}
                    </tbody>
                </Table>
                    {/* Thanh Phân Trang */}
                    {totalPages > 1 && (
                        <div className="d-flex justify-content-center mt-4">
                            <button 
                                className="btn btn-outline-secondary me-2" 
                                disabled={currentPage === 0}
                                onClick={() => setCurrentPage(prev => prev - 1)}
                            >
                                &laquo; Trang trước
                            </button>
                            <span className="align-self-center fw-bold mx-3">
                                Trang {currentPage + 1} / {totalPages}
                            </span>
                            <button 
                                className="btn btn-outline-secondary ms-2" 
                                disabled={currentPage >= totalPages - 1}
                                onClick={() => setCurrentPage(prev => prev + 1)}
                            >
                                Trang sau &raquo;
                            </button>
                        </div>
                    )}
            </Container>
        </AdminLayout>
    );
    
};

export default AdminOrderPage;