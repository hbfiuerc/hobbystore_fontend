import { useEffect, useState } from 'react';
import { Container, Table, Button, Modal, Form, Row, Col, Image, Badge } from 'react-bootstrap';
import api from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';
import { Link } from 'react-router-dom';

const AdminProductPage = () => {
    const [products, setProducts] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null); // Nếu null = Thêm mới, có object = Sửa

    // State cho Form
    const [formData, setFormData] = useState({
        sku: '',
        priceJpy: 0,
        priceVnd: 0,
        stockQuantity: 0,
        imageUrl: '',
        nameVi: '',
        descVi: '',
        nameJa: '',
        descJa: ''
    });

    // 1. Load danh sách sản phẩm
    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            // Gọi API search để lấy list (size lớn để lấy hết)
            const res = await api.get('/products/search?size=100&lang=vi');
            setProducts(res.data.content);
        } catch (error) {
            console.error("Lỗi tải sản phẩm:", error);
        }
    };

    // 2. Xử lý mở Modal (Thêm hoặc Sửa)
    const handleShowModal = (product = null) => {
        if (product) {
            // Chế độ Sửa: Fill dữ liệu cũ vào form
            setEditingProduct(product);
            setFormData({
                sku: product.sku,
                priceJpy: product.price_jpy,
                priceVnd: product.price_vnd,
                stockQuantity: product.stock_quantity,
                imageUrl: product.thumbnail,
                nameVi: product.name, // Giả sử API trả về tên theo lang hiện tại
                descVi: product.description,
                nameJa: '', // Cần gọi thêm API lấy chi tiết tiếng Nhật nếu muốn sửa cả 2
                descJa: ''
            });
        } else {
            // Chế độ Thêm mới: Reset form
            setEditingProduct(null);
            setFormData({
                sku: '', priceJpy: 0, priceVnd: 0, stockQuantity: 10,
                imageUrl: '', nameVi: '', descVi: '', nameJa: '', descJa: ''
            });
        }
        setShowModal(true);
    };

    // 3. Xử lý Lưu (Gọi API Create/Update)
    const handleSave = async () => {
        // Chuẩn bị JSON đúng chuẩn Backend yêu cầu (ProductRequestDTO)
        const payload = {
            sku: formData.sku,
            priceJpy: formData.priceJpy,
            priceVnd: formData.priceVnd,
            stockQuantity: formData.stockQuantity,
            imageUrls: [formData.imageUrl], // Backend nhận List<String>
            translations: [
                { languageCode: "vi", name: formData.nameVi, description: formData.descVi },
                { languageCode: "ja", name: formData.nameJa || formData.nameVi, description: formData.descJa || formData.descVi }
            ]
        };

        try {
            if (editingProduct) {
                // Gọi API Sửa
                await api.put(`/admin/products/${editingProduct.id}`, payload);
                alert("Đã cập nhật sản phẩm!");
            } else {
                // Gọi API Thêm mới
                await api.post('/admin/products', payload);
                alert("Đã thêm sản phẩm mới!");
            }
            setShowModal(false);
            fetchProducts(); // Load lại bảng
        } catch (error) {
            console.error(error);
            alert("Lỗi lưu dữ liệu: " + (error.response?.data?.message || "Lỗi hệ thống"));
        }
    };

    // 4. Xử lý Xóa
    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) {
            try {
                await api.delete(`/admin/products/${id}`);
                alert("Đã xóa!");
                fetchProducts();
            } catch (error) {
                alert("Không thể xóa sản phẩm này (có thể do đã có đơn hàng)");
            }
        }
    };

    // Helper: Tự động tính giá VND khi nhập JPY (Tỷ giá x200)
    const handleJpyChange = (e) => {
        const jpy = e.target.value;
        setFormData({ ...formData, priceJpy: jpy, priceVnd: jpy * 220 }); // Giả sử tỷ giá 220
    };

    return (
        <AdminLayout>
            <Container className="py-4">
                <div className="mb-3">
                    <Link to="/admin/dashboard" className="btn btn-outline-secondary">
                        &larr; Quay lại Dashboard
                    </Link>
                </div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h2>📦 Quản Lý Sản Phẩm</h2>
                    <Button variant="success" onClick={() => handleShowModal(null)}>+ Thêm Sản Phẩm Mới</Button>
                </div>

                {/* BẢNG DANH SÁCH */}
                <Table striped bordered hover className="shadow-sm bg-white">
                    <thead className="bg-light">
                        <tr>
                            <th>ID</th>
                            <th>Hình ảnh</th>
                            <th>Tên sản phẩm (VN)</th>
                            <th>Giá VND</th>
                            <th>Kho</th>
                            <th>Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map(p => (
                            <tr key={p.id}>
                                <td>{p.id}</td>
                                <td><Image src={p.thumbnail} style={{width: '50px', height: '50px', objectFit: 'cover'}} /></td>
                                <td>{p.name} <br/> <small className="text-muted">{p.sku}</small></td>
                                <td className="fw-bold text-danger">{p.price_vnd.toLocaleString()} đ</td>
                                <td>
                                    {p.stock_quantity > 0 
                                        ? <Badge bg="primary">{p.stock_quantity}</Badge> 
                                        : <Badge bg="secondary">Hết hàng</Badge>}
                                </td>
                                <td>
                                    <Button variant="primary" size="sm" className="me-2" onClick={() => handleShowModal(p)}>Sửa</Button>
                                    <Button variant="danger" size="sm" onClick={() => handleDelete(p.id)}>Xóa</Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>

                {/* MODAL THÊM / SỬA */}
                <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
                    <Modal.Header closeButton>
                        <Modal.Title>{editingProduct ? `Sửa sản phẩm #${editingProduct.id}` : "Thêm sản phẩm mới"}</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <Form>
                            <Row className="mb-3">
                                <Col>
                                    <Form.Label>Mã SKU</Form.Label>
                                    <Form.Control type="text" value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} />
                                </Col>
                                <Col>
                                    <Form.Label>Số lượng kho</Form.Label>
                                    <Form.Control type="number" value={formData.stockQuantity} onChange={e => setFormData({...formData, stockQuantity: e.target.value})} />
                                </Col>
                            </Row>
                            <Row className="mb-3">
                                <Col>
                                    <Form.Label>Giá JPY (Yên)</Form.Label>
                                    <Form.Control type="number" value={formData.priceJpy} onChange={handleJpyChange} />
                                </Col>
                                <Col>
                                    <Form.Label>Giá VND (Tự tính)</Form.Label>
                                    <Form.Control type="number" value={formData.priceVnd} onChange={e => setFormData({...formData, priceVnd: e.target.value})} />
                                </Col>
                            </Row>
                            
                            <Form.Group className="mb-3">
                                <Form.Label>Link Ảnh (URL)</Form.Label>
                                <Form.Control type="text" placeholder="https://..." value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} />
                                {formData.imageUrl && <Image src={formData.imageUrl} thumbnail className="mt-2" style={{height: '100px'}} />}
                            </Form.Group>

                            <hr />
                            <h5>🇻🇳 Thông tin Tiếng Việt</h5>
                            <Form.Group className="mb-2">
                                <Form.Control type="text" placeholder="Tên sản phẩm (VN)" value={formData.nameVi} onChange={e => setFormData({...formData, nameVi: e.target.value})} />
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Control as="textarea" rows={2} placeholder="Mô tả (VN)" value={formData.descVi} onChange={e => setFormData({...formData, descVi: e.target.value})} />
                            </Form.Group>

                            <hr />
                            <h5>🇯🇵 Thông tin Tiếng Nhật</h5>
                            <Form.Group className="mb-2">
                                <Form.Control type="text" placeholder="商品名 (Tên tiếng Nhật)" value={formData.nameJa} onChange={e => setFormData({...formData, nameJa: e.target.value})} />
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Control as="textarea" rows={2} placeholder="説明 (Mô tả tiếng Nhật)" value={formData.descJa} onChange={e => setFormData({...formData, descJa: e.target.value})} />
                            </Form.Group>
                        </Form>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowModal(false)}>Hủy</Button>
                        <Button variant="primary" onClick={handleSave}>Lưu sản phẩm</Button>
                    </Modal.Footer>
                </Modal>
            </Container>
        </AdminLayout>
    );
    return (
        <AdminLayout> {/* <--- Bọc AdminLayout ở ngoài cùng */}
            <Container fluid> {/* Đổi Container thường thành fluid cho rộng */}
                {/* ... (Giữ nguyên nội dung cũ bên trong) ... */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h2>📦 Quản Lý Sản Phẩm</h2>
                    {/* ... */}
                </div>
                {/* ... Bảng và Modal cũ ... */}
            </Container>
        </AdminLayout>
    );
};

export default AdminProductPage;