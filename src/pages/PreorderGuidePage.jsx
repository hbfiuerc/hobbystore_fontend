import { Container, Row, Col, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const PreorderGuidePage = () => {
    const { t } = useTranslation();

    return (
        <Container className="py-5">
            <div className="text-center mb-5">
                <h1 className="fw-bold text-danger mb-3">HƯỚNG DẪN ĐẶT HÀNG PRE-ORDER TỪ A-Z</h1>
                <p className="text-muted fs-5">Quy trình đặt trước các siêu phẩm Mô hình & Đồ chơi Nhật Bản tại JP Shuminatsu</p>
            </div>

            <Row className="justify-content-center">
                <Col lg={10}>
                    {/* BƯỚC 1 */}
                    <Card className="border-0 shadow-sm mb-4">
                        <Card.Body className="p-4 d-flex">
                            <div className="me-4 d-none d-md-block">
                                <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fs-3 fw-bold shadow" style={{ width: '70px', height: '70px' }}>
                                    1
                                </div>
                            </div>
                            <div>
                                <h4 className="fw-bold text-primary mb-3">Lên đơn cho sản phẩm Pre-order</h4>
                                <p>
                                    Khi dạo quanh website, bạn sẽ dễ dàng nhận ra các sản phẩm đang nhận đặt trước thông qua nhãn <span className="badge bg-warning text-dark mx-1">Pre-order (Đặt trước)</span>.
                                </p>
                                <ul className="text-muted">
                                    <li className="mb-2">Vui lòng đọc kỹ thông tin trong phần mô tả: <strong>Ngày dự kiến hàng về</strong> và <strong>Số tiền cọc tối thiểu</strong>.</li>
                                    <li>Sau khi chọn số lượng, hãy bấm <strong>THÊM VÀO GIỎ</strong> hoặc <strong>MUA NGAY</strong>.</li>
                                </ul>
                            </div>
                        </Card.Body>
                    </Card>

                    {/* BƯỚC 2 */}
                    <Card className="border-0 shadow-sm mb-4">
                        <Card.Body className="p-4 d-flex">
                            <div className="me-4 d-none d-md-block">
                                <div className="bg-danger text-white rounded-circle d-flex align-items-center justify-content-center fs-3 fw-bold shadow" style={{ width: '70px', height: '70px' }}>
                                    2
                                </div>
                            </div>
                            <div>
                                <h4 className="fw-bold text-danger mb-3">Chọn mức Đặt Cọc & Thanh Toán</h4>
                                <p>Tại trang Thanh toán (Checkout), hệ thống sẽ tự động nhận diện giỏ hàng của bạn có chứa sản phẩm Pre-order và đưa ra 2 lựa chọn:</p>
                                <div className="bg-light p-3 rounded border mb-3">
                                    <p className="mb-2">🔘 <strong>Đặt cọc trước 1 phần:</strong> Bạn chỉ cần thanh toán trước một số tiền cọc nhỏ. Số tiền còn lại sẽ được thu (COD) khi hàng giao đến tay bạn.</p>
                                    <p className="mb-0">🔘 <strong>Thanh toán toàn bộ (100%):</strong> Bạn trả toàn bộ giá trị đơn hàng ngay lúc này và sẽ được <strong>miễn phí vận chuyển</strong> khi hàng về.</p>
                                </div>
                                <div className="alert alert-warning border-warning">
                                    <i className="bi bi-exclamation-triangle-fill me-2"></i>
                                    <strong>LƯU Ý QUAN TRỌNG:</strong> Mọi đơn hàng Pre-order đều bắt buộc phải thanh toán trước qua cổng <strong>VNPAY</strong>. Chúng tôi không hỗ trợ chọn COD toàn bộ cho bước tạo đơn Pre-order. Khoản cọc này sẽ không được hoàn lại nếu bạn đơn phương hủy đơn.
                                </div>
                            </div>
                        </Card.Body>
                    </Card>

                    {/* BƯỚC 3 */}
                    <Card className="border-0 shadow-sm mb-4">
                        <Card.Body className="p-4 d-flex">
                            <div className="me-4 d-none d-md-block">
                                <div className="bg-info text-white rounded-circle d-flex align-items-center justify-content-center fs-3 fw-bold shadow" style={{ width: '70px', height: '70px' }}>
                                    3
                                </div>
                            </div>
                            <div>
                                <h4 className="fw-bold text-info mb-3">Theo dõi đơn hàng & Chờ hàng về</h4>
                                <p>
                                    Ngay sau khi thanh toán VNPAY thành công, bạn sẽ nhận được một <strong>Email xác nhận đơn hàng</strong> từ JP Shuminatsu.
                                </p>
                                <p className="text-muted">
                                    Bạn có thể chủ động theo dõi tình trạng hàng hóa bất cứ lúc nào bằng cách truy cập vào mục <Link to="/my-orders" className="fw-bold text-decoration-none">Lịch sử đơn hàng</Link>. Trạng thái đơn của bạn lúc này sẽ là <span className="badge bg-info text-dark">Đã cọc</span>.
                                </p>
                            </div>
                        </Card.Body>
                    </Card>

                    {/* BƯỚC 4 */}
                    <Card className="border-0 shadow-sm mb-5">
                        <Card.Body className="p-4 d-flex">
                            <div className="me-4 d-none d-md-block">
                                <div className="bg-success text-white rounded-circle d-flex align-items-center justify-content-center fs-3 fw-bold shadow" style={{ width: '70px', height: '70px' }}>
                                    4
                                </div>
                            </div>
                            <div>
                                <h4 className="fw-bold text-success mb-3">Hàng về tay & Hoàn tất thanh toán</h4>
                                <p>Khi kiện hàng từ Nhật Bản hạ cánh an toàn tại kho của JP Shuminatsu, chúng tôi sẽ lập tức đóng gói hộp carton siêu cứng và bọc chống sốc cẩn thận để gửi đến bạn.</p>
                                <ul className="text-muted">
                                    <li className="mb-2"><strong>Nếu bạn đã Thanh toán toàn bộ (100%):</strong> Bạn không cần làm gì thêm, chỉ việc háo hức chờ Shipper gọi điện nhận hàng.</li>
                                    <li><strong>Nếu bạn chọn Đặt cọc 1 phần:</strong> Khi Shipper giao hàng đến, bạn chỉ cần thanh toán nốt phần <strong>Số tiền còn lại (COD)</strong> cho Shipper là xong. Khách hàng có thể kiểm tra số tiền COD cần chuẩn bị trong hóa đơn PDF hoặc mục Chi tiết đơn hàng.</li>
                                </ul>
                                <p className="mt-3 fw-bold text-success"><i className="bi bi-box2-heart me-2"></i>Chúc bạn có những trải nghiệm mua sắm tuyệt vời tại Shuminatsu!</p>
                            </div>
                        </Card.Body>
                    </Card>

                    <div className="text-center">
                        <Link to="/" className="btn btn-primary btn-lg px-5 py-3 fw-bold rounded-pill shadow">
                            BẮT ĐẦU MUA SẮM NGAY
                        </Link>
                    </div>
                </Col>
            </Row>
        </Container>
    );
};

export default PreorderGuidePage;