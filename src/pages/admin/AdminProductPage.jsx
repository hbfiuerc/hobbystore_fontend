import { useEffect, useState } from 'react';
import { Container, Table, Button, Modal, Form, Row, Col, Image, Badge } from 'react-bootstrap';
import api from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';
import { Link } from 'react-router-dom';

const AdminProductPage = () => {
    const [products, setProducts] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null); 
    
    // State chứa dữ liệu cho Dropdown
    const [manufacturers, setManufacturers] = useState([]);
    const [seriesList, setSeriesList] = useState([]);
    const [categories, setCategories] = useState([]);

    // formData đã có thêm 3 trường ID
    const [formData, setFormData] = useState({
        id: null, sku: '', priceJpy: 0, priceVnd: 0, stockQuantity: 0,
        manufacturerId: '', seriesId: '', categoryId: '',
        files: [], nameVi: '', descVi: '', nameJa: '', descJa: ''
    });

    useEffect(() => {
        fetchProducts();
        fetchDropdownData(); // Gọi API lấy dữ liệu Dropdown khi mở trang
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await api.get('/products?size=100&lang=vi');
            if (res.data && res.data.content) {
                setProducts(res.data.content || res.data);
            } else {
                setProducts(res.data || []);
            }
        } catch (error) {
            console.error("Lỗi tải sản phẩm:", error);
        }
    };

    // Hàm gọi 3 API để lấy dữ liệu Hãng, Series, Danh mục
    const fetchDropdownData = async () => {
        try {
            // Sửa đường dẫn API nếu API của bạn là /api/admin/categories hoặc khác
            const [mfgRes, seriesRes, catRes] = await Promise.all([
                api.get('/admin/manufacturers?size=100'), // Thêm size=100 để lấy hết
                api.get('/admin/series?size=100'),
                api.get('/admin/categories?size=100')
            ]);
            
            // 🌟 SỬA Ở ĐÂY: Thêm .content để bóc dữ liệu nếu API trả về dạng Page
            setManufacturers(mfgRes.data?.content || mfgRes.data || []);
            setSeriesList(seriesRes.data?.content || seriesRes.data || []);
            setCategories(catRes.data?.content || catRes.data || []);
        } catch (error) {
            console.error("Lỗi tải dữ liệu dropdown:", error);
        }
    };

    const handleShowModal = (product = null) => {
        if (product) {
            setEditingProduct(product);
            setFormData({
                id: product.id, 
                sku: product.sku || '',
                priceJpy: product.price_jpy || 0,
                priceVnd: product.price_vnd || 0,
                stockQuantity: product.stock_quantity || 0,
                manufacturerId: product.manufacturer?.id || '',
                seriesId: product.series?.id || '',
                categoryId: product.category?.id || '',
                files: [], 
                
                // 🌟 SỬA Ở ĐÂY: Lấy đúng ngôn ngữ từ cục translations
                nameVi: product.translations?.vi?.name || product.name || '', 
                descVi: product.translations?.vi?.description || product.description || '',
                nameJa: product.translations?.ja?.name || '', 
                descJa: product.translations?.ja?.description || ''
            });
        } else {
            setEditingProduct(null);
            setFormData({
                id: null, sku: '', priceJpy: 0, priceVnd: 0, stockQuantity: 10,
                manufacturerId: '', seriesId: '', categoryId: '',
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
        
        // Đính kèm 3 ID vào gói hàng gửi đi
        if (formData.manufacturerId) data.append('manufacturerId', formData.manufacturerId);
        if (formData.seriesId) data.append('seriesId', formData.seriesId);
        if (formData.categoryId) data.append('categoryId', formData.categoryId);

        data.append('nameVi', formData.nameVi);
        data.append('descVi', formData.descVi);
        if (formData.nameJa) data.append('nameJa', formData.nameJa);
        if (formData.descJa) data.append('descJa', formData.descJa);

        for (let i = 0; i < formData.files.length; i++) {
            data.append('images', formData.files[i]);
        }

        try {
            await api.post('/admin/products', data, {
                headers: {
                    'Content-Type': 'multipart/form-data' 
                }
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
        if (window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) {
            try {
                await api.delete(`/admin/products/${id}`);
                alert("Đã xóa thành công!");
                fetchProducts();
            } catch (error) {
                alert("Không thể xóa sản phẩm này (có thể do đã có đơn hàng liên kết)");
            }
        }
    };

    const handleJpyChange = (e) => {
        const jpy = e.target.value;
        setFormData({ ...formData, priceJpy: jpy, priceVnd: jpy * 200 });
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
                    <h2>📦 Quản Lý Sản Phẩm</h2>
                    <Button variant="success" onClick={() => handleShowModal(null)}>+ Thêm Sản Phẩm Mới</Button>
                </div>

                <Table striped bordered hover className="shadow-sm bg-white align-middle">
                    <thead className="bg-light">
                        <tr>
                            <th>ID</th>
                            <th>Hình ảnh</th>
                            <th>Tên sản phẩm (VN)</th>
                            <th>Giá VND</th>
                            <th className="text-center">Kho</th>
                            <th className="text-center">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map(p => (
                            <tr key={p.id}>
                                <td>{p.id}</td>
                                <td><Image src={p.thumbnail || "https://placehold.co/50x50"} style={{width: '50px', height: '50px', objectFit: 'cover'}} rounded /></td>
                                <td><span className="fw-bold">{p.name}</span> <br/> <small className="text-muted">{p.sku}</small></td>
                                <td className="fw-bold text-danger">{(p.price_vnd || 0).toLocaleString()} đ</td>
                                <td className="text-center">
                                    {p.stock_quantity > 0 
                                        ? <Badge bg="primary" className="px-2 py-1">{p.stock_quantity}</Badge> 
                                        : <Badge bg="secondary" className="px-2 py-1">Hết hàng</Badge>}
                                </td>
                                <td className="text-center">
                                    <Button variant="primary" size="sm" className="me-2" onClick={() => handleShowModal(p)}>Sửa</Button>
                                    <Button variant="danger" size="sm" onClick={() => handleDelete(p.id)}>Xóa</Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>

                <Modal show={showModal} onHide={() => setShowModal(false)} size="xl" backdrop="static">
                    <Modal.Header closeButton>
                        <Modal.Title>{editingProduct ? `Sửa sản phẩm #${editingProduct.id}` : "Thêm sản phẩm mới"}</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <Form>
                            <Row className="mb-3">
                                <Col md={6}>
                                    <Form.Label className="fw-bold">Mã SKU</Form.Label>
                                    <Form.Control type="text" value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} />
                                </Col>
                                <Col md={6}>
                                    <Form.Label className="fw-bold">Số lượng kho</Form.Label>
                                    <Form.Control type="number" value={formData.stockQuantity} onChange={e => setFormData({...formData, stockQuantity: e.target.value})} />
                                </Col>
                            </Row>
                            <Row className="mb-4">
                                <Col md={6}>
                                    <Form.Label className="fw-bold">Giá JPY (Yên)</Form.Label>
                                    <Form.Control type="number" value={formData.priceJpy} onChange={handleJpyChange} />
                                </Col>
                                <Col md={6}>
                                    <Form.Label className="fw-bold">Giá VND (Tự tính)</Form.Label>
                                    <Form.Control type="number" value={formData.priceVnd} onChange={e => setFormData({...formData, priceVnd: e.target.value})} />
                                </Col>
                            </Row>

                            {/* 🌟 MỚI: KHỐI CHỌN DANH MỤC, HÃNG, SERIES */}
                            <div className="p-3 bg-light border rounded mb-4">
                                <Row>
                                    <Col md={4}>
                                        <Form.Label className="fw-bold text-secondary">Danh mục</Form.Label>
                                        <Form.Select 
                                            value={formData.categoryId} 
                                            onChange={e => setFormData({...formData, categoryId: e.target.value})}
                                        >
                                            <option value="">-- Chọn danh mục --</option>
                                            {categories.map(c => (
                                                <option key={c.id} value={c.id}>{c.slug || `Danh mục ${c.id}`}</option>
                                            ))}
                                        </Form.Select>
                                    </Col>
                                    <Col md={4}>
                                        <Form.Label className="fw-bold text-secondary">Hãng sản xuất</Form.Label>
                                        <Form.Select 
                                            value={formData.manufacturerId} 
                                            onChange={e => setFormData({...formData, manufacturerId: e.target.value})}
                                        >
                                            <option value="">-- Chọn hãng --</option>
                                            {manufacturers.map(m => (
                                                <option key={m.id} value={m.id}>{m.name || `Hãng ${m.id}`}</option>
                                            ))}
                                        </Form.Select>
                                    </Col>
                                    <Col md={4}>
                                        <Form.Label className="fw-bold text-secondary">Series</Form.Label>
                                        <Form.Select 
                                            value={formData.seriesId} 
                                            onChange={e => setFormData({...formData, seriesId: e.target.value})}
                                        >
                                            <option value="">-- Chọn series --</option>
                                            {seriesList.map(s => (
                                                <option key={s.id} value={s.id}>{s.slug || `Series ${s.id}`}</option>
                                            ))}
                                        </Form.Select>
                                    </Col>
                                </Row>
                            </div>
                            
                            <Form.Group className="mb-4 p-3 border rounded bg-light">
                                <Form.Label className="fw-bold text-primary">📷 Chọn Ảnh Sản Phẩm (Nhiều ảnh)</Form.Label>
                                <Form.Control 
                                    type="file" 
                                    multiple 
                                    accept="image/*"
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

                            <hr />
                            <h5 className="mb-3">🇻🇳 Thông tin Tiếng Việt</h5>
                            <Form.Group className="mb-3">
                                <Form.Control type="text" placeholder="Tên sản phẩm (VN)" value={formData.nameVi} onChange={e => setFormData({...formData, nameVi: e.target.value})} />
                            </Form.Group>
                            <Form.Group className="mb-4">
                                <Form.Control as="textarea" rows={5} placeholder="Mô tả chi tiết (VN)" value={formData.descVi} onChange={e => setFormData({...formData, descVi: e.target.value})} />
                            </Form.Group>

                            <hr />
                            <h5 className="mb-3">🇯🇵 Thông tin Tiếng Nhật (Tùy chọn)</h5>
                            <Form.Group className="mb-3">
                                <Form.Control type="text" placeholder="商品名 (Tên tiếng Nhật)" value={formData.nameJa} onChange={e => setFormData({...formData, nameJa: e.target.value})} />
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Control as="textarea" rows={3} placeholder="説明 (Mô tả tiếng Nhật)" value={formData.descJa} onChange={e => setFormData({...formData, descJa: e.target.value})} />
                            </Form.Group>
                        </Form>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowModal(false)}>Hủy</Button>
                        <Button variant="primary" onClick={handleSave}>
                            {editingProduct ? "Cập nhật & Upload" : "Thêm mới & Upload"}
                        </Button>
                    </Modal.Footer>
                </Modal>
            </Container>
        </AdminLayout>
    );
};

export default AdminProductPage;