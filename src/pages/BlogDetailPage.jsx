import React, { useState, useEffect } from 'react';
import { Container, Spinner, Badge, Button } from 'react-bootstrap';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';

const BlogDetailPage = () => {
    const { id } = useParams(); 
    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBlogDetail = async () => {
            try {
                const response = await api.get(`/blogs/${id}`);
                setBlog(response.data);
            } catch (error) {
                console.error("Lỗi tải bài viết:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchBlogDetail();
    }, [id]);

    if (loading) {
        return (
            <div className="py-5 text-center">
                <Spinner animation="border" variant="primary" />
                <p className="mt-3">Đang tải bài viết...</p>
            </div>
        );
    }

    if (!blog) {
        return (
            <Container className="py-5 text-center" style={{ marginTop: '100px' }}>
                <h3>Không tìm thấy bài viết này!</h3>
                <Link to="/blogs" className="btn btn-primary mt-3">Quay lại danh sách</Link>
            </Container>
        );
    }

    return (
        <Container className="py-5 shadow-sm rounded" 
            style={{ 
                maxWidth: '900px', // Tăng nhẹ lên 900px cho thoáng
                marginTop: '120px', 
                backgroundColor: '#fff', 
                padding: '40px',
                marginBottom: '50px',
                overflow: 'hidden' // Chặn không cho nội dung tràn ra khỏi khung trắng
            }}
        >
            
            {/* Header bài viết */}
            <div className="mb-5 text-center border-bottom pb-4">
                <Badge bg="primary" className="mb-2 px-3 py-2 fs-6">Tin Tức Shuminatsu</Badge>
                <h1 className="fw-bold text-dark display-5">{blog.title}</h1>
                <div className="text-muted mt-3">
                    <i className="bi bi-calendar3 me-2"></i>
                    {blog.createdAt ? new Date(blog.createdAt).toLocaleDateString('vi-VN') : 'Mới cập nhật'}
                    <span className="mx-2">|</span>
                    <i className="bi bi-person-circle me-2"></i>
                    {blog.author || 'Admin Shuminatsu'}
                </div>
            </div>

            {/* NỘI DUNG BÀI VIẾT - ĐÃ THÊM CSS CHỐNG TRÀN CHỮ */}
            <div 
                className="blog-content fs-5 lh-lg text-secondary" 
                style={{ 
                    wordWrap: 'break-word',      // Ép xuống dòng khi từ quá dài
                    overflowWrap: 'break-word',  // Hỗ trợ các trình duyệt hiện đại
                    wordBreak: 'break-word',     // Bẻ đôi từ nếu cần để không tràn khung
                    whiteSpace: 'normal',        // Đảm bảo không bị dính thuộc tính nowrap
                    maxWidth: '100%',            // Không bao giờ rộng quá cha nó
                }}
                dangerouslySetInnerHTML={{ __html: blog.content }} 
            />

            <hr className="my-5" />
            
            <div className="text-center pb-3">
                <Link to="/blogs" className="btn btn-outline-secondary px-4">
                    <i className="bi bi-arrow-left me-2"></i>Xem các bài viết khác
                </Link>
            </div>
            
        </Container>
    );
};

export default BlogDetailPage;