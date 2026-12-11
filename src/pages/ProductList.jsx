import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Badge, Form, Button, Spinner, Pagination } from 'react-bootstrap';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../services/api';

const ProductList = () => {
    const { t, i18n } = useTranslation();
    const [searchParams, setSearchParams] = useSearchParams();
    
    const currentCategories = searchParams.get('category') ? searchParams.get('category').split(',') : [];
    const currentSeries = searchParams.get('series') ? searchParams.get('series').split(',') : [];
    const currentManufacturers = searchParams.get('manufacturer') ? searchParams.get('manufacturer').split(',') : [];
    const currentPriceRange = searchParams.get('priceRange') || '';
    const currentKeyword = searchParams.get('keyword');
    const currentPage = parseInt(searchParams.get('page') || '0', 10); 

    const [products, setProducts] = useState([]);
    const [totalPages, setTotalPages] = useState(0); 
    const [loading, setLoading] = useState(true);
    const [catalog, setCatalog] = useState({ categories: [], manufacturers: [], series: [] });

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

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams();
                
                if (currentCategories.length > 0) params.append('categorySlug', currentCategories.join(','));
                if (currentSeries.length > 0) params.append('seriesSlug', currentSeries.join(','));
                if (currentManufacturers.length > 0) params.append('manufacturerId', currentManufacturers.join(','));
                if (currentKeyword) params.append('keyword', currentKeyword);

                if (currentPriceRange) {
                    const [min, max] = currentPriceRange.split('-');
                    params.append('minPrice', min);
                    params.append('maxPrice', max);
                }

                params.append('lang', i18n.language);
                params.append('page', currentPage); 
                params.append('size', 9); 

                const response = await api.get(`/products?${params.toString()}`);
                setProducts(response.data.content || response.data);
                setTotalPages(response.data.totalPages || 0); 
            } catch (error) {
                console.error("Lỗi tải sản phẩm:", error);
                setProducts([]);
                setTotalPages(0);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [searchParams, i18n.language]);

    const handleToggleFilter = (type, value) => {
        const newParams = new URLSearchParams(searchParams);
        let currentValues = newParams.get(type) ? newParams.get(type).split(',') : [];

        if (currentValues.includes(value)) {
            currentValues = currentValues.filter(item => item !== value);
        } else {
            currentValues.push(value);
        }

        if (currentValues.length > 0) {
            newParams.set(type, currentValues.join(','));
        } else {
            newParams.delete(type);
        }
        
        newParams.set('page', '0'); 
        setSearchParams(newParams);
    };

    const handlePriceChange = (value) => {
        const newParams = new URLSearchParams(searchParams);
        if (value) newParams.set('priceRange', value);
        else newParams.delete('priceRange');
        
        newParams.set('page', '0'); 
        setSearchParams(newParams);
    };

    const handlePageChange = (newPage) => {
        const newParams = new URLSearchParams(searchParams);
        newParams.set('page', newPage);
        setSearchParams(newParams);
        window.scrollTo({ top: 0, behavior: 'smooth' }); 
    };

    const renderPaginationItems = () => {
        let items = [];
        for (let number = 0; number < totalPages; number++) {
            if (number === 0 || number === totalPages - 1 || (number >= currentPage - 1 && number <= currentPage + 1)) {
                items.push(
                    <Pagination.Item key={number} active={number === currentPage} onClick={() => handlePageChange(number)}>
                        {number + 1}
                    </Pagination.Item>
                );
            } else if (number === currentPage - 2 || number === currentPage + 2) {
                items.push(<Pagination.Ellipsis key={`ellipsis-${number}`} disabled />);
            }
        }
        return items;
    };

    return (
        <div className="bg-light pb-5 pt-4 min-vh-100">
            <Container>
                <div className="mb-4">
                    <h3 className="fw-bold text-uppercase">
                        {currentKeyword ? `Tìm kiếm: "${currentKeyword}"` : 'Danh Sách Sản Phẩm'}
                    </h3>
                </div>

                <Row>
                    <Col lg={3} className="mb-4">
                        <Card className="border-0 shadow-sm sticky-top" style={{ top: '100px', zIndex: 10 }}>
                            <Card.Body>
                                <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
                                    <h5 className="fw-bold mb-0"><i className="bi bi-funnel-fill text-primary"></i> BỘ LỌC</h5>
                                    <Button variant="link" className="text-danger text-decoration-none p-0" onClick={() => setSearchParams({})}>
                                        Xóa lọc
                                    </Button>
                                </div>

                                <div className="mb-4">
                                    <h6 className="fw-bold small text-muted text-uppercase">Danh Mục</h6>
                                    {catalog.categories.map(cat => (
                                        <Form.Check 
                                            key={cat.id} type="checkbox" 
                                            label={<span className="text-capitalize">{cat.slug.replace(/-/g, ' ')}</span>}
                                            checked={currentCategories.includes(cat.slug)}
                                            onChange={() => handleToggleFilter('category', cat.slug)}
                                            className="small mb-1"
                                        />
                                    ))}
                                </div>

                                <div className="mb-4">
                                    <h6 className="fw-bold small text-muted text-uppercase">Series</h6>
                                    {catalog.series.map(s => (
                                        <Form.Check 
                                            key={s.id} type="checkbox"
                                            label={<span className="text-capitalize">{s.slug.replace(/-/g, ' ')}</span>}
                                            checked={currentSeries.includes(s.slug)}
                                            onChange={() => handleToggleFilter('series', s.slug)}
                                            className="small mb-1"
                                        />
                                    ))}
                                </div>

                                <div className="mb-4">
                                    <h6 className="fw-bold small text-muted text-uppercase">Hãng Sản Xuất</h6>
                                    {catalog.manufacturers.map(m => (
                                        <Form.Check 
                                            key={m.id} type="checkbox" label={m.name}
                                            checked={currentManufacturers.includes(m.id.toString())}
                                            onChange={() => handleToggleFilter('manufacturer', m.id.toString())}
                                            className="small mb-1"
                                        />
                                    ))}
                                </div>

                                <div>
                                    <h6 className="fw-bold small text-muted text-uppercase">Khoảng Giá</h6>
                                    {[
                                        { label: 'Tất cả', value: '' },
                                        { label: 'Dưới 500k', value: '0-500000' },
                                        { label: '500k - 2tr', value: '500000-2000000' },
                                        { label: 'Trên 2tr', value: '2000000-99999999' }
                                    ].map((p, idx) => (
                                        <Form.Check 
                                            key={idx} type="radio" label={p.label} name="priceRange"
                                            checked={currentPriceRange === p.value}
                                            onChange={() => handlePriceChange(p.value)}
                                            className="small mb-1"
                                        />
                                    ))}
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>

                    <Col lg={9}>
                        {loading ? (
                            <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>
                        ) : (
                            <>
                                <Row className="g-3">
                                    {products?.length > 0 ? products.map((product) => (
                                        <Col key={product.id} xl={4} md={6} sm={6}>
                                            <Card className="h-100 shadow-sm border-0 product-card-hover">
                                                <div className="position-absolute top-0 start-0 p-2 z-1">
                                                    <Badge bg={product.status === 'PRE_ORDER' ? "warning" : "danger"} text={product.status === 'PRE_ORDER' ? "dark" : "white"}>
                                                        {product.status === 'PRE_ORDER' ? 'PRE-ORDER' : 'NEW'}
                                                    </Badge>
                                                </div>
                                                <Link to={`/products/${product.id}`} className="text-decoration-none text-dark d-flex flex-column h-100">
                                                    <div className="bg-white p-3 text-center" style={{ height: '230px' }}>
                                                        <Card.Img 
                                                            variant="top" 
                                                            src={product.thumbnail || "https://placehold.co/300x300?text=No+Image"} 
                                                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                                        />
                                                    </div>
                                                    <Card.Body className="d-flex flex-column border-top">
                                                        <Card.Title className="fs-6 mb-2 fw-bold text-truncate-2" style={{minHeight: '40px'}}>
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
                                    )) : (
                                        <div className="text-center text-muted my-5 py-5 bg-white rounded shadow-sm w-100">
                                            <i className="bi bi-search fs-1 mb-3 d-block"></i>
                                            <h4>Không tìm thấy sản phẩm!</h4>
                                            <Button variant="primary" onClick={() => setSearchParams({})}>Xem tất cả sản phẩm</Button>
                                        </div>
                                    )}
                                </Row>

                                {totalPages > 1 && (
                                    <div className="d-flex justify-content-center mt-5">
                                        <Pagination>
                                            <Pagination.Prev 
                                                onClick={() => handlePageChange(Math.max(currentPage - 1, 0))} 
                                                disabled={currentPage === 0} 
                                            >
                                                &laquo; Trước
                                            </Pagination.Prev>
                                            
                                            {renderPaginationItems()}
                                            
                                            <Pagination.Next 
                                                onClick={() => handlePageChange(Math.min(currentPage + 1, totalPages - 1))} 
                                                disabled={currentPage >= totalPages - 1} 
                                            >
                                                Sau &raquo;
                                            </Pagination.Next>
                                        </Pagination>
                                    </div>
                                )}
                            </>
                        )}
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default ProductList;