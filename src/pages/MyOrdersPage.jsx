import { useEffect, useState } from 'react';
import { Container, Table, Badge, Spinner } from 'react-bootstrap';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next'; // 1. Import hook

const MyOrdersPage = () => {
    const { t } = useTranslation(); // 2. Lấy hàm t()
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/orders/my-orders')
            .then(res => setOrders(res.data.content || res.data || []))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    // 3. Dùng t() để dịch các trạng thái
    const getStatusBadge = (status) => {
        switch(status) {
            case 'PENDING': return <Badge bg="warning" text="dark" className="px-2 py-1">{t('orders.statusPending')}</Badge>;
            case 'PROCESSING': return <Badge bg="info" className="px-2 py-1">{t('orders.statusProcessing')}</Badge>;
            case 'SHIPPED': return <Badge bg="primary" className="px-2 py-1">{t('orders.statusShipped')}</Badge>;
            case 'COMPLETED': return <Badge bg="success" className="px-2 py-1">{t('orders.statusCompleted')}</Badge>;
            case 'CANCELLED': return <Badge bg="danger" className="px-2 py-1">{t('orders.statusCancelled')}</Badge>;
            default: return <Badge bg="secondary" className="px-2 py-1">{status}</Badge>;
        }
    };

    if (loading) return <Container className="text-center py-5"><Spinner animation="border" variant="primary" /></Container>;

    // Hàm gọi API và ép trình duyệt tải file PDF về máy
    const handleDownloadInvoice = async (orderId) => {
        try {
            // 1. Gọi API với responseType là 'blob' (Bắt buộc để đọc file)
            const response = await api.get(`/orders/${orderId}/export-invoice`, {
                responseType: 'blob' 
            });

            // 2. Tạo một URL ảo (Object URL) từ dữ liệu nhị phân trả về
            const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
            
            // 3. Tạo một thẻ <a> ẩn, gán link và tự động click để tải
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `JP_Hobby_Invoice_${orderId}.pdf`); // Tên file
            document.body.appendChild(link);
            link.click();
            
            // 4. Dọn dẹp bộ nhớ sau khi tải xong
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);
            
        } catch (error) {
            console.error("Lỗi tải hóa đơn:", error);
            alert("Có lỗi xảy ra khi xuất hóa đơn! Vui lòng thử lại.");
        }
    };

    return (
        <Container className="py-5">
            <h2 className="mb-4 fw-bold">📦 {t('orders.title', 'Lịch sử đơn hàng')}</h2>
            
            {orders.length === 0 ? (
                <div className="text-center py-5 bg-white shadow-sm rounded">
                    <i className="bi bi-box-seam fs-1 text-muted mb-3 d-block"></i>
                    <h4>{t('orders.empty', 'Bạn chưa có đơn hàng nào.')}</h4>
                    <Link to="/" className="btn btn-primary mt-3 px-4 rounded-pill">{t('orders.shopMore', 'Tiếp tục mua sắm')}</Link>
                </div>
            ) : (
                <Table hover responsive className="shadow-sm bg-white align-middle">
                    <thead className="bg-light text-nowrap">
                        <tr>
                            <th>{t('orders.orderId', 'Mã Đơn')}</th>
                            <th>{t('orders.date', 'Ngày đặt')}</th>
                            <th>{t('orders.product', 'Sản phẩm')}</th>
                            <th>{t('orders.total', 'Tổng tiền')}</th>
                            <th className="text-center">{t('orders.status', 'Trạng thái')}</th>
                            <th className="text-center">{t('orders.action', 'Hành động')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => {
                            const firstProduct = order.firstProductName || order.items?.[0]?.productName || "Đơn hàng";
                            const totalItems = order.totalItems || order.items?.length || 1;

                            return (
                                <tr key={order.id}>
                                    <td className="fw-bold text-primary">#{order.id}</td>
                                    <td>{order.createdAt ? new Date(order.createdAt).toLocaleDateString('vi-VN') : 'N/A'}</td>
                                    <td>
                                        <span className="fw-bold">{firstProduct}</span>
                                        {totalItems > 1 && <span className="text-muted fst-italic"> (+{totalItems - 1} {t('orders.others', 'món khác')})</span>}
                                    </td>
                                    <td className="fw-bold text-danger">{(order.finalAmount || 0).toLocaleString()} đ</td>
                                    <td className="text-center">{getStatusBadge(order.status)}</td>
                                    <td className="text-center">
                                        <Link to={`/order/${order.id}`} className="btn btn-sm btn-outline-primary fw-bold px-3 text-nowrap">
                                            {t('orders.viewDetail', 'Xem chi tiết')}
                                        </Link>
                                        <button 
                                            onClick={() => handleDownloadInvoice(order.id)} 
                                            className="btn btn-sm btn-danger fw-bold px-3 text-nowrap ms-2"
                                        >
                                            <i className="bi bi-file-earmark-pdf-fill me-1"></i> Xuất PDF
                                        </button>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </Table>
            )}
        </Container>
    );
};

export default MyOrdersPage;