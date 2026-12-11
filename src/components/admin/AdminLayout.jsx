import React, { useEffect, useState } from 'react';
import { Toast, ToastContainer, Badge, Offcanvas, Button } from 'react-bootstrap';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import AdminSidebar from './AdminSidebar';

const AdminLayout = ({ children }) => {
    const [notifications, setNotifications] = useState(() => {
        try {
            const saved = localStorage.getItem('admin_notifications');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });
    
    const [activeToasts, setActiveToasts] = useState([]);
    const [showPanel, setShowPanel] = useState(false);

    useEffect(() => {
        localStorage.setItem('admin_notifications', JSON.stringify(notifications));
    }, [notifications]);

    useEffect(() => {
        const stompClient = new Client({
            webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
            connectHeaders: {
                Authorization: `Bearer ${localStorage.getItem('token') || ''}`
            },
            onConnect: () => {
                console.log("WebSocket Connected!");
                stompClient.subscribe('/topic/admin-notifications', (message) => {
                    if (message.body) {
                        const data = JSON.parse(message.body);
                        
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
                        <i className="bi bi-bell-fill fs-5 text-secondary"></i>
                        {notifications.length > 0 && (
                            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger border border-light">
                                {notifications.length}
                            </span>
                        )}
                    </Button>
                </div>

                <div className="p-4 flex-grow-1" style={{ overflowY: 'auto' }}>
                    {children}
                </div>

                <ToastContainer position="bottom-end" className="p-4" style={{ zIndex: 9999, position: 'fixed' }}>
                    {activeToasts.map((note, idx) => (
                        <Toast 
                            key={idx} 
                            onClose={() => removeToast(idx)} 
                            delay={10000} autohide 
                            className="mb-3 shadow-lg border-0"
                        >
                            <Toast.Header className="bg-primary text-white border-0">
                                <strong className="me-auto">
                                    <i className="bi bi-cart-check-fill me-2 fs-5"></i>
                                    ĐƠN MỚI #{note.orderId}
                                </strong>
                            </Toast.Header>
                            <Toast.Body className="bg-white text-dark rounded-bottom fw-bold fs-6">
                                <i className="bi bi-cash-coin text-success me-2"></i>
                                {(note.total || 0).toLocaleString()} đ - <span className="text-secondary">{note.method}</span>
                            </Toast.Body>
                        </Toast>
                    ))}
                </ToastContainer>

                <Offcanvas show={showPanel} onHide={() => setShowPanel(false)} placement="end" className="shadow">
                    <Offcanvas.Header closeButton className="border-bottom bg-light">
                        <Offcanvas.Title className="fw-bold d-flex align-items-center w-100 justify-content-between">
                            <div><i className="bi bi-bell-fill text-warning me-2 fs-4"></i> Thông báo</div>
                            {notifications.length > 0 && (
                                <Button variant="outline-danger" size="sm" onClick={clearAllNotifications} className="d-flex align-items-center">
                                    <i className="bi bi-trash-fill me-1"></i> Xóa tất cả
                                </Button>
                            )}
                        </Offcanvas.Title>
                    </Offcanvas.Header>
                    <Offcanvas.Body className="p-0 bg-light">
                        {notifications.length === 0 ? (
                            <div className="text-center p-5 text-muted h-100 d-flex flex-column justify-content-center">
                                <i className="bi bi-inbox fs-1 d-block mb-3 text-secondary opacity-50"></i>
                                <h5>Chưa có thông báo nào.</h5>
                            </div>
                        ) : (
                            <div className="list-group list-group-flush">
                                {notifications.map((note, idx) => (
                                    <div key={idx} className="list-group-item list-group-item-action p-3 border-bottom border-light">
                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                            <strong className="text-primary fs-6">Đơn hàng #{note.orderId}</strong>
                                            <small className="text-muted"><i className="bi bi-clock me-1"></i>{note.time ? note.time.substring(0, 8) : 'Vừa xong'}</small>
                                        </div>
                                        <p className="mb-2 text-dark fw-bold">
                                            Trị giá: <span className="text-danger">{(note.total || 0).toLocaleString()} đ</span>
                                        </p>
                                        <div>
                                            {note.isPaid ? (
                                                <Badge bg="success" className="p-2 w-100 fs-6 fw-normal text-start">
                                                    <i className="bi bi-check-circle-fill me-2"></i> Đã thanh toán ({note.method})
                                                </Badge>
                                            ) : (
                                                <Badge bg="warning" text="dark" className="p-2 w-100 fs-6 fw-normal text-start">
                                                    <i className="bi bi-hourglass-split me-2"></i> Chờ thu tiền ({note.method})
                                                </Badge>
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
