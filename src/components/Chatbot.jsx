import { useState, useRef, useEffect } from 'react';
import { Card, Button, Form, InputGroup, Spinner } from 'react-bootstrap';
import { useLocation } from 'react-router-dom';
import api from '../services/api'; // 1. NHỚ IMPORT API Ở ĐÂY NHÉ

const ANIME_AVATAR_URL = "https://image.pngaaa.com/429/5588429-middle.png"; 

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { sender: 'bot', text: 'Konnichiwa! Mình là trợ lý AI của JP Hobby. Mình có thể giúp gì cho bạn?' }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);
    const location = useLocation();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    if (location.pathname.startsWith('/admin')) {
        return null;
    }

    // 2. HÀM XỬ LÝ GỬI TIN NHẮN ĐÃ ĐƯỢC LẮP NÃO AI THẬT 👇
    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = input.trim();
        // Hiển thị tin nhắn của user lên màn hình
        setMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
        setInput('');
        setIsTyping(true); // Bật hiệu ứng "AI đang gõ chữ..."

        try {
            // Gọi API xuống Spring Boot
            const response = await api.post('/chat', { message: userMsg });
            
            // Lấy câu trả lời từ biến "reply" mà Backend trả về
            const botReply = response.data.reply;
            
            // Thêm câu trả lời của AI vào giao diện
            setMessages(prev => [...prev, { sender: 'bot', text: botReply }]);
        } catch (error) {
            console.error("Lỗi gọi Chatbot API:", error);
            // Bắt lỗi nếu API tèo
            setMessages(prev => [...prev, { sender: 'bot', text: 'Gomen nasai! 🙇‍♀️ Mình đang bị lỗi kết nối với máy chủ, bạn thông cảm thử lại sau nhé!' }]);
        } finally {
            setIsTyping(false); // Tắt hiệu ứng gõ chữ
        }
    };
    // 👆 -------------------------------------------------- 👆

    return (
        <>
            {/* 1. NÚT MỞ CHAT (ẢNH ANIME) */}
            {!isOpen && (
                <div 
                    className="position-fixed shadow-lg d-flex align-items-center justify-content-center"
                    style={{ 
                        bottom: '30px', 
                        right: '30px', 
                        width: '80px', 
                        height: '80px', 
                        zIndex: 1050, 
                        transition: 'transform 0.3s',
                        cursor: 'pointer',
                    }}
                    onClick={() => setIsOpen(true)}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1) translateY(-10px)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1) translateY(0)'}
                >
                    <img 
                        src={ANIME_AVATAR_URL}
                        alt="AI Assistant"
                        style={{ 
                            width: '100%', 
                            height: '100%', 
                            objectFit: 'contain',
                            filter: 'drop-shadow(0px 4px 6px rgba(0,0,0,0.3))'
                        }}
                    />
                </div>
            )}

            {/* 2. CỬA SỔ CHAT */}
            {isOpen && (
                <Card 
                    className="position-fixed shadow-lg border-0 rounded-4 overflow-hidden" 
                    style={{ bottom: '30px', right: '30px', width: '380px', height: '600px', zIndex: 1050, display: 'flex', flexDirection: 'column', animation: 'fadeIn 0.3s ease-in-out' }}
                >
                    <Card.Header className="bg-dark text-white d-flex justify-content-between align-items-center py-3 border-0">
                        <div className="fw-bold d-flex align-items-center">
                            <img 
                                src={ANIME_AVATAR_URL} 
                                alt="Bot" 
                                className="me-2"
                                style={{ width: '30px', height: '30px', objectFit: 'contain' }}
                            />
                            <span>Trợ lý AI JP Hobby</span>
                        </div>
                        <Button 
                            variant="link" 
                            className="text-white p-0 text-decoration-none fs-5" 
                            onClick={() => setIsOpen(false)}
                            style={{ cursor: 'pointer' }}
                        >
                            ❌
                        </Button>
                    </Card.Header>

                    <Card.Body className="overflow-auto bg-light p-3" style={{ flex: 1 }}>
                        {messages.map((msg, index) => (
                            <div key={index} className={`d-flex mb-3 ${msg.sender === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
                                {msg.sender === 'bot' && (
                                    <div className="d-flex align-items-center justify-content-center me-2 flex-shrink-0" style={{width: '35px', height: '35px'}}>
                                        <img src={ANIME_AVATAR_URL} alt="Bot Avatar" style={{width: '100%', height: '100%', objectFit: 'contain'}} />
                                    </div>
                                )}
                                <div 
                                    className={`p-3 rounded-4 ${msg.sender === 'user' ? 'bg-primary text-white rounded-bottom-end-0' : 'bg-white border rounded-bottom-start-0'}`}
                                    style={{ maxWidth: '75%', fontSize: '0.95rem', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', whiteSpace: 'pre-wrap' }}
                                >
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        
                        {isTyping && (
                            <div className="d-flex justify-content-start mb-3 align-items-end">
                                <div className="d-flex align-items-center justify-content-center me-2 flex-shrink-0" style={{width: '35px', height: '35px'}}>
                                    <img src={ANIME_AVATAR_URL} alt="Bot Avatar" style={{width: '100%', height: '100%', objectFit: 'contain'}} />
                                </div>
                                <div className="bg-white border p-3 rounded-4 rounded-bottom-start-0" style={{ maxWidth: '75%' }}>
                                    <Spinner animation="grow" size="sm" className="text-primary me-1" />
                                    <Spinner animation="grow" size="sm" className="text-primary me-1" style={{ animationDelay: '0.2s' }} />
                                    <Spinner animation="grow" size="sm" className="text-primary" style={{ animationDelay: '0.4s' }} />
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </Card.Body>

                    <Card.Footer className="bg-white border-top p-3">
                        <Form onSubmit={handleSend}>
                            <InputGroup>
                                <Form.Control 
                                    type="text" 
                                    placeholder="Hỏi về sản phẩm..." 
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    disabled={isTyping}
                                    className="rounded-pill rounded-end-0 bg-light border-0 px-4"
                                    style={{ boxShadow: 'none' }}
                                />
                                <Button 
                                    type="submit" 
                                    variant="dark" 
                                    className="rounded-pill rounded-start-0 px-3 fw-bold"
                                    disabled={isTyping || !input.trim()}
                                >
                                    Gửi ✈️
                                </Button>
                            </InputGroup>
                        </Form>
                    </Card.Footer>
                </Card>
            )}
            
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </>
    );
};

export default Chatbot;