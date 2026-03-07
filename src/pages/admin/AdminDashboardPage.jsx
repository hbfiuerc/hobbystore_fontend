import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Spinner, ListGroup } from 'react-bootstrap';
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
    const [stats, setStats] = useState(null);

    useEffect(() => {
        api.get('/admin/stats')
            .then(res => setStats(res.data))
            .catch(err => console.error("Lỗi lấy thống kê:", err));
    }, []);

    if (!stats) return <AdminLayout><Container className="text-center py-5"><Spinner animation="border" variant="primary" /></Container></AdminLayout>;

    // Cấu hình dữ liệu biểu đồ an toàn
    const chartDataList = stats.chartData || [];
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
                    <h2 className="mb-0 fw-bold">📊 Bảng Điều Khiển</h2>
                    <Link to="/admin/products" className="btn btn-primary fw-bold">📦 Quản lý Sản phẩm</Link>
                </div>

                <Row className="mb-4 g-3">
                    <Col md={3}>
                        <Card className="text-white bg-primary h-100 shadow-sm border-0">
                            <Card.Body className="d-flex flex-column justify-content-center">
                                <Card.Title className="opacity-75">Tổng Doanh Thu</Card.Title>
                                <Card.Text className="fs-3 fw-bold mb-0">
                                    {(stats.totalRevenue || 0).toLocaleString()} đ
                                </Card.Text>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="text-white bg-success h-100 shadow-sm border-0">
                            <Card.Body className="d-flex flex-column justify-content-center">
                                <Card.Title className="opacity-75">Đơn Hàng (Hoàn thành)</Card.Title>
                                <Card.Text className="fs-3 fw-bold mb-0">{stats.totalOrders || 0}</Card.Text>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="text-white bg-warning h-100 shadow-sm border-0">
                            <Card.Body className="d-flex flex-column justify-content-center">
                                <Card.Title className="opacity-75 text-dark">Tổng Sản Phẩm</Card.Title>
                                <Card.Text className="fs-3 fw-bold text-dark mb-0">{stats.totalProducts || 0}</Card.Text>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="text-white bg-info h-100 shadow-sm border-0">
                            <Card.Body className="d-flex flex-column justify-content-center">
                                <Card.Title className="opacity-75 text-dark">Khách Hàng</Card.Title>
                                <Card.Text className="fs-3 fw-bold text-dark mb-0">{stats.totalUsers || 0}</Card.Text>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>

                <Row className="g-4">
                    <Col lg={8}>
                        <Card className="shadow-sm border-0 h-100 p-3">
                            <h5 className="mb-4 fw-bold text-secondary">Biểu đồ doanh thu 6 tháng gần nhất</h5>
                            <div style={{ height: '350px' }}>
                                <Bar data={chartData} options={{ maintainAspectRatio: false }} />
                            </div>
                        </Card>
                    </Col>
                    <Col lg={4}>
                        <Card className="shadow-sm border-0 h-100 p-3">
                            <h5 className="fw-bold text-secondary mb-4">Gợi ý quản trị</h5>
                            <ListGroup variant="flush">
                                <ListGroup.Item className="px-0 py-3 text-muted">💡 Hãy thường xuyên kiểm tra các đơn hàng đang ở trạng thái <strong>Chờ xử lý</strong>.</ListGroup.Item>
                                <ListGroup.Item className="px-0 py-3 text-muted">💡 Bổ sung hình ảnh chất lượng cao để tăng tỷ lệ chốt đơn.</ListGroup.Item>
                                <ListGroup.Item className="px-0 py-3 text-muted">💡 Theo dõi kho hàng, bổ sung các mẫu Gundam đang hot.</ListGroup.Item>
                            </ListGroup>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </AdminLayout>
    );
};

export default AdminDashboardPage;