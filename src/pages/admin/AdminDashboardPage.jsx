import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Spinner } from 'react-bootstrap';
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


// Đăng ký các thành phần biểu đồ
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const AdminDashboardPage = () => {
    const [stats, setStats] = useState(null);

    useEffect(() => {
        // Gọi API lấy số liệu
        api.get('/admin/stats')
            .then(res => setStats(res.data))
            .catch(err => console.error(err));
    }, []);

    if (!stats) return <Container className="text-center py-5"><Spinner animation="border" /></Container>;

    // Cấu hình dữ liệu cho biểu đồ
    const chartData = {
        labels: stats.chartData.map(item => item.month), // Nhãn tháng
        datasets: [
            {
                label: 'Doanh thu (VNĐ)',
                data: stats.chartData.map(item => item.revenue), // Dữ liệu tiền
                backgroundColor: 'rgba(53, 162, 235, 0.5)',
            },
        ],
    };

    return (
        <AdminLayout>                
            <Container fluid className="py-4 bg-light" style={{ minHeight: '100vh' }}>
                <h2 className="mb-4">📊 Bảng Điều Khiển Quản Trị</h2>
                <Link to="/admin/products" className="btn btn-primary mb-3">📦 Quản lý Sản phẩm</Link>
                {/* 4 THẺ THỐNG KÊ */}
                <Row className="mb-4">
                    <Col md={3}>
                        <Card className="text-white bg-primary mb-3 shadow-sm">
                            <Card.Body>
                                <Card.Title>Doanh Thu</Card.Title>
                                <Card.Text className="fs-3 fw-bold">
                                    {stats.totalRevenue?.toLocaleString()} đ
                                </Card.Text>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="text-white bg-success mb-3 shadow-sm">
                            <Card.Body>
                                <Card.Title>Đơn Hàng</Card.Title>
                                <Card.Text className="fs-3 fw-bold">{stats.totalOrders}</Card.Text>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="text-white bg-warning mb-3 shadow-sm">
                            <Card.Body>
                                <Card.Title>Sản Phẩm</Card.Title>
                                <Card.Text className="fs-3 fw-bold">{stats.totalProducts}</Card.Text>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="text-white bg-info mb-3 shadow-sm">
                            <Card.Body>
                                <Card.Title>Khách Hàng</Card.Title>
                                <Card.Text className="fs-3 fw-bold">{stats.totalUsers}</Card.Text>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>

                {/* BIỂU ĐỒ */}
                <Row>
                    <Col md={8}>
                        <Card className="shadow-sm p-3">
                            <h5 className="mb-3">Biểu đồ tăng trưởng doanh thu</h5>
                            <Bar data={chartData} />
                        </Card>
                    </Col>
                    <Col md={4}>
                        <Card className="shadow-sm p-3">
                            <h5>Hoạt động gần đây</h5>
                            <ul className="list-group list-group-flush">
                                <li className="list-group-item">User A vừa đặt đơn hàng mới</li>
                                <li className="list-group-item">Sản phẩm Gundam sắp hết hàng</li>
                                <li className="list-group-item">User B vừa đăng ký tài khoản</li>
                            </ul>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </AdminLayout>
    );

    return (
        // 2. BỌC LAYOUT Ở NGOÀI CÙNG
        <AdminLayout> 
            <Container fluid>
                <h2 className="mb-4">📊 Bảng điều khiển Quản trị</h2>

                {/* Ví dụ nút chuyển sang Quản lý sản phẩm */}
                <Link to="/admin/products" className="btn btn-primary mb-3">📦 Quản lý Sản phẩm</Link>

                {/* ... (Giữ nguyên toàn bộ code hiển thị Thẻ bài và Biểu đồ bên trong) ... */}
                
            </Container>
        </AdminLayout>
    );
};

export default AdminDashboardPage;