import { useEffect, useState, useMemo } from 'react';
import { Container, Table, Badge, Form, Spinner, InputGroup, Button, Pagination } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';

const AdminPendingOrderPage = () => {
    const [allOrders, setAllOrders] = useState([]); 
    const [loading, setLoading] = useState(true);
    
    const [keyword, setKeyword] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [currentPage, setCurrentPage] = useState(0);
    const pageSize = 10;

    useEffect(() => {
        fetchPendingOrders();
    }, []);

    const fetchPendingOrders = async () => {
        try {
            const res = await api.get('/admin/orders/pending');
            const dataList = res.data.content || res.data || [];          
            const sortedData = [...dataList].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setAllOrders(sortedData);
        } catch (error) {
            console.error("Lỗi tải đơn hàng cần xử lý:", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredOrders = useMemo(() => {
        if (!keyword.trim()) return allOrders;
        const lowerKeyword = keyword.toLowerCase();
        return allOrders.filter(o => 
            o.id.toString().includes(lowerKeyword) ||
            (o.recipientName || o.user?.fullName || '').toLowerCase().includes(lowerKeyword) ||
            (o.recipientPhone || '').includes(lowerKeyword)
        );
    }, [allOrders, keyword]);

    const totalPages = Math.ceil(filteredOrders.length / pageSize);
    const displayedOrders = filteredOrders.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

    const handleSearch = (e) => {
        e.preventDefault();
        setKeyword(searchInput);
        setCurrentPage(0); 
    };

    const getStatusBadge = (status) => {
        switch(status) {
            case 'PENDING': return <Badge bg="secondary" className="px-2 py-1">Chờ xử lý</Badge>;
            case 'CONFIRMED': return <Badge bg="primary" className="px-2 py-1">Đã xác nhận</Badge>;
            case 'PURCHASING_JP': return <Badge bg="info" text="dark" className="px-2 py-1">Đang mua tại Nhật</Badge>;
            case 'SHIPPING_JP_VN': return <Badge bg="warning" text="dark" className="px-2 py-1">Vận chuyển Nhật ✈ VN</Badge>;
            case 'WAREHOUSE_VN': return <Badge bg="info" className="px-2 py-1">Đã về kho VN</Badge>;
            case 'SHIPPING_USER': return <Badge bg="primary" className="px-2 py-1">Đang giao cho khách</Badge>;
            default: return <Badge bg="secondary" className="px-2 py-1">{status}</Badge>;
        }
    };

    const handleStatusChange = async (orderId, newStatus) => {
        try {
            await api.put(`/admin/orders/${orderId}/status`, { status: newStatus });
            
            if (newStatus === 'COMPLETED' || newStatus === 'CANCELLED') {
                setAllOrders(prev => prev.filter(order => order.id !== orderId));
            } else {
                setAllOrders(prev => 
                    prev.map(order => order.id === orderId ? { ...order, status: newStatus } : order)
                );
            }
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
            alert("Không thể hiển thị hóa đơn lúc này! Vui lòng thử lại sau.");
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

    if (loading) return <AdminLayout><Container className="text-center py-5"><Spinner animation="border" variant="danger" /></Container></AdminLayout>;

    return (
        <AdminLayout>
            <Container fluid className="py-4">
                <div className="mb-3">
                    <Link to="/admin/dashboard" className="btn btn-outline-secondary">
                        &larr; Quay lại Dashboard
                    </Link>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3 flex-wrap">
                    <div className="d-flex align-items-center mb-2 mb-md-0">
                        <h2 className="mb-0 fw-bold text-danger me-3">⏳ Đơn Hàng Cần Xử Lý</h2>
                        <Badge bg="danger" className="fs-6 px-3 py-2">
                            {filteredOrders.length} Đơn chờ
                        </Badge>
                    </div>

                    {/* THANH TÌM KIẾM */}
                    <Form onSubmit={handleSearch} style={{ maxWidth: '350px', width: '100%' }}>
                        <InputGroup>
                            <Form.Control
                                placeholder="Tìm theo Mã, Tên KH, SĐT..."
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                            />
                            <Button type="submit" variant="danger">
                                <i className="bi bi-search"></i> Tìm
                            </Button>
                        </InputGroup>
                    </Form>
                </div>

                <Table hover responsive className="bg-white shadow-sm align-middle">
                    <thead className="table-dark">
                        <tr>
                            <th className="text-white">Mã ĐH</th>
                            <th className="text-white">Khách hàng</th>
                            <th className="text-white">Ngày đặt</th>
                            <th className="text-end text-white">Tổng tiền</th>
                            <th className="text-center text-white">Trạng thái hiện tại</th>
                            <th className="text-center text-white">Thao tác (Đổi trạng thái)</th>
                            <th className="text-center text-white">Chi tiết</th>
                        </tr>
                    </thead>
                    <tbody>
                        {displayedOrders.length > 0 ? displayedOrders.map(order => (
                            <tr key={order.id}>
                                <td className="fw-bold text-danger">#{order.id}</td>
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
                                        className="mx-auto border-danger"
                                        style={{ width: '180px', cursor: 'pointer' }} 
                                        value={order.status}
                                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                    >
                                        <option value="PENDING">Chờ xử lý</option>
                                        <option value="CONFIRMED">Đã xác nhận</option>
                                        <option value="PURCHASING_JP">Đang mua tại Nhật</option>
                                        <option value="SHIPPING_JP_VN">Vận chuyển Nhật - VN</option>
                                        <option value="WAREHOUSE_VN">Đã về kho VN</option>
                                        <option value="SHIPPING_USER">Đang giao shipper</option>
                                        <option value="COMPLETED" className="text-success fw-bold">Hoàn thành</option>
                                        <option value="CANCELLED" className="text-danger fw-bold">Hủy đơn</option>
                                    </Form.Select>
                                </td>
                                <td className="text-center">
                                    <Link to={`/admin/orders/${order.id}`} className="btn btn-sm btn-outline-danger fw-bold px-3">
                                        Xử lý ngay
                                    </Link>
                                    <button 
                                        onClick={() => handlePreviewInvoice(order.id)}
                                        className="btn btn-sm btn-info fw-bold px-3 text-nowrap ms-2 text-white" 
                                    >
                                        <i className="bi bi-eye-fill me-1"></i> Hóa đơn
                                    </button>
                                </td>
                            </tr>
                        )) : (
                            <tr><td colSpan="7" className="text-center py-5 text-success fw-bold">
                                {keyword ? "Không tìm thấy đơn hàng nào khớp với từ khóa!" : "Tất cả đơn hàng đã được xử lý xong! 🎉"}
                            </td></tr>
                        )}
                    </tbody>
                </Table>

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

export default AdminPendingOrderPage;