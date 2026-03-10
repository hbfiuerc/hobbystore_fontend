import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Badge, Form, Button } from 'react-bootstrap';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../services/api';

const ProductList = () => {
    const { t, i18n } = useTranslation();
    const [searchParams, setSearchParams] = useSearchParams();
    
    // Lấy các tham số từ URL (ví dụ: ?category=gundam & series=one-piece)
    const currentCategory = searchParams.get('category');
    const currentSeries = searchParams.get('series');
    const currentManufacturer = searchParams.get('manufacturer');
    const currentKeyword = searchParams.get('keyword');

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // State chứa dữ liệu cho bộ lọc bên trái
    const [catalog, setCatalog] = useState({
        categories: [],
        manufacturers: [],
        series: []
    });

    // 1. Tải dữ liệu cho Bộ lọc (Chỉ gọi 1 lần khi vào trang)
    useEffect(() => {
        const fetchCatalog = async () => {
            try {
                const response = await api.get('/catalog/menu');
                setCatalog(response.data);
            } catch (error) {
                console.error("Lỗi tải bộ lọc:", error);
            }
        };
        fetchCatalog();
    }, []);

    // 2. Tải danh sách Sản phẩm mỗi khi URL thay đổi (Bộ lọc thay đổi)
    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                // Tự động nối các tham số filter vào API
                const params = new URLSearchParams();
                if (currentCategory) params.append('categorySlug', currentCategory);
                if (currentSeries) params.append('seriesSlug', currentSeries);
                if (currentManufacturer) params.append('manufacturerId', currentManufacturer);
                if (currentKeyword) params.append('keyword', currentKeyword);
                params.append('lang', i18n.language); // Kèm ngôn ngữ hiện tại

                const response = await api.get(`/products?${params.toString()}`);
                setProducts(response.data.content || response.data);
            } catch (error) {
                console.error("Lỗi tải sản phẩm:", error);
                setProducts([]);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [currentCategory, currentSeries, currentManufacturer, currentKeyword, i18n.language]);

    // Hàm xử lý khi người dùng click vào một mục trong bộ lọc
    const handleFilterChange = (type, value) => {
        const newParams = new URLSearchParams(searchParams);
        if (value) {
            newParams.set(type, value);
        } else {
            newParams.delete(type); // Xóa filter nếu chọn "Tất cả"
        }
        setSearchParams(newParams);
    };

    return (
        <div className="bg-light pb-5 pt-4 min-vh-100">
            <Container>
                {/* Tiêu đề trang / Kết quả tìm kiếm */}
                <div className="mb-4">
                    <h3 className="fw-bold text-uppercase">
                        {currentKeyword ? `Kết quả tìm kiếm cho: "${currentKeyword}"` : 'Danh Sách Sản Phẩm'}
                    </h3>
                </div>

                <Row>
                    {/* ================= CỘT TRÁI: BỘ LỌC ================= */}
                    <Col lg={3} className="mb-4">
                        <Card className="border-0 shadow-sm mb-4">
                            <Card.Body>
                                <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
                                    <h5 className="fw-bold mb-0"><i className="bi bi-funnel-fill text-primary"></i> BỘ LỌC</h5>
                                    <Button variant="link" className="text-danger text-decoration-none p-0 shadow-none" onClick={() => setSearchParams({})}>
                                        Xóa lọc
                                    </Button>
                                </div>

                                {/* Lọc theo Danh mục */}
                                <div className="mb-4">
                                    <h6 className="fw-bold">Danh Mục</h6>
                                    <Form.Check 
                                        type="radio" label="Tất cả" name="category" 
                                        checked={!currentCategory} onChange={() => handleFilterChange('category', '')} 
                                    />
                                    {catalog.categories.map(cat => (
                                        <Form.Check 
                                            key={cat.id} type="radio" label={<span className="text-capitalize">{cat.slug.replace(/-/g, ' ')}</span>} name="category" 
                                            checked={currentCategory === cat.slug} onChange={() => handleFilterChange('category', cat.slug)} 
                                        />
                                    ))}
                                </div>

                                {/* Lọc theo Series */}
                                <div className="mb-4">
                                    <h6 className="fw-bold">Series</h6>
                                    <Form.Check 
                                        type="radio" label="Tất cả" name="series" 
                                        checked={!currentSeries} onChange={() => handleFilterChange('series', '')} 
                                    />
                                    {catalog.series.map(s => (
                                        <Form.Check 
                                            key={s.id} type="radio" label={<span className="text-capitalize">{s.slug.replace(/-/g, ' ')}</span>} name="series" 
                                            checked={currentSeries === s.slug} onChange={() => handleFilterChange('series', s.slug)} 
                                        />
                                    ))}
                                </div>

                                {/* Lọc theo Hãng sản xuất */}
                                <div>
                                    <h6 className="fw-bold">Hãng Sản Xuất</h6>
                                    <Form.Check 
                                        type="radio" label="Tất cả" name="manufacturer" 
                                        checked={!currentManufacturer} onChange={() => handleFilterChange('manufacturer', '')} 
                                    />
                                    {catalog.manufacturers.map(m => (
                                        <Form.Check 
                                            key={m.id} type="radio" label={m.name} name="manufacturer" 
                                            checked={currentManufacturer === m.id.toString()} onChange={() => handleFilterChange('manufacturer', m.id.toString())} 
                                        />
                                    ))}
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>

                    {/* ================= CỘT PHẢI: DANH SÁCH SẢN PHẨM ================= */}
                    <Col lg={9}>
                        {loading ? (
                            <div className="text-center py-5">
                                <div className="spinner-border text-primary" role="status">
                                    <span className="visually-hidden">Loading...</span>
                                </div>
                            </div>
                        ) : (
                            <Row className="g-3">
                                {products?.map((product) => (
                                    <Col key={product.id} xl={4} md={6} sm={6}>
                                        <Card className="h-100 shadow-sm border-0 position-relative" style={{ transition: 'transform 0.2s', cursor: 'pointer' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                                            <div className="position-absolute top-0 start-0 p-2 z-1">
                                                {product.status === 'PRE_ORDER' ? (
                                                    <Badge bg="warning" text="dark">PRE-ORDER</Badge>
                                                ) : (
                                                    <Badge bg="danger">NEW</Badge>
                                                )}
                                            </div>
                                            <Link to={`/products/${product.id}`} className="text-decoration-none text-dark d-flex flex-column h-100">
                                                <div className="bg-white p-3 text-center" style={{ height: '250px' }}>
                                                    <Card.Img 
                                                        variant="top" 
                                                        src={product.thumbnail || "https://placehold.co/300x300?text=No+Image"} 
                                                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                                    />
                                                </div>
                                                <Card.Body className="d-flex flex-column border-top bg-white">
                                                    <Card.Title className="fs-6 mb-2 fw-bold text-truncate-2" style={{minHeight: '40px', lineHeight: '1.4'}}>
                                                        {product.name}
                                                    </Card.Title>
                                                    <div className="mt-auto">
                                                        <Card.Text className="text-danger fw-bold fs-5 mb-0">
                                                            {product.price_vnd?.toLocaleString()} đ
                                                        </Card.Text>
                                                    </div>
                                                </Card.Body>
                                            </Link>
                                        </Card>
                                    </Col>
                                ))}

                                {/* Hiển thị khi không có sản phẩm nào thỏa mãn điều kiện lọc */}
                                {products.length === 0 && (
                                    <div className="text-center text-muted my-5 py-5 bg-white rounded shadow-sm w-100">
                                        <i className="bi bi-search fs-1 mb-3 d-block"></i>
                                        <h4>Không tìm thấy sản phẩm nào!</h4>
                                        <p>Vui lòng thử bỏ bớt bộ lọc hoặc dùng từ khóa tìm kiếm khác.</p>
                                        <Button variant="outline-primary" onClick={() => setSearchParams({})}>
                                            Xóa toàn bộ bộ lọc
                                        </Button>
                                    </div>
                                )}
                            </Row>
                        )}
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default ProductList;