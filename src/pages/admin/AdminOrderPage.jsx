import { useEffect, useState } from 'react';
import { Container, Table, Badge, Form, Spinner, InputGroup, Button, Pagination } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';

const AdminOrderPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [keyword, setKeyword] = useState('');
    const [searchTrigger, setSearchTrigger] = useState(0); 

    useEffect(() => {
        fetchOrders(currentPage);
    }, [currentPage, searchTrigger]);

    const fetchOrders = async (pageIndex = 0) => {
        try {
            setLoading(true);
            const res = await api.get(`/admin/orders?page=${pageIndex}&size=10&keyword=${encodeURIComponent(keyword)}`);
            setOrders(res.data.content); 
            setTotalPages(res.data.totalPages); 
        } catch (error) {
            console.error("Lỗi tải đơn hàng:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setCurrentPage(0);
        setSearchTrigger(prev => prev + 1); 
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
                prevOrders.map(order => order.id === orderId ? { ...order, status: newStatus } : order)
            );
        } catch (error) {
            alert("Lỗi cập nhật: " + (error.response?.data || error.message));
        }
    };

    const handlePreviewInvoice = async (orderId) => {
        try {
            const response = await api.get(`/orders/${orderId}/export-invoice`, { responseType: 'blob' });
            const file = new Blob([response.data], { type: 'application/pdf' });
            const fileURL = URL.createObjectURL(file);
            window.open(fileURL, '_blank');
        } catch (error) {
            console.error("Lỗi khi xem hóa đơn:", error);
            alert("Không thể hiển thị hóa đơn lúc này!");
        }
    };

    const renderPaginationItems = () => {
        let items = [];
        for (let number = 0; number < totalPages; number++) {
            if (number === 0 || number === totalPages - 1 || (number >= currentPage - 1 && number <= currentPage + 1)) {
                items.push(
                    <Pagination.Item key={number} active={number === currentPage} onClick={() => setCurrentPage(number)}>
                        {number + 1}
                    </Pagination.Item>
                );
            } else if (number === currentPage - 2 || number === currentPage + 2) {
                items.push(<Pagination.Ellipsis key={`ellipsis-${number}`} disabled />);
            }
        }
        return items;
    };

    if (loading && orders.length === 0) return <AdminLayout><Container className="text-center py-5"><Spinner animation="border" variant="primary" /></Container></AdminLayout>;

    return (
        <AdminLayout>
            <Container fluid className="py-4">
                <div className="mb-3">
                    <Link to="/admin/dashboard" className="btn btn-outline-secondary">
                        &larr; Quay lại Dashboard
                    </Link>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
                    <h2 className="mb-2 mb-md-0 fw-bold">📝 Quản Lý Đơn Hàng</h2>
                    
                    {/* THANH TÌM KIẾM */}
                    <Form onSubmit={handleSearch} style={{ maxWidth: '400px', width: '100%' }}>
                        <InputGroup>
                            <Form.Control
                                placeholder="Tìm theo Mã, Tên KH, SĐT..."
                                value={keyword}
                                onChange={(e) => setKeyword(e.target.value)}
                            />
                            <Button type="submit" variant="primary">
                                <i className="bi bi-search"></i> Tìm
                            </Button>
                        </InputGroup>
                    </Form>
                </div>

                <Table hover responsive className="bg-white shadow-sm align-middle">
                    {/* ... (Giữ nguyên phần <thead> và <tbody> của Table như cũ) ... */}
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
                            <tr><td colSpan="7" className="text-center py-4 text-muted">Không tìm thấy đơn hàng nào.</td></tr>
                        )}
                    </tbody>
                </Table>

                {/* THANH PHÂN TRANG MỚI */}
                {totalPages > 1 && (
                    <div className="d-flex justify-content-center mt-4">
                        <Pagination>
                            <Pagination.Prev 
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 0))} 
                                disabled={currentPage === 0} 
                            >
                                Trang trước
                            </Pagination.Prev>
                            
                            {renderPaginationItems()}
                            
                            <Pagination.Next 
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages - 1))} 
                                disabled={currentPage >= totalPages - 1} 
                            >
                                Trang sau
                            </Pagination.Next>
                        </Pagination>
                    </div>
                )}
            </Container>
        </AdminLayout>
    );
};

export default AdminOrderPage;