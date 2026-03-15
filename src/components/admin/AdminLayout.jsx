import React, { useEffect, useState } from 'react';
import { Toast, ToastContainer, Badge, Offcanvas, Button } from 'react-bootstrap';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import AdminSidebar from './AdminSidebar';

const AdminLayout = ({ children }) => {
    // ĐỌC DỮ LIỆU CŨ TỪ BỘ NHỚ KHI VỪA MỞ TRANG
    const [notifications, setNotifications] = useState(() => {
        try {
            const saved = localStorage.getItem('admin_notifications');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            return [];
        }
    });
    
    const [activeToasts, setActiveToasts] = useState([]);
    const [showPanel, setShowPanel] = useState(false);

    // GHI LẠI VÀO BỘ NHỚ MỖI KHI CÓ THÔNG BÁO MỚI
    useEffect(() => {
        localStorage.setItem('admin_notifications', JSON.stringify(notifications));
    }, [notifications]);

    useEffect(() => {
        const stompClient = new Client({
            webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
            onConnect: () => {
                console.log("WebSocket Connected!");
                stompClient.subscribe('/topic/admin-notifications', (message) => {
                    if (message.body) {
                        const data = JSON.parse(message.body);
                        
                        // Cập nhật state (sẽ tự động trigger useEffect số 2 để lưu local)
                        setNotifications(prev => [data, ...prev]);
                        setActiveToasts(prev => [data, ...prev]);
                    }
                });
            },
        });

        stompClient.activate();
        return () => {
            if (stompClient) stompClient.deactivate();
        };
    }, []);

    const removeToast = (idxToRemove) => {
        setActiveToasts(activeToasts.filter((_, idx) => idx !== idxToRemove));
    };

    // Hàm dọn dẹp bộ nhớ
    const clearAllNotifications = () => {
        setNotifications([]);
        localStorage.removeItem('admin_notifications');
    };

    return (
        <div className="d-flex" style={{ height: '100vh', overflow: 'hidden' }}>
            <AdminSidebar />
            
            <div className="flex-grow-1 d-flex flex-column bg-light">
                <div className="bg-white px-4 py-3 shadow-sm d-flex justify-content-end align-items-center border-bottom" style={{ zIndex: 10 }}>
                    <Button variant="light" className="position-relative p-2 rounded-circle border" onClick={() => setShowPanel(true)}>
                        <i className="bi bi-bell fs-5 text-dark"></i>
                        {notifications.length > 0 && (
                            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                                {notifications.length}
                            </span>
                        )}
                    </Button>
                </div>

                {/* NỘI DUNG TRANG */}
                <div className="p-4 flex-grow-1" style={{ overflowY: 'auto' }}>
                    {children}
                </div>

                {/* POP-UP GÓC MÀN HÌNH (Ẩn sau 10s) */}
                <ToastContainer position="bottom-end" className="p-4" style={{ zIndex: 9999, position: 'fixed' }}>
                    {activeToasts.map((note, idx) => (
                        <Toast 
                            key={idx} 
                            onClose={() => removeToast(idx)} 
                            delay={10000} autohide 
                            className="mb-3 shadow-lg border-0"
                        >
                            <Toast.Header className="bg-primary text-white">
                                <strong className="me-auto"><i className="bi bi-bag-check-fill me-2"></i>ĐƠN MỚI #{note.orderId}</strong>
                            </Toast.Header>
                            <Toast.Body className="bg-white text-dark rounded-bottom fw-bold">
                                💰 {(note.total || 0).toLocaleString()} đ - {note.method}
                            </Toast.Body>
                        </Toast>
                    ))}
                </ToastContainer>

                {/* MENU TRƯỢT LỊCH SỬ THÔNG BÁO */}
                <Offcanvas show={showPanel} onHide={() => setShowPanel(false)} placement="end">
                    <Offcanvas.Header closeButton className="border-bottom bg-light">
                        <Offcanvas.Title className="fw-bold d-flex align-items-center w-100 justify-content-between">
                            <div><i className="bi bi-bell-fill text-warning me-2"></i> Thông báo</div>
                            {notifications.length > 0 && (
                                <Button variant="outline-danger" size="sm" onClick={clearAllNotifications}>Xóa tất cả</Button>
                            )}
                        </Offcanvas.Title>
                    </Offcanvas.Header>
                    <Offcanvas.Body className="p-0">
                        {notifications.length === 0 ? (
                            <div className="text-center p-5 text-muted">
                                <i className="bi bi-inbox fs-1 d-block mb-3"></i>
                                Chưa có thông báo nào.
                            </div>
                        ) : (
                            <div className="list-group list-group-flush">
                                {notifications.map((note, idx) => (
                                    <div key={idx} className="list-group-item list-group-item-action p-3 border-bottom">
                                        <div className="d-flex justify-content-between align-items-center mb-1">
                                            <strong className="text-primary fs-6">Đơn hàng #{note.orderId}</strong>
                                            <small className="text-muted">{note.time ? note.time.substring(0, 8) : 'Vừa xong'}</small>
                                        </div>
                                        <p className="mb-1 text-dark fw-bold">Trị giá: <span className="text-danger">{(note.total || 0).toLocaleString()} đ</span></p>
                                        <div>
                                            {note.isPaid ? (
                                                <Badge bg="success" className="p-2 w-100"><i className="bi bi-check-circle me-1"></i> Đã thanh toán ({note.method})</Badge>
                                            ) : (
                                                <Badge bg="warning" text="dark" className="p-2 w-100"><i className="bi bi-hourglass-split me-1"></i> Chờ thu tiền ({note.method})</Badge>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Offcanvas.Body>
                </Offcanvas>
            </div>
        </div>
    );
};

export default AdminLayout;