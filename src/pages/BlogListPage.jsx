import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../services/api';

const BlogListPage = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);

    // Gọi API lấy danh sách bài viết ĐÃ ĐĂNG
    useEffect(() => {
        const fetchPublishedBlogs = async () => {
            try {
                const response = await api.get('/blogs');
                setBlogs(response.data);
            } catch (error) {
                console.error("Lỗi khi tải danh sách blog:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchPublishedBlogs();
    }, []);

    // Hàm tiện ích: Loại bỏ các thẻ HTML để lấy chữ thô làm phần xem trước (Preview)
    const stripHtml = (htmlString) => {
        const tmp = document.createElement("DIV");
        tmp.innerHTML = htmlString;
        const text = tmp.textContent || tmp.innerText || "";
        return text.length > 150 ? text.substring(0, 150) + "..." : text;
    };

    return (
        <Container className="py-5">
            <div className="text-center mb-5">
                <h2 className="fw-bold text-uppercase">Tin Tức & Sự Kiện</h2>
                <p className="text-muted">Cập nhật những thông tin mới nhất về mô hình, pre-order và khuyến mãi từ Shuminatsu</p>
                <hr className="w-25 mx-auto" />
            </div>

            {loading ? (
                <div className="text-center py-5">
                    <Spinner animation="border" variant="primary" />
                    <p className="mt-3 text-muted">Đang tải bài viết...</p>
                </div>
            ) : (
                <Row className="g-4">
                    {blogs.length === 0 ? (
                        <Col className="text-center py-5">
                            <i className="bi bi-journal-x fs-1 text-muted d-block mb-3"></i>
                            <h5 className="text-muted">Hiện tại chưa có bài viết nào được đăng.</h5>
                        </Col>
                    ) : (
                        blogs.map((blog) => (
                            <Col md={4} key={blog.id}>
                                <Card className="h-100 shadow-sm border-0 blog-card">
                                    {/* Nếu có ảnh thumbnail thì hiển thị, không thì dùng ảnh mặc định */}
                                    <Card.Img 
                                        variant="top" 
                                        src={blog.thumbnail || "https://placehold.co/600x400/eeeeee/999999?text=Shuminatsu+Blog"} 
                                        style={{ height: '200px', objectFit: 'cover' }}
                                    />
                                    <Card.Body className="d-flex flex-column">
                                        <Card.Title className="fw-bold text-primary" style={{ fontSize: '1.2rem' }}>
                                            {blog.title}
                                        </Card.Title>
                                        <Card.Text className="text-muted small mb-3">
                                            <i className="bi bi-calendar-event me-2"></i>
                                            {blog.createdAt ? new Date(blog.createdAt).toLocaleDateString('vi-VN') : 'Mới cập nhật'}
                                        </Card.Text>
                                        <Card.Text className="flex-grow-1 text-secondary">
                                            {/* Dùng hàm stripHtml để hiển thị text sạch */}
                                            {stripHtml(blog.content)}
                                        </Card.Text>
                                        <div className="mt-auto pt-3 border-top">
                                            <Link to={`/blogs/${blog.id}`} className="btn btn-outline-primary w-100">
                                                Đọc tiếp <i className="bi bi-arrow-right ms-1"></i>
                                            </Link>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))
                    )}
                </Row>
            )}
        </Container>
    );
};

export default BlogListPage;