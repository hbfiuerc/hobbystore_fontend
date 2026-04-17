import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Spinner, ListGroup, Form } from 'react-bootstrap'; // Thêm Form vào đây
import { Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import api from '../../services/api';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/admin/AdminLayout';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const AdminDashboardPage = () => {
    // 1. Khai báo ngày tháng trước
    const [startDate, setStartDate] = useState('2026-01-01');
    const [endDate, setEndDate] = useState('2026-12-31');
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true); 

    useEffect(() => {
        setLoading(true);
        const start = `${startDate}T00:00:00`;
        const end = `${endDate}T23:59:59`;
        
        api.get(`/admin/stats?startDate=${start}&endDate=${end}`)
            .then(res => {
                setStats(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Lỗi lấy thống kê:", err);
                setLoading(false);
            });
    }, [startDate, endDate]); 

    const chartDataList = stats?.chartData || [];
    const chartData = {
        labels: chartDataList.map(item => item.month || 'N/A'),
        datasets: [
            {
                label: 'Doanh thu (VNĐ)',
                data: chartDataList.map(item => item.revenue || 0),
                backgroundColor: 'rgba(53, 162, 235, 0.7)',
                borderRadius: 4,
            },
        ],
    };

    return (
        <AdminLayout>                
            <Container fluid className="py-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h2 className="mb-0 fw-bold">Bảng Điều Khiển</h2>
                    
                    <div className="d-flex gap-2 bg-white p-2 rounded shadow-sm border align-items-center">
                        <span className="small fw-bold text-muted">Từ:</span>
                        <Form.Control 
                            type="date" 
                            size="sm"
                            value={startDate} 
                            onChange={e => setStartDate(e.target.value)} 
                        />
                        <span className="small fw-bold text-muted">Đến:</span>
                        <Form.Control 
                            type="date" 
                            size="sm"
                            value={endDate} 
                            onChange={e => setEndDate(e.target.value)} 
                        />
                    </div>
                    
                </div>

                {loading ? (
                    <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>
                ) : stats ? (
                    <>
                        <Row className="mb-4 g-3">
                            <Col md={3}>
                                <Card className="text-white bg-primary h-100 shadow-sm border-0">
                                    <Card.Body className="d-flex flex-column justify-content-center">
                                        <Card.Title className="opacity-75 small">Doanh Thu (Khoảng chọn)</Card.Title>
                                        <Card.Text className="fs-4 fw-bold mb-0">
                                            {(stats.totalRevenue || 0).toLocaleString()} đ
                                        </Card.Text>
                                    </Card.Body>
                                </Card>
                            </Col>
                            <Col md={3}>
                                <Card className="text-white bg-success h-100 shadow-sm border-0">
                                    <Card.Body className="d-flex flex-column justify-content-center">
                                        <Card.Title className="opacity-75 small">Đơn hoàn thành</Card.Title>
                                        <Card.Text className="fs-4 fw-bold mb-0">{stats.totalOrders || 0}</Card.Text>
                                    </Card.Body>
                                </Card>
                            </Col>
                            <Col md={3}>
                                <Card className="text-white bg-warning h-100 shadow-sm border-0">
                                    <Card.Body className="d-flex flex-column justify-content-center">
                                        <Card.Title className="opacity-75 text-dark small">Tổng Sản Phẩm</Card.Title>
                                        <Card.Text className="fs-4 fw-bold text-dark mb-0">{stats.totalProducts || 0}</Card.Text>
                                    </Card.Body>
                                </Card>
                            </Col>
                            <Col md={3}>
                                <Card className="text-white bg-info h-100 shadow-sm border-0">
                                    <Card.Body className="d-flex flex-column justify-content-center">
                                        <Card.Title className="opacity-75 text-dark small">Khách Hàng</Card.Title>
                                        <Card.Text className="fs-4 fw-bold text-dark mb-0">{stats.totalUsers || 0}</Card.Text>
                                    </Card.Body>
                                </Card>
                            </Col>
                        </Row>

                        <Row className="g-4">
                            <Col lg={8}>
                                <Card className="shadow-sm border-0 h-100 p-3">
                                    <h5 className="mb-4 fw-bold text-secondary text-uppercase small">Biểu đồ doanh thu năm {startDate.split('-')[0]}</h5>
                                    <div style={{ height: '350px' }}>
                                        <Bar data={chartData} options={{ maintainAspectRatio: false }} />
                                    </div>
                                </Card>
                            </Col>
                            <Col lg={4}>
                                <Card className="shadow-sm border-0 h-100 p-3">
                                    <h5 className="fw-bold text-secondary mb-4 text-uppercase small">Gợi ý quản trị</h5>
                                    <ListGroup variant="flush">
                                        <ListGroup.Item className="px-0 py-3 border-bottom action-item">
                                            <Link to="/admin/orders/pending" className="text-decoration-none text-dark d-flex align-items-center">
                                                <span className="me-3 fs-5"></span>
                                                <span>Kiểm tra đơn hàng <strong>Chờ xử lý</strong></span>
                                                <i className="bi bi-chevron-right ms-auto text-primary"></i>
                                            </Link>
                                        </ListGroup.Item>

                                        <ListGroup.Item className="px-0 py-3 border-bottom action-item">
                                            <Link to="/admin/products" className="text-decoration-none text-dark d-flex align-items-center">
                                                <span className="me-3 fs-5"></span>
                                                <span>Cập nhật <strong>Sản phẩm mới</strong></span>
                                                <i className="bi bi-chevron-right ms-auto text-primary"></i>
                                            </Link>
                                        </ListGroup.Item>

                                        <ListGroup.Item className="px-0 py-3 border-bottom action-item">
                                            <Link to="/admin/users" className="text-decoration-none text-dark d-flex align-items-center">
                                                <span className="me-3 fs-5"></span>
                                                <span>Quản lý <strong>Khách hàng</strong></span>
                                                <i className="bi bi-chevron-right ms-auto text-primary"></i>
                                            </Link>
                                        </ListGroup.Item>

                                        <ListGroup.Item className="px-0 py-3 border-0 action-item">
                                            <Link to="/admin/blogs/create" className="text-decoration-none text-dark d-flex align-items-center">
                                                <span className="me-3 fs-5"></span>
                                                <span>Viết <strong>Bài viết / Tin tức</strong> mới</span>
                                                <i className="bi bi-chevron-right ms-auto text-primary"></i>
                                            </Link>
                                        </ListGroup.Item>
                                    </ListGroup>
                                </Card>
                            </Col>
                        </Row>
                    </>
                ) : (
                    <div className="text-center py-5">Không có dữ liệu thống kê.</div>
                )}
            </Container>
        </AdminLayout>
    );
};

export default AdminDashboardPage;