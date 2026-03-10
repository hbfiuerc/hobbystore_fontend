import { useEffect, useState } from 'react';
import { Container, Table, Button, Modal, Form, Row, Col, Image, Badge } from 'react-bootstrap';
import api from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';
import { Link } from 'react-router-dom';

const AdminProductPage = () => {
    const [products, setProducts] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null); 

    const [formData, setFormData] = useState({
        sku: '', priceJpy: 0, priceVnd: 0, stockQuantity: 0,
        imageUrl: '', nameVi: '', descVi: '', nameJa: '', descJa: ''
    });

    useEffect(() => {
        fetchProducts();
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

    const handleShowModal = (product = null) => {
        if (product) {
            setEditingProduct(product);
            setFormData({
                sku: product.sku || '',
                priceJpy: product.price_jpy || 0,
                priceVnd: product.price_vnd || 0,
                stockQuantity: product.stock_quantity || 0,
                imageUrl: product.thumbnail || '',
                nameVi: product.name || '', 
                descVi: product.description || '',
                nameJa: '', 
                descJa: ''
            });
        } else {
            setEditingProduct(null);
            setFormData({
                sku: '', priceJpy: 0, priceVnd: 0, stockQuantity: 10,
                imageUrl: '', nameVi: '', descVi: '', nameJa: '', descJa: ''
            });
        }
        setShowModal(true);
    };

    const handleSave = async () => {
        const payload = {
            sku: formData.sku,
            priceJpy: formData.priceJpy,
            priceVnd: formData.priceVnd,
            stockQuantity: formData.stockQuantity,
            imageUrls: [formData.imageUrl], 
            translations: [
                { languageCode: "vi", name: formData.nameVi, description: formData.descVi },
                { languageCode: "ja", name: formData.nameJa || formData.nameVi, description: formData.descJa || formData.descVi }
            ]
        };

        try {
            if (editingProduct) {
                await api.put(`/admin/products/${editingProduct.id}`, payload);
                alert("Đã cập nhật sản phẩm thành công!");
            } else {
                await api.post('/admin/products', payload);
                alert("Đã thêm sản phẩm mới thành công!");
            }
            setShowModal(false);
            fetchProducts(); 
        } catch (error) {
            console.error(error);
            alert("Lỗi lưu dữ liệu: " + (error.response?.data?.message || "Lỗi hệ thống"));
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
        setFormData({ ...formData, priceJpy: jpy, priceVnd: jpy * 200 }); // Đã chỉnh lại tỷ giá 200 cho chuẩn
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

                <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" backdrop="static">
                    <Modal.Header closeButton>
                        <Modal.Title>{editingProduct ? `Sửa sản phẩm #${editingProduct.id}` : "Thêm sản phẩm mới"}</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <Form>
                            <Row className="mb-3">
                                <Col>
                                    <Form.Label className="fw-bold">Mã SKU</Form.Label>
                                    <Form.Control type="text" value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} />
                                </Col>
                                <Col>
                                    <Form.Label className="fw-bold">Số lượng kho</Form.Label>
                                    <Form.Control type="number" value={formData.stockQuantity} onChange={e => setFormData({...formData, stockQuantity: e.target.value})} />
                                </Col>
                            </Row>
                            <Row className="mb-3">
                                <Col>
                                    <Form.Label className="fw-bold">Giá JPY (Yên)</Form.Label>
                                    <Form.Control type="number" value={formData.priceJpy} onChange={handleJpyChange} />
                                </Col>
                                <Col>
                                    <Form.Label className="fw-bold">Giá VND (Tự tính)</Form.Label>
                                    <Form.Control type="number" value={formData.priceVnd} onChange={e => setFormData({...formData, priceVnd: e.target.value})} />
                                </Col>
                            </Row>
                            
                            <Form.Group className="mb-4">
                                <Form.Label className="fw-bold">Link Ảnh (URL)</Form.Label>
                                <Form.Control type="text" placeholder="https://res.cloudinary.com/..." value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} />
                                {formData.imageUrl && <Image src={formData.imageUrl} thumbnail className="mt-3" style={{height: '120px', objectFit: 'contain'}} />}
                            </Form.Group>

                            <hr />
                            <h5 className="mb-3">🇻🇳 Thông tin Tiếng Việt</h5>
                            <Form.Group className="mb-3">
                                <Form.Control type="text" placeholder="Tên sản phẩm (VN)" value={formData.nameVi} onChange={e => setFormData({...formData, nameVi: e.target.value})} />
                            </Form.Group>
                            <Form.Group className="mb-4">
                                <Form.Control as="textarea" rows={3} placeholder="Mô tả chi tiết (VN)" value={formData.descVi} onChange={e => setFormData({...formData, descVi: e.target.value})} />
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
                        <Button variant="primary" onClick={handleSave}>{editingProduct ? "Cập nhật sản phẩm" : "Thêm mới"}</Button>
                    </Modal.Footer>
                </Modal>
            </Container>
        </AdminLayout>
    );
};

export default AdminProductPage;