import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Container, Row, Col, Card, Spinner, Alert, Badge, Form, Button } from 'react-bootstrap';
import api from '../services/api';

const SearchPage = () => {
    const [searchParams] = useSearchParams();
    const keyword = searchParams.get('keyword') || '';
    
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedSeries, setSelectedSeries] = useState([]);
    const [selectedManufacturers, setSelectedManufacturers] = useState([]);
    const [priceRange, setPriceRange] = useState(''); // Lưu dạng "min-max"

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleToggleFilter = (id, state, setState) => {
        setState(prev => 
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const handleReset = () => {
        setSelectedCategories([]);
        setSelectedSeries([]);
        setSelectedManufacturers([]);
        setPriceRange('');
    };

    useEffect(() => {
        const fetchSearchResults = async () => {
            setLoading(true);
            setError(null);
            
            const [minPrice, maxPrice] = priceRange ? priceRange.split('-') : [null, null];

            try {
                const res = await api.get('/products/search', {
                    params: { 
                        keyword: keyword,
                        lang: 'vi',
                        categories: selectedCategories.join(','),
                        series: selectedSeries.join(','),
                        manufacturers: selectedManufacturers.join(','),
                        minPrice: minPrice,
                        maxPrice: maxPrice
                    }
                });
                setProducts(res.data.content || res.data || []);
            } catch (err) {
                console.error("Lỗi khi tìm kiếm:", err);
                setError("Có lỗi xảy ra khi tải kết quả tìm kiếm.");
            } finally {
                setLoading(false);
            }
        };

        fetchSearchResults();
    }, [keyword, selectedCategories, selectedSeries, selectedManufacturers, priceRange]);

    const formatMoney = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
    };

    return (
        <Container className="py-5">
            <Row>
                <Col lg={3} className="mb-4">
                    <div className="p-3 bg-white shadow-sm rounded border">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h5 className="fw-bold mb-0">🔍 BỘ LỌC</h5>
                            <Button variant="link" className="p-0 text-danger text-decoration-none small" onClick={handleReset}>Xóa lọc</Button>
                        </div>

                        <div className="mb-4">
                            <h6 className="fw-bold small text-muted text-uppercase">Danh Mục</h6>
                            {['Figure', 'Nendoroid', 'Scale', 'Model Kit'].map((item, idx) => (
                                <Form.Check 
                                    key={idx} type="checkbox" label={item} id={`cat-${idx}`}
                                    checked={selectedCategories.includes(idx + 1)}
                                    onChange={() => handleToggleFilter(idx + 1, selectedCategories, setSelectedCategories)}
                                    className="small mb-1"
                                />
                            ))}
                        </div>

                        <div className="mb-4">
                            <h6 className="fw-bold small text-muted text-uppercase">Series</h6>
                            {['One Piece', 'Naruto', 'Spy X Family', 'Gundam'].map((item, idx) => (
                                <Form.Check 
                                    key={idx} type="checkbox" label={item} id={`ser-${idx}`}
                                    checked={selectedSeries.includes(idx + 1)}
                                    onChange={() => handleToggleFilter(idx + 1, selectedSeries, setSelectedSeries)}
                                    className="small mb-1"
                                />
                            ))}
                        </div>

                        <div className="mb-2">
                            <h6 className="fw-bold small text-muted text-uppercase">Khoảng Giá</h6>
                            {[
                                { label: 'Tất cả', value: '' },
                                { label: 'Dưới 500k', value: '0-500000' },
                                { label: '500k - 2tr', value: '500000-2000000' },
                                { label: 'Trên 2tr', value: '2000000-99999999' }
                            ].map((p, idx) => (
                                <Form.Check 
                                    key={idx} type="radio" label={p.label} name="priceGroup" id={`price-${idx}`}
                                    checked={priceRange === p.value}
                                    onChange={() => setPriceRange(p.value)}
                                    className="small mb-1"
                                />
                            ))}
                        </div>
                    </div>
                </Col>

                <Col lg={9}>
                    <h3 className="mb-4 fw-bold">
                        {keyword ? `Kết quả cho: "${keyword}"` : "Tất cả sản phẩm"}
                    </h3>

                    {loading && (
                        <div className="text-center py-5">
                            <Spinner animation="border" variant="primary" />
                            <p className="mt-2 text-muted">Đang tìm kiếm sản phẩm...</p>
                        </div>
                    )}

                    {error && <Alert variant="danger">{error}</Alert>}

                    {!loading && !error && products.length === 0 && (
                        <div className="text-center py-5 bg-white shadow-sm rounded border">
                            <i className="bi bi-search fs-1 text-muted mb-3 d-block"></i>
                            <h5>Không tìm thấy sản phẩm nào!</h5>
                            <Button variant="primary" onClick={handleReset}>Xóa toàn bộ bộ lọc</Button>
                        </div>
                    )}

                    {!loading && !error && products.length > 0 && (
                        <Row className="g-4">
                            {products.map((product) => (
                                <Col key={product.id} xs={6} md={6} lg={4}>
                                    <Card className="h-100 shadow-sm border-0 product-card">
                                        <div style={{ position: 'relative', paddingBottom: '100%', backgroundColor: '#f8f9fa' }}>
                                            <Link to={`/products/${product.id}`}>
                                                <Card.Img 
                                                    variant="top" 
                                                    src={product.thumbnail || "https://via.placeholder.com/300?text=No+Image"} 
                                                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'contain', padding: '10px' }}
                                                />
                                            </Link>
                                            {product.stock_quantity <= 0 && (
                                                <Badge bg="dark" className="position-absolute top-0 end-0 m-2 opacity-75">Hết hàng</Badge>
                                            )}
                                        </div>
                                        <Card.Body className="d-flex flex-column">
                                            <Link to={`/products/${product.id}`} className="text-decoration-none text-dark">
                                                <Card.Title className="fs-6 fw-bold mb-2 text-truncate-2" style={{ minHeight: '40px' }}>
                                                    {product.name}
                                                </Card.Title>
                                            </Link>
                                            <div className="mt-auto">
                                                <div className="text-danger fw-bold fs-5 mb-2">{formatMoney(product.price_vnd)}</div>
                                                <Link to={`/products/${product.id}`} className="btn btn-sm btn-outline-primary w-100 fw-bold">Xem chi tiết</Link>
                                            </div>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            ))}
                        </Row>
                    )}
                </Col>
            </Row>
        </Container>
    );
};

export default SearchPage;