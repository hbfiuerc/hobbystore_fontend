import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="bg-dark text-light pt-5 pb-4 mt-auto border-top border-secondary border-3">
            <Container>
                <Row className="g-4 mb-4">
                    
                    <Col lg={4} md={6}>
                        <h4 className="fw-bold mb-3 text-white">🇯🇵 JP Shuminatsu</h4>
                        <p className="text-secondary small mb-4 pe-lg-4">
                            Hệ thống bán lẻ và nhận đặt trước (Pre-order) Mô hình, Anime Figure, Nendoroid, và Gunpla chính hãng trực tiếp từ Nhật Bản. Cam kết đóng gói siêu tốc và an toàn.
                        </p>
                        <ul className="list-unstyled mb-0 text-secondary small">
                            <li className="mb-2"><i className="bi bi-geo-alt-fill text-primary me-2"></i>Nhổn, P. Minh Khai, Q. Bắc Từ Liêm, Hà Nội</li>
                            <li className="mb-2"><i className="bi bi-telephone-fill text-primary me-2"></i>Hotline: 0988.917.360 (9h00 - 21h00)</li>
                            <li><i className="bi bi-envelope-fill text-primary me-2"></i>Email: cskh@shuminatsu.vn</li>
                        </ul>
                    </Col>

                    
                    <Col lg={3} md={6}>
                        <h5 className="fw-bold mb-3 text-white">Hỗ trợ khách hàng</h5>
                        <ul className="list-unstyled mb-0">
                            <li className="mb-2"><Link to="/huong-dan-pre-order" className="text-secondary text-decoration-none footer-link">Hướng dẫn Pre-order</Link></li>
                            <li className="mb-2"><Link to="#" className="text-secondary text-decoration-none footer-link">Chính sách vận chuyển</Link></li>
                            <li className="mb-2"><Link to="#" className="text-secondary text-decoration-none footer-link">Chính sách đổi trả & bảo hành</Link></li>
                            <li className="mb-2"><Link to="#" className="text-secondary text-decoration-none footer-link">Bảo mật thông tin</Link></li>
                            <li><Link to="#" className="text-secondary text-decoration-none footer-link">Câu hỏi thường gặp (FAQ)</Link></li>
                        </ul>
                    </Col>

                    
                    <Col lg={2} md={6}>
                        <h5 className="fw-bold mb-3 text-white">Tài khoản</h5>
                        <ul className="list-unstyled mb-0">
                            <li className="mb-2"><Link to="/login" className="text-secondary text-decoration-none footer-link">Đăng nhập / Đăng ký</Link></li>
                            <li className="mb-2"><Link to="/profile" className="text-secondary text-decoration-none footer-link">Hồ sơ cá nhân</Link></li>
                            <li className="mb-2"><Link to="/my-orders" className="text-secondary text-decoration-none footer-link">Lịch sử đơn hàng</Link></li>
                            <li className="mb-2"><Link to="/wishlist" className="text-secondary text-decoration-none footer-link">Sản phẩm yêu thích</Link></li>
                            <li><Link to="/my-addresses" className="text-secondary text-decoration-none footer-link">Sổ địa chỉ</Link></li>
                        </ul>
                    </Col>

                    
                    <Col lg={3} md={6}>
                        <h5 className="fw-bold mb-3 text-white">Kết nối với chúng tôi</h5>
                        <div className="d-flex gap-3 mb-4">
                            <a href="https://www.facebook.com/share/1RrLEGVjKs/" className="text-light bg-secondary bg-opacity-25 p-2 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}><i className="bi bi-facebook"></i></a>
                            <a href="https://www.instagram.com/ngxt04?igsh=MTl4dncwMnhqdWtkMQ==" className="text-light bg-secondary bg-opacity-25 p-2 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}><i className="bi bi-instagram"></i></a>
                            <a href="#" className="text-light bg-secondary bg-opacity-25 p-2 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}><i className="bi bi-youtube"></i></a>
                        </div>
                        
                        <h5 className="fw-bold mb-3 text-white fs-6">Phương thức thanh toán</h5>
                        <div className="d-flex gap-2">
                            
                            <span className="badge bg-secondary p-2 border border-secondary text-light">VNPay</span>
                            <span className="badge bg-secondary p-2 border border-secondary text-light">COD</span>
                            <span className="badge bg-secondary p-2 border border-secondary text-light">ATM</span>
                        </div>
                    </Col>
                </Row>
            </Container>

            
            <div className="border-top border-secondary pt-3 text-center">
                <Container>
                    <p className="text-secondary small mb-0">
                        &copy; {new Date().getFullYear()} Shuminatsu - Bản quyền thuộc về Nguyễn Xuân Tùng. Mọi hình ảnh và logo thương hiệu đều thuộc bản quyền của nhà sản xuất.
                    </p>
                </Container>
            </div>
            
            
            <style jsx="true">{`
                .footer-link:hover {
                    color: #fff !important;
                    text-decoration: underline !important;
                }
            `}</style>
        </footer>
    );
};

export default Footer;