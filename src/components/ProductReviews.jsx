import { useState, useEffect, useContext } from 'react';
import { Card, Button, Form, Spinner, Row, Col } from 'react-bootstrap';
import { toast } from 'react-toastify';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const ProductReviews = ({ productId }) => {
    const { user } = useContext(AuthContext);
    const [reviews, setReviews] = useState([]);
    const [canReview, setCanReview] = useState(false);
    const [loading, setLoading] = useState(true);
    
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (productId) {
            fetchReviews();
            if (user) checkCanReview();
        }
    }, [productId, user]);

    const fetchReviews = async () => {
        try {
            const res = await api.get(`/reviews/product/${productId}`);
            setReviews(res.data);
        } catch (error) {
            console.error("Lỗi tải đánh giá", error);
        } finally {
            setLoading(false);
        }
    };

    const checkCanReview = async () => {
        try {
            const res = await api.get(`/reviews/can-review/${productId}`);
            setCanReview(res.data);
        } catch (error) {
            console.error("Lỗi kiểm tra quyền đánh giá", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!comment.trim()) {
            toast.warning("Vui lòng nhập nội dung đánh giá!");
            return;
        }

        setSubmitting(true);
        try {
            await api.post('/reviews', { productId, rating, comment });
            toast.success("Cảm ơn bạn đã đánh giá sản phẩm!");
            setComment('');
            setRating(5);
            setCanReview(false); 
            fetchReviews(); 
        } catch (error) {
            toast.error(error.response?.data || "Lỗi khi gửi đánh giá.");
        } finally {
            setSubmitting(false);
        }
    };

    // vẽ Ngôi sao
    const renderStars = (num) => {
        return [...Array(5)].map((_, index) => (
            <i key={index} className={`bi bi-star-fill ${index < num ? 'text-warning' : 'text-secondary opacity-25'} me-1`}></i>
        ));
    };

    if (loading) return <div className="text-center py-4"><Spinner animation="border" /></div>;

    // Tính điểm trung bình
    const avgRating = reviews.length > 0 
        ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length).toFixed(1) 
        : 0;

    return (
        <div className="mt-5">
            <h4 className="fw-bold mb-4 border-bottom pb-2">Khách hàng đánh giá</h4>
            
            <Row className="mb-4">
                <Col md={4} className="text-center border-end">
                    <div className="display-4 fw-bold text-danger">{avgRating}</div>
                    <div className="fs-5 mb-2">{renderStars(Math.round(avgRating))}</div>
                    <div className="text-muted">{reviews.length} đánh giá</div>
                </Col>
                <Col md={8}>
                    {canReview ? (
                        <Card className="bg-light border-0 shadow-sm">
                            <Card.Body>
                                <h6 className="fw-bold mb-3">Gửi đánh giá của bạn</h6>
                                <Form onSubmit={handleSubmit}>
                                    <div className="mb-3 d-flex align-items-center">
                                        <span className="me-3">Chất lượng sản phẩm:</span>
                                        {[1, 2, 3, 4, 5].map((num) => (
                                            <i 
                                                key={num} 
                                                className={`bi bi-star-fill fs-4 cursor-pointer ${num <= rating ? 'text-warning' : 'text-secondary opacity-25'} me-2`}
                                                style={{ cursor: 'pointer' }}
                                                onClick={() => setRating(num)}
                                            ></i>
                                        ))}
                                    </div>
                                    <Form.Group className="mb-3">
                                        <Form.Control 
                                            as="textarea" 
                                            rows={3} 
                                            placeholder="Hãy chia sẻ cảm nhận của bạn về sản phẩm này nhé..."
                                            value={comment}
                                            onChange={(e) => setComment(e.target.value)}
                                        />
                                    </Form.Group>
                                    <Button variant="danger" type="submit" disabled={submitting}>
                                        {submitting ? 'Đang gửi...' : 'Gửi đánh giá'}
                                    </Button>
                                </Form>
                            </Card.Body>
                        </Card>
                    ) : (
                        <div className="h-100 d-flex align-items-center justify-content-center text-muted fst-italic">
                            (Chỉ những khách hàng đã mua sản phẩm này mới có thể viết đánh giá)
                        </div>
                    )}
                </Col>
            </Row>

            {/* DANH SÁCH ĐÁNH GIÁ */}
            <div className="review-list">
                {reviews.length === 0 ? (
                    <div className="text-center py-4 bg-light rounded">Chưa có đánh giá nào. Hãy là người đầu tiên!</div>
                ) : (
                    reviews.map(review => (
                        <div key={review.id} className="border-bottom py-3">
                            <div className="d-flex align-items-center mb-2">
                                <div className="fw-bold me-3">{review.fullName || review.username}</div>
                                <div>{renderStars(review.rating)}</div>
                            </div>
                            <div className="text-muted small mb-2">
                                {new Date(review.createdAt).toLocaleDateString('vi-VN')} 
                                <span className="ms-2 badge bg-success bg-opacity-10 text-success border border-success">
                                    <i className="bi bi-check-circle-fill me-1"></i> Đã mua hàng
                                </span>
                            </div>
                            <p className="mb-0">{review.comment}</p>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default ProductReviews;