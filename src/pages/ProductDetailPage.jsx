import { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Button, Form, Badge, Spinner, Image, InputGroup } from 'react-bootstrap';
import api from '../services/api';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../context/AuthContext';
import ProductReviews from '../components/ProductReviews';

const ProductDetailPage = () => {
    
    const { t, i18n } = useTranslation(); 
    const { id } = useParams(); 
    const navigate = useNavigate();
    
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [mainImage, setMainImage] = useState('');

    const { user } = useContext(AuthContext);
    const [isWishlisted, setIsWishlisted] = useState(false);
    
    useEffect(() => {
        if (user && product) {
            api.get(`/wishlists/check?productId=${product.id}`)
            .then(res => setIsWishlisted(res.data))
            .catch(err => console.error(err));
        }
    }, [user, product]);
    
    const currentLang = i18n.language || 'vi'; 

    
    const [isExpanded, setIsExpanded] = useState(false);

    useEffect(() => {
        const fetchProductDetail = async () => {
            try {
                setLoading(true);
                
                const response = await api.get(`/products/${id}?lang=${currentLang}`);
                const data = response.data;
                setProduct(data);
                
                if (data.images && data.images.length > 0) {
                    setMainImage(data.images[0]);
                } else {
                    setMainImage(data.thumbnail || "https://placehold.co/400x400?text=No+Image");
                }
            } catch (error) {
                console.error("Lỗi:", error);
                alert(t('product.notFound', "Không tìm thấy sản phẩm!")); 
                navigate('/');
            } finally {
                setLoading(false);
            }
        };

        fetchProductDetail();
    }, [id, currentLang, navigate, t]); 

    const handleToggleWishlist = async () => {
        if (!user) {
            toast.info("Vui lòng đăng nhập để thêm vào danh sách yêu thích!");
            navigate('/login');
            return;
        }
        try {
            await api.post(`/wishlists/toggle?productId=${product.id}`);
            setIsWishlisted(!isWishlisted);
            toast.success(!isWishlisted ? "Đã thêm vào danh sách yêu thích ❤️" : "Đã bỏ yêu thích 💔");
        } catch (err) {
            toast.error("Lỗi hệ thống!");
        }
    };

    const handleAddToCart = () => {
        const cartItem = {
            productId: product.id,
            name: product.name || t('product.unknownName', "Sản phẩm"), 
            price: product.price_vnd || 0,
            thumbnail: product.thumbnail || "https://placehold.co/100x100?text=No+Image",
            quantity: parseInt(quantity),
            sku: product.sku
        };

        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        const existingItem = cart.find(item => item.productId === product.id);
        if (existingItem) {
            existingItem.quantity += parseInt(quantity);
        } else {
            cart.push(cartItem);
        }

        localStorage.setItem('cart', JSON.stringify(cart));
        window.dispatchEvent(new Event('storage'));
        
        toast.success(
            <div>
                {t('product.addedToCart', 'Đã thêm sản phẩm vào giỏ hàng!')} <br />
                <span 
                    onClick={() => navigate('/cart')} 
                    style={{ textDecoration: 'underline', cursor: 'pointer', fontWeight: 'bold' }}
                >
                    &rarr; {t('product.viewCart', 'Xem giỏ hàng ngay')}
                </span>
            </div>,
            { autoClose: 3000 }
        );
    };

    const handleBuyNow = () => {
        const buyNowItem = {
            productId: product.id,
            name: product.name || t('product.unknownName', "Sản phẩm"),
            price: product.price_vnd || 0,
            thumbnail: mainImage || product.thumbnail || "https://placehold.co/100x100?text=No+Image",
            quantity: parseInt(quantity),
            sku: product.sku
        };

        navigate('/checkout', { state: { isBuyNow: true, items: [buyNowItem] } });
    };

    if (loading) return <Container className="text-center py-5"><Spinner animation="border" variant="primary" /></Container>;
    if (!product) return null;
    console.log("DỮ LIỆU SẢN PHẨM TỪ BACKEND TRẢ VỀ:", product);

    return (
        <Container className="py-5 bg-white mt-4 rounded shadow-sm">
            <Row className="g-5">
                {/* HÌNH ẢNH & MÔ TẢ  */}
                <Col md={6}>
                    
                    <div className="border rounded p-3 mb-3 d-flex justify-content-center bg-light shadow-sm" style={{ height: '450px' }}>
                        <Image src={mainImage} fluid style={{ maxHeight: '100%', objectFit: 'contain' }} />
                    </div>
                    
                    <div className="d-flex gap-2 overflow-auto pb-2">
                        {product.images && product.images.length > 0 ? (
                            product.images.map((imgUrl, index) => (
                                <Image 
                                    key={index}
                                    src={imgUrl} 
                                    thumbnail 
                                    style={{ 
                                        width: '80px', height: '80px', cursor: 'pointer', objectFit: 'cover', flexShrink: 0,
                                        borderColor: mainImage === imgUrl ? '#0d6efd' : '#dee2e6',
                                        borderWidth: mainImage === imgUrl ? '2px' : '1px'
                                    }}
                                    onClick={() => setMainImage(imgUrl)}
                                />
                            ))
                        ) : (
                            <Image 
                                src={product.thumbnail || "https://placehold.co/400x400?text=No+Image"} 
                                thumbnail 
                                style={{ width: '80px', height: '80px', cursor: 'pointer', objectFit: 'cover', borderColor: '#0d6efd', borderWidth: '2px' }}
                            />
                        )}
                    </div>

                    {/* MÔ TẢ SẢN PHẨM  */}
                    <div className="mt-5 border-top pt-4">
                        <h5 className="fw-bold mb-3 text-uppercase">🔧 {t('product.infoTitle', 'Thông tin sản phẩm')}</h5>
                        
                        <div 
                            className="text-muted" 
                            style={{ 
                                lineHeight: '1.8', 
                                whiteSpace: 'pre-wrap',
                                maxHeight: isExpanded ? 'none' : '250px', 
                                overflow: 'hidden',
                                position: 'relative'
                            }}
                        >
                            {product.description || t('product.noDesc', "Chưa có thông tin mô tả chi tiết cho sản phẩm này.")}
                            
                            {!isExpanded && (product.description && product.description.length > 200) && (
                                <div style={{
                                    position: 'absolute', bottom: 0, left: 0, right: 0, height: '80px',
                                    backgroundImage: 'linear-gradient(to bottom, transparent, white)'
                                }}></div>
                            )}
                        </div>
                        
                        {product.description && product.description.length > 200 && (
                            <div className="text-center mt-2">
                                <Button 
                                    variant="outline-primary" 
                                    size="sm" 
                                    className="px-4 rounded-pill fw-bold"
                                    onClick={() => setIsExpanded(!isExpanded)}
                                >
                                    {isExpanded ? t('product.collapse', 'Thu gọn ∧') : t('product.readMore', 'Xem thêm ∨')}
                                </Button>
                            </div>
                        )}
                    </div>
                    <ProductReviews productId={product.id} />
                </Col>


                {/* MUA HÀNG & THÔNG TIN CƠ BẢN */}
                <Col md={6}>
                    <div className="mb-2">
                        {product.status === 'IN_STOCK' || product.status === 'AVAILABLE' ? (
                            <Badge bg="success" className="fs-6 px-3 py-2">{t('product.statusInStock', 'Có sẵn hàng')}</Badge>
                        ) : product.status === 'OUT_OF_STOCK' ? (
                            <Badge bg="secondary" className="fs-6 px-3 py-2">{t('product.statusOutOfStock', 'Hết hàng')}</Badge>
                        ) : (
                            <Badge bg="warning" text="dark" className="fs-6 px-3 py-2">{t('product.statusPreOrder', 'Pre-order (Đặt trước)')}</Badge>
                        )}
                    </div>

                    <h2 className="fw-bold mb-3">{product.name || t('product.unknownName', "Chưa có tên")}</h2>
                    
                    <div className="text-muted mb-4 d-flex gap-4 border-bottom pb-3">
                        <span>{t('product.sku', 'Mã SP:')} <strong className="text-dark">{product.sku || "N/A"}</strong></span>
                        <span>{t('product.sold', 'Đã bán:')} <strong className="text-dark">0</strong></span>
                    </div>
                    
                    {/* GIÁ */}
                    <div className="bg-light p-3 rounded mb-4 border d-flex align-items-center gap-3">
                        <h2 className="text-danger fw-bold mb-0">
                            {(product.price_vnd || 0).toLocaleString()} đ
                        </h2>
                        {product.price_jpy && (
                            <span className="text-muted fs-6 text-decoration-line-through">
                                (≈ {(product.price_jpy * 200).toLocaleString()} đ)
                            </span>
                        )}
                    </div>

                    <div className="mb-4">
                        <Row className="mb-2">
                            <Col xs={4} className="text-muted">{t('product.manufacturer', 'Nhà sản xuất:')}</Col>
                            <Col xs={8} className="fw-bold text-primary">
                                {product.manufacturer?.name || t('product.updating', "Đang cập nhật")}
                            </Col>
                        </Row>
                        {(product.release_date || product.releaseDate) && (
                            <Row className="mb-2">
                                <Col xs={4} className="text-muted">{t('product.releaseDate', 'Ngày phát hành:')}</Col>
                                <Col xs={8} className="fw-bold text-success">
                                    <i className="bi bi-calendar-check me-1"></i>
                                    {new Date(product.release_date || product.releaseDate).toLocaleDateString('vi-VN')}
                                </Col>
                            </Row>
                        )}
                        <Row className="mb-2">
                            <Col xs={4} className="text-muted">{t('product.series', 'Series (Tác phẩm):')}</Col>
                            <Col xs={8} className="fw-bold">
                                {product.series?.slug || t('product.updating', "Đang cập nhật")}
                            </Col>
                        </Row>
                        <Row className="mb-2">
                            <Col xs={4} className="text-muted">{t('product.category', 'Danh mục:')}</Col>
                            <Col xs={8} className="fw-bold">
                                {product.category?.slug || t('product.updating', "Đang cập nhật")}
                            </Col>
                        </Row>
                    </div>

                    {/* LỰA CHỌN MUA HÀNG / LIÊN HỆ  */}
                    {product.status === 'PRE_ORDER' ? (
                        
                        <div className="mt-4 pt-3 border-top">
                            <div className="d-flex gap-3">
                                <a 
                                    href="https://www.facebook.com/share/1RrLEGVjKs/" 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="btn btn-primary btn-lg flex-grow-1 fw-bold text-white d-flex align-items-center justify-content-center shadow-sm"
                                    style={{ backgroundColor: '#1877F2', borderColor: '#1877F2' }} 
                                >
                                    <i className="bi bi-facebook me-2 fs-5"></i> 
                                    {t('product.contactPreOrder', 'LIÊN HỆ ĐẶT TRƯỚC')}
                                </a>
                                
                                {/* NÚT YÊU THÍCH CHO HÀNG PRE-ORDER */}
                                <Button 
                                    variant={isWishlisted ? "danger" : "outline-danger"} 
                                    size="lg" 
                                    className="px-3 shadow-sm"
                                    onClick={handleToggleWishlist}
                                    title="Thêm vào yêu thích"
                                >
                                    <i className={`bi ${isWishlisted ? 'bi-heart-fill' : 'bi-heart'} fs-5`}></i>
                                </Button>
                            </div>
                            <small className="text-muted d-block mt-2 text-center">
                                * {t('product.preOrderNote', 'Sản phẩm này là hàng đặt trước. Vui lòng nhắn tin để biết chi tiết giá cọc và ngày phát hành.')}
                            </small>
                        </div>
                    ) : (
                        // HÀNG CÓ SẴN HOẶC HẾT HÀNG 
                        <div className="mt-4 pt-3 border-top">
                            {/* CHỌN SỐ LƯỢNG */}
                            <div className="d-flex align-items-center mb-4">
                                <span className="me-4 text-muted fw-bold">{t('product.quantity', 'Số lượng:')}</span>
                                <div className="d-flex align-items-center border rounded bg-white">
                                    <Button 
                                        variant="light" 
                                        className="border-0 px-3 fw-bold text-secondary" 
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        disabled={product.status === 'OUT_OF_STOCK' || (product.stock_quantity || 0) <= 0}
                                    > - </Button>
                                    
                                    <Form.Control 
                                        type="number" 
                                        min="1" 
                                        max={product.stock_quantity || 1}
                                        value={quantity} 
                                        onChange={(e) => {
                                            const val = parseInt(e.target.value);
                                            if (!isNaN(val)) {
                                                setQuantity(Math.min(Math.max(1, val), product.stock_quantity || 1));
                                            } else {
                                                setQuantity(1);
                                            }
                                        }}
                                        className="border-0 text-center shadow-none fw-bold"
                                        style={{ width: '60px' }}
                                        disabled={product.status === 'OUT_OF_STOCK' || (product.stock_quantity || 0) <= 0}
                                    />
                                    
                                    <Button 
                                        variant="light" 
                                        className="border-0 px-3 fw-bold text-secondary" 
                                        onClick={() => setQuantity(Math.min(product.stock_quantity || 1, quantity + 1))}
                                        disabled={product.status === 'OUT_OF_STOCK' || (product.stock_quantity || 0) <= 0}
                                    > + </Button>
                                </div>
                                <span className="ms-4 text-muted small">
                                    {product.stock_quantity || 0} {t('product.itemsAvailable', 'sản phẩm có sẵn')}
                                </span>
                            </div>

                            {/* CỤM NÚT MUA HÀNG */}
                            <div className="d-flex gap-3">
                                <Button 
                                    variant="outline-primary" 
                                    size="lg" 
                                    className="py-3 fw-bold flex-grow-1"
                                    disabled={product.status === 'OUT_OF_STOCK' || (product.stock_quantity || 0) <= 0}
                                    onClick={handleAddToCart}
                                    style={{ backgroundColor: 'rgba(13, 110, 253, 0.05)' }}
                                >
                                    <i className="bi bi-cart-plus me-2 fs-5"></i>
                                    {t('product.addToCartBtn', 'THÊM VÀO GIỎ')}
                                </Button>
                                <Button 
                                    variant="primary" 
                                    size="lg" 
                                    className="py-3 fw-bold flex-grow-1 shadow"
                                    disabled={product.status === 'OUT_OF_STOCK' || (product.stock_quantity || 0) <= 0}
                                    onClick={handleBuyNow}
                                >
                                    {t('product.buyNowBtn', 'MUA NGAY')}
                                </Button>
                                <Button 
                                    variant={isWishlisted ? "danger" : "outline-danger"} 
                                    size="lg" 
                                    className="px-3"
                                    onClick={handleToggleWishlist}
                                    title="Thêm vào yêu thích"
                                >
                                    <i className={`bi ${isWishlisted ? 'bi-heart-fill' : 'bi-heart'} fs-5`}></i>
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* CHÍNH SÁCH BÁN HÀNG */}
                    <div className="mt-4 p-3 border rounded bg-light text-muted small">
                        <p className="mb-1">✅ <strong>{t('product.policyAuth', 'Cam kết chính hãng 100%')}</strong> {t('product.policyAuthDesc', 'từ Nhật Bản.')}</p>
                        <p className="mb-1">📦 <strong>{t('product.policyPack', 'Đóng gói cẩn thận')}</strong>, {t('product.policyPackDesc', 'bọc chống sốc dày dặn hộp cacton siêu cứng.')}</p>
                        <p className="mb-0">📞 {t('product.policyReturn', 'Hỗ trợ đổi trả nếu lỗi từ nhà sản xuất trong vòng 7 ngày.')}</p>
                    </div>
                </Col>
            </Row>
        </Container>
    );
};

export default ProductDetailPage;