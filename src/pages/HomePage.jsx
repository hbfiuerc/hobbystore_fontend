import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Form } from 'react-bootstrap';
import api from '../services/api';
import { Link } from 'react-router-dom';

const HomePage = () => {
    const [products, setProducts] = useState([]);
    const [lang, setLang] = useState('vi'); // Mặc định tiếng Việt

    // Gọi API lấy sản phẩm
    useEffect(() => {
        fetchProducts();
    }, [lang]); // Khi đổi ngôn ngữ -> Gọi lại API

    const fetchProducts = async () => {
        try {
            // Gọi API search (nhớ Backend đã viết search nhận tham số lang)
            const response = await api.get(`/products/search?lang=${lang}&size=100`);
            setProducts(response.data.content);
        } catch (error) {
            console.error("Lỗi gọi API:", error);
        }
    };

    return (
        <Container className="py-4">
            {/* Bộ chuyển đổi ngôn ngữ */}
            <div className="d-flex justify-content-end mb-3">
                <Form.Select 
                    style={{ width: '150px' }} 
                    value={lang} 
                    onChange={(e) => setLang(e.target.value)}
                >
                    <option value="vi">🇻🇳 Tiếng Việt</option>
                    <option value="ja">🇯🇵 日本語</option>
                    <option value="en">🇺🇸 English</option>
                </Form.Select>
            </div>

            <h2 className="mb-4 text-center">🔥 Sản phẩm mới nhất</h2>
            
            <Row>
                {products.map((product) => (
                    <Col key={product.id} md={3} sm={6} className="mb-4">
                        <Card className="h-100 shadow-sm">
                            <Card.Img 
                                variant="top" 
                                src={product.thumbnail || "https://placehold.co/300x300?text=No+Image"} 
                                style={{ height: '200px', objectFit: 'cover' }}
                            />
                            <Card.Body className="d-flex flex-column">
                                <Card.Title className="fs-6">{product.name}</Card.Title>
                                <Card.Text className="text-danger fw-bold">
                                    {product.price_vnd.toLocaleString()} đ
                                </Card.Text>
                                <div className="mt-auto">
                                    <Link to={`/product/${product.id}`} className="btn btn-primary w-100 btn-sm">
                                        Xem chi tiết
                                    </Link>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>
        </Container>
    );
};

export default HomePage;