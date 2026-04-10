import { useEffect, useState } from 'react';
import { Container, Table, Badge, Spinner } from 'react-bootstrap';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next'; 
const MyOrdersPage = () => {
    const { t } = useTranslation(); 
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/orders/my-orders')
            .then(res => setOrders(res.data.content || res.data || []))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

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
                                    <td style={{ maxWidth: '300px' }}>
                                        <div className="d-flex align-items-center">
                                            <span className="fw-bold text-truncate d-inline-block" style={{ maxWidth: totalItems > 1 ? '70%' : '100%' }} title={firstProduct}>
                                                {firstProduct}
                                            </span>
                                            {totalItems > 1 && (
                                                <span className="text-muted fst-italic ms-1 flex-shrink-0">
                                                    (+{totalItems - 1} {t('orders.others', 'món khác')})
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="fw-bold text-danger">{(order.finalAmount || 0).toLocaleString()} đ</td>
                                    <td className="text-center">{getStatusBadge(order.status)}</td>
                                    <td className="text-center">
                                        <Link to={`/order/${order.id}`} className="btn btn-sm btn-outline-primary fw-bold px-3 text-nowrap">
                                            {t('orders.viewDetail', 'Xem chi tiết')}
                                        </Link>
                                        <button 
                                            onClick={() => handlePreviewInvoice(order.id)}
                                            className="btn btn-sm btn-info fw-bold px-3 text-nowrap ms-2 text-white" 
                                        >
                                            <i className="bi bi-eye-fill me-1"></i> {t('orders.viewInvoice', 'Xem hóa đơn')}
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