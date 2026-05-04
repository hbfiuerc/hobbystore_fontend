import { useEffect, useState } from 'react';
import { Container, Table, Button, Modal, Form, Row, Col, Image, Badge, InputGroup, Pagination, Spinner } from 'react-bootstrap';
import api from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';
import { Link } from 'react-router-dom';

const AdminProductPage = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null); 
    
    const [manufacturers, setManufacturers] = useState([]);
    const [seriesList, setSeriesList] = useState([]);
    const [categories, setCategories] = useState([]);

    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('');
    const [filterManufacturer, setFilterManufacturer] = useState('');
    
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [fetchTrigger, setFetchTrigger] = useState(0); 

    const [formData, setFormData] = useState({
        id: null, sku: '', priceJpy: 0, priceVnd: 0, stockQuantity: 0,
        manufacturerId: '', seriesId: '', categoryId: '',
        status: 'IN_STOCK', conditionRank: 'NEW', releaseDate: '',
        files: [], nameVi: '', descVi: '', nameJa: '', descJa: ''
    });

    useEffect(() => {
        fetchDropdownData(); 
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [currentPage, fetchTrigger]);

    const fetchDropdownData = async () => {
        try {
            const [mfgRes, seriesRes, catRes] = await Promise.all([
                api.get('/admin/manufacturers'), 
                api.get('/admin/series'),
                api.get('/admin/categories')
            ]);
            setManufacturers(mfgRes.data || []);
            setSeriesList(seriesRes.data || []);
            setCategories(catRes.data || []);
        } catch (error) {
            console.error("Lỗi tải dữ liệu dropdown:", error);
        }
    };

    const fetchProducts = async () => {
        try {
            setLoading(true);
            let url = `/admin/products/all?page=${currentPage}&size=10`;
            if (searchTerm) url += `&keyword=${encodeURIComponent(searchTerm.trim())}`;
            if (filterCategory) url += `&categoryId=${filterCategory}`;
            if (filterManufacturer) url += `&manufacturerId=${filterManufacturer}`;

            const res = await api.get(url);
            
            if (res.data && res.data.content) {
                setProducts(res.data.content);
                setTotalPages(res.data.totalPages);
            } else {
                setProducts([]);
                setTotalPages(0);
            }
        } catch (error) {
            console.error("Lỗi tải sản phẩm:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleApplyFilter = () => {
        setCurrentPage(0); 
        setFetchTrigger(prev => prev + 1); 
    };

    const handleClearFilter = () => {
        setSearchTerm('');
        setFilterCategory('');
        setFilterManufacturer('');
        setCurrentPage(0);
        setFetchTrigger(prev => prev + 1);
    };

    const handleShowModal = (product = null) => {
        if (product) {
            setEditingProduct(product);
            const safeCategoryId = product.category?.id?.toString() || product.categoryId?.toString() || '';
            const safeManufacturerId = product.manufacturer?.id?.toString() || product.manufacturerId?.toString() || '';
            const safeSeriesId = product.series?.id?.toString() || product.seriesId?.toString() || '';

            let nameVn = '', descVn = '', nameJp = '', descJp = '';
            if (Array.isArray(product.translations)) {
                const viTrans = product.translations.find(t => t.id?.languageCode === 'vi' || t.languageCode === 'vi');
                const jaTrans = product.translations.find(t => t.id?.languageCode === 'ja' || t.languageCode === 'ja');
                nameVn = viTrans?.name || product.name || '';
                descVn = viTrans?.description || product.description || '';
                nameJp = jaTrans?.name || '';
                descJp = jaTrans?.description || '';
            } else {
                nameVn = product.name || '';
                descVn = product.description || '';
            }

            setFormData({
                id: product.id, 
                sku: product.sku || '',
                priceJpy: product.price_jpy || product.priceJpy || 0,
                priceVnd: product.price_vnd || product.priceVnd || 0,
                stockQuantity: product.stock_quantity || product.stockQuantity || 0,
                categoryId: safeCategoryId,
                manufacturerId: safeManufacturerId,
                seriesId: safeSeriesId,
                releaseDate: product.release_date || product.releaseDate || '',
                status: product.status || 'IN_STOCK', 
                conditionRank: product.condition_rank || product.conditionRank || 'NEW',
                files: [], 
                nameVi: nameVn, descVi: descVn, nameJa: nameJp, descJa: descJp
            });
        } else {
            setEditingProduct(null);
            setFormData({
                id: null, sku: '', priceJpy: 0, priceVnd: 0, stockQuantity: 10,
                manufacturerId: '', seriesId: '', categoryId: '',
                status: 'IN_STOCK', conditionRank: 'NEW', releaseDate: '',
                files: [], nameVi: '', descVi: '', nameJa: '', descJa: ''
            });
        }
        setShowModal(true);
    };

    const handleSave = async () => {
        const data = new FormData();
        if (formData.id) data.append('id', formData.id);
        data.append('sku', formData.sku);
        data.append('priceJpy', formData.priceJpy);
        data.append('priceVnd', formData.priceVnd);
        data.append('stockQuantity', formData.stockQuantity);
        
        if (formData.manufacturerId) data.append('manufacturerId', formData.manufacturerId);
        if (formData.seriesId) data.append('seriesId', formData.seriesId);
        if (formData.categoryId) data.append('categoryId', formData.categoryId);
        
        if (formData.status) data.append('status', formData.status);
        if (formData.conditionRank) data.append('conditionRank', formData.conditionRank);
        if (formData.releaseDate) data.append('releaseDate', formData.releaseDate);

        data.append('nameVi', formData.nameVi);
        data.append('descVi', formData.descVi);
        if (formData.nameJa) data.append('nameJa', formData.nameJa);
        if (formData.descJa) data.append('descJa', formData.descJa);

        for (let i = 0; i < formData.files.length; i++) {
            data.append('images', formData.files[i]);
        }

        try {
            await api.post('/admin/products', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert(formData.id ? "Đã cập nhật sản phẩm thành công!" : "Đã thêm sản phẩm mới thành công!");
            setShowModal(false);
            fetchProducts(); 
        } catch (error) {
            console.error(error);
            alert("Lỗi lưu dữ liệu: Vui lòng kiểm tra lại kết nối!");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn ẨN sản phẩm này?")) {
            try {
                await api.delete(`/admin/products/${id}`);
                alert("Đã ẩn sản phẩm thành công!");
                fetchProducts(); 
            } catch (error) {
                alert("Lỗi khi thực hiện thao tác ẩn sản phẩm!");
            }
        }
    };

    const handleRestore = async (id) => {
        if (window.confirm("Bạn muốn hiển thị lại sản phẩm này trên cửa hàng?")) {
            try {
                await api.put(`/admin/products/${id}/restore`);
                alert("Sản phẩm đã được hiển thị lại!");
                fetchProducts(); 
            } catch (error) {
                alert("Lỗi khi khôi phục sản phẩm!");
            }
        }
    };

    const handleJpyChange = (e) => {
        const jpy = e.target.value;
        setFormData({ ...formData, priceJpy: jpy, priceVnd: jpy * 200 });
    };

    const renderPaginationItems = () => {
        let items = [];
        for (let number = 0; number < totalPages; number++) {
            if (number === 0 || number === totalPages - 1 || (number >= currentPage - 1 && number <= currentPage + 1)) {
                items.push(
                    <Pagination.Item key={number} active={number === currentPage} onClick={() => setCurrentPage(number)}>
                        {number + 1}
                    </Pagination.Item>
                );
            } else if (number === currentPage - 2 || number === currentPage + 2) {
                items.push(<Pagination.Ellipsis key={`ellipsis-${number}`} disabled />);
            }
        }
        return items;
    };

    const getDisplayImage = (p) => {
        if (p.thumbnail) return p.thumbnail; 
        if (p.images && Array.isArray(p.images) && p.images.length > 0) {
            const thumb = p.images.find(img => img.isThumbnail);
            return thumb ? thumb.imageUrl : p.images[0].imageUrl;
        }
        return "https://placehold.co/50x50"; 
    };

    const getDisplayName = (p) => {
        if (p.name) return p.name; 
        if (p.translations && Array.isArray(p.translations)) {
            const viTrans = p.translations.find(t => t.languageCode === 'vi' || t.id?.languageCode === 'vi');
            return viTrans ? viTrans.name : (p.translations[0]?.name || 'Đang cập nhật');
        }
        return 'Chưa có tên';
    };

    return (
        <AdminLayout>
            <Container fluid className="py-4">
                <div className="mb-3">
                    <Link to="/admin/dashboard" className="btn btn-outline-secondary">
                        &larr; Quay lại Dashboard
                    </Link>
                </div>
                
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h2>Quản Lý Sản Phẩm</h2>
                    <Button variant="success" size="lg" className="fw-bold shadow-sm" onClick={() => handleShowModal(null)}>
                        + Thêm Sản Phẩm Mới
                    </Button>
                </div>

                {/* BỘ LỌC TÌM KIẾM */}
                <div className="bg-white p-3 rounded shadow-sm mb-4 border">
                    <Row className="g-3">
                        <Col md={4}>
                            <InputGroup>
                                <InputGroup.Text className="bg-light"><i className="bi bi-search"></i> 🔍</InputGroup.Text>
                                <Form.Control 
                                    placeholder="Tìm theo Tên hoặc Mã SKU..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleApplyFilter()}
                                />
                            </InputGroup>
                        </Col>
                        <Col md={3}>
                            <Form.Select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                                <option value="">Tất cả Danh mục</option>
                                {categories.map(c => <option key={c.id} value={c.id}>{c.slug}</option>)}
                            </Form.Select>
                        </Col>
                        <Col md={3}>
                            <Form.Select value={filterManufacturer} onChange={(e) => setFilterManufacturer(e.target.value)}>
                                <option value="">Tất cả Hãng sản xuất</option>
                                {manufacturers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                            </Form.Select>
                        </Col>
                        <Col md={2} className="d-flex gap-2">
                            <Button variant="primary" className="flex-grow-1 fw-bold" onClick={handleApplyFilter}>
                                Lọc
                            </Button>
                            <Button variant="outline-secondary" onClick={handleClearFilter}>
                                Xóa
                            </Button>
                        </Col>
                    </Row>
                </div>

                {/* BẢNG DỮ LIỆU */}
                <div className="bg-white rounded shadow-sm border overflow-hidden">
                    <Table hover responsive className="mb-0 align-middle">
                        <thead className="bg-light text-secondary text-nowrap">
                            <tr>
                                <th className="text-center py-3" style={{ width: '5%' }}>ID</th>
                                <th className="text-center" style={{ width: '10%' }}>Hình ảnh</th>
                                <th className="text-start" style={{ width: '40%' }}>Tên sản phẩm & SKU</th>
                                <th className="text-end" style={{ width: '15%' }}>Giá bán VND</th>
                                <th className="text-center" style={{ width: '10%' }}>Tồn kho</th>
                                <th className="text-center" style={{ width: '20%' }}>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-5">
                                        <Spinner animation="border" variant="primary" />
                                    </td>
                                </tr>
                            ) : products.length > 0 ? (
                                products.map(p => (
                                    <tr key={p.id}>
                                        <td className="text-center px-2 fw-bold text-muted align-middle">#{p.id}</td>
                                        <td className="text-center align-middle">
                                            <Image src={getDisplayImage(p)} style={{width: '60px', height: '60px', objectFit: 'cover'}} className="rounded border" />
                                        </td>
                                        <td className="text-start align-middle" style={{ maxWidth: '300px' }}>
                                            <div className="fw-bold text-dark text-truncate" title={getDisplayName(p)}>
                                                {p.isDeleted && <Badge bg="danger" className="ms-2">ĐÃ ẨN</Badge>}
                                                {getDisplayName(p)}
                                            </div>
                                            <Badge bg="light" text="dark" className="border mt-1">{p.sku}</Badge>
                                        </td>
                                        <td className="text-end fw-bold text-danger align-middle">
                                            {(p.price_vnd || p.priceVnd || 0).toLocaleString('vi-VN')}
                                        </td>
                                        <td className="text-center align-middle">
                                            {(p.stock_quantity || p.stockQuantity) > 0 
                                                ? <Badge bg="success" className="px-3 py-2 rounded-pill">{((p.stock_quantity || p.stockQuantity)).toLocaleString('vi-VN')}</Badge> 
                                                : <Badge bg="secondary" className="px-3 py-2 rounded-pill">Hết</Badge>}
                                        </td>
                                        <td className="text-center align-middle">
                                            <Button variant="outline-primary" size="sm" className="me-2 fw-bold px-3" onClick={() => handleShowModal(p)}>Sửa</Button>
                                            {p.isDeleted ? (
                                                <Button variant="success" size="sm" className="fw-bold" onClick={() => handleRestore(p.id)}>
                                                    <i className="bi bi-arrow-counterclockwise"></i> Hiện
                                                </Button>
                                            ) : (
                                                <Button variant="outline-danger" size="sm" className="fw-bold px-3" onClick={() => handleDelete(p.id)}>Ẩn</Button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="text-center py-5 text-muted">
                                        Không tìm thấy sản phẩm nào phù hợp với bộ lọc.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                </div>

                {/* THANH PHÂN TRANG (Backend Driven) */}
                {totalPages > 1 && (
                    <div className="d-flex justify-content-center mt-4">
                        <Pagination>
                            <Pagination.Prev 
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 0))} 
                                disabled={currentPage === 0} 
                            >
                                Trang trước
                            </Pagination.Prev>
                            {renderPaginationItems()}
                            <Pagination.Next 
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages - 1))} 
                                disabled={currentPage >= totalPages - 1} 
                            >
                                Trang sau
                            </Pagination.Next>
                        </Pagination>
                    </div>
                )}

                {/* --- MODAL THÊM/SỬA (Giữ nguyên không đổi) --- */}
                <Modal show={showModal} onHide={() => setShowModal(false)} size="xl" backdrop="static">
                    {/* ... (Toàn bộ code bên trong Modal của bạn được giữ nguyên) ... */}
                    <Modal.Header closeButton className="bg-light">
                        <Modal.Title className="fw-bold">
                            {editingProduct ? `Sửa sản phẩm: ${editingProduct.sku}` : "Thêm Sản Phẩm Mới"}
                        </Modal.Title>
                    </Modal.Header>
                    <Modal.Body className="p-4">
                        <Form>
                            <Row className="mb-3">
                                <Col md={6}>
                                    <Form.Label className="fw-bold text-secondary">Mã SKU</Form.Label>
                                    <Form.Control type="text" value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} />
                                </Col>
                                <Col md={6}>
                                    <Form.Label className="fw-bold text-secondary">Số lượng kho</Form.Label>
                                    <Form.Control type="number" value={formData.stockQuantity} onChange={e => setFormData({...formData, stockQuantity: e.target.value})} />
                                </Col>
                            </Row>
                            <Row className="mb-4">
                                <Col md={6}>
                                    <Form.Label className="fw-bold text-secondary">Giá JPY (Yên)</Form.Label>
                                    <Form.Control type="number" value={formData.priceJpy} onChange={handleJpyChange} />
                                </Col>
                                <Col md={6}>
                                    <Form.Label className="fw-bold text-secondary">Giá VND (Tự tính)</Form.Label>
                                    <Form.Control type="number" value={formData.priceVnd} onChange={e => setFormData({...formData, priceVnd: e.target.value})} />
                                </Col>
                            </Row>

                            <div className="p-3 bg-white border border-info rounded mb-4 shadow-sm">
                                <Row>
                                    <Col md={6}>
                                        <Form.Label className="fw-bold text-info">Trạng thái bán</Form.Label>
                                        <Form.Select 
                                            value={formData.status} 
                                            onChange={e => setFormData({...formData, status: e.target.value})}
                                        >
                                            <option value="IN_STOCK">Còn hàng (In Stock)</option>
                                            <option value="OUT_OF_STOCK">Tạm hết hàng (Out of Stock)</option>
                                            <option value="PRE_ORDER">Cho phép đặt trước (Pre-order)</option>
                                            <option value="COMING_SOON">Sắp ra mắt (Coming Soon)</option>
                                        </Form.Select>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Label className="fw-bold text-info">Tình trạng (Condition)</Form.Label>
                                        <Form.Select 
                                            value={formData.conditionRank} 
                                            onChange={e => setFormData({...formData, conditionRank: e.target.value})}
                                        >
                                            <option value="NEW">Mới 100% (New/Sealed)</option>
                                            <option value="LIKE_NEW">Như mới (Like New/Rank S)</option>
                                            <option value="GOOD">Tốt (Good/Rank A)</option>
                                            <option value="FAIR">Khá (Fair/Rank B)</option>
                                            <option value="POOR">Cũ/Trầy xước (Poor/Rank C)</option>
                                        </Form.Select>
                                    </Col>
                                </Row>
                            </div>

                            <div className="p-3 bg-light border rounded mb-4">
                                <Row>
                                    <Col md={4}>
                                        <Form.Label className="fw-bold text-secondary">Danh mục</Form.Label>
                                        <Form.Select 
                                            value={formData.categoryId} 
                                            onChange={e => setFormData({...formData, categoryId: e.target.value})}
                                        >
                                            <option value="">-- Chọn danh mục --</option>
                                            {categories.map(c => <option key={c.id} value={c.id}>{c.slug}</option>)}
                                        </Form.Select>
                                    </Col>
                                    <Col md={4}>
                                        <Form.Label className="fw-bold text-secondary">Hãng sản xuất</Form.Label>
                                        <Form.Select 
                                            value={formData.manufacturerId} 
                                            onChange={e => setFormData({...formData, manufacturerId: e.target.value})}
                                        >
                                            <option value="">-- Chọn hãng --</option>
                                            {manufacturers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                                        </Form.Select>
                                    </Col>
                                    <Col md={4}>
                                        <Form.Label className="fw-bold text-secondary">Series</Form.Label>
                                        <Form.Select 
                                            value={formData.seriesId} 
                                            onChange={e => setFormData({...formData, seriesId: e.target.value})}
                                        >
                                            <option value="">-- Chọn series --</option>
                                            {seriesList.map(s => <option key={s.id} value={s.id}>{s.slug}</option>)}
                                        </Form.Select>
                                    </Col>
                                    <Col md={4} className="mt-3">
                                        <Form.Label className="fw-bold text-secondary">Ngày phát hành (Release Date)</Form.Label>
                                        <Form.Control 
                                            type="date" 
                                            value={formData.releaseDate} 
                                            onChange={e => setFormData({...formData, releaseDate: e.target.value})} 
                                        />
                                    </Col>
                                </Row>
                            </div>
                            
                            <Form.Group className="mb-4 p-3 border rounded bg-light border-primary border-opacity-25">
                                <Form.Label className="fw-bold text-primary">📷 Chọn Ảnh Sản Phẩm (Nhiều ảnh)</Form.Label>
                                <Form.Control 
                                    type="file" multiple accept="image/*"
                                    onChange={e => setFormData({...formData, files: e.target.files})} 
                                />
                                <Form.Text className="text-muted d-block mt-2">
                                    * Bôi đen để chọn nhiều ảnh cùng lúc từ máy tính. Ảnh đầu tiên sẽ tự động làm ảnh bìa. <br/>
                                    * Ảnh sẽ được hệ thống tự động đẩy lên máy chủ Cloudinary.
                                </Form.Text>
                                {formData.files && formData.files.length > 0 && (
                                    <div className="mt-2 text-success fw-bold">
                                        Đã chọn {formData.files.length} ảnh để upload.
                                    </div>
                                )}
                            </Form.Group>

                            <hr className="my-4"/>
                            <h5 className="mb-3 text-primary fw-bold">🇻🇳 Thông tin Tiếng Việt</h5>
                            <Form.Group className="mb-3">
                                <Form.Control type="text" placeholder="Tên sản phẩm (VN)" value={formData.nameVi} onChange={e => setFormData({...formData, nameVi: e.target.value})} />
                            </Form.Group>
                            <Form.Group className="mb-4">
                                <Form.Control as="textarea" rows={5} placeholder="Mô tả chi tiết (VN)" value={formData.descVi} onChange={e => setFormData({...formData, descVi: e.target.value})} />
                            </Form.Group>

                            <hr className="my-4"/>
                            <h5 className="mb-3 text-danger fw-bold">🇯🇵 Thông tin Tiếng Nhật (Tùy chọn)</h5>
                            <Form.Group className="mb-3">
                                <Form.Control type="text" placeholder="商品名 (Tên tiếng Nhật)" value={formData.nameJa} onChange={e => setFormData({...formData, nameJa: e.target.value})} />
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Control as="textarea" rows={3} placeholder="説明 (Mô tả tiếng Nhật)" value={formData.descJa} onChange={e => setFormData({...formData, descJa: e.target.value})} />
                            </Form.Group>
                        </Form>
                    </Modal.Body>
                    <Modal.Footer className="bg-light">
                        <Button variant="outline-secondary" className="fw-bold px-4" onClick={() => setShowModal(false)}>Hủy</Button>
                        <Button variant="primary" className="fw-bold px-4" onClick={handleSave}>
                            {editingProduct ? "Cập nhật & Upload" : "Thêm mới & Upload"}
                        </Button>
                    </Modal.Footer>
                </Modal>
            </Container>
        </AdminLayout>
    );
};

export default AdminProductPage;