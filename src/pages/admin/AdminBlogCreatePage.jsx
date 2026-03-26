import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { Form, Button, Card, Spinner } from 'react-bootstrap';
import { toast } from 'react-toastify';
import api from '../../services/api';
import AdminLayout from "../../components/admin/AdminLayout";

const AdminBlogCreatePage = () => {
    const { id } = useParams(); // Lấy ID trên thanh URL nếu đang ở chế độ Sửa
    const navigate = useNavigate();
    
    const [title, setTitle] = useState('');
    const [prompt, setPrompt] = useState('');
    const [content, setContent] = useState('');
    const [isLoadingAI, setIsLoadingAI] = useState(false);

    // KIỂM TRA: Nếu có ID -> Đây là chế độ Sửa -> Gọi API lấy bài cũ đổ vào Form
    useEffect(() => {
        if (id) {
            const fetchBlog = async () => {
                try {
                    const res = await api.get(`/blogs/${id}`);
                    setTitle(res.data.title);
                    setContent(res.data.content);
                } catch (error) {
                    toast.error("Không tìm thấy bài viết!");
                }
            };
            fetchBlog();
        }
    }, [id]);

    const handleGenerateAI = async () => {
        if (!prompt) return toast.warning("Vui lòng nhập chủ đề cho AI!");
        setIsLoadingAI(true);
        try {
            const res = await api.post('/blogs/generate', { prompt: prompt });
            setContent(res.data.content); 
            toast.success("AI đã viết xong!");
        } catch (error) {
            toast.error("Lỗi AI!");
        }
        setIsLoadingAI(false);
    };

    const handleSave = async (isPublishedStatus) => { 
        try {
            const blogData = { 
                title: title, 
                content: content, 
                published: isPublishedStatus 
            };
            
            if (id) blogData.id = id; 

            await api.post('/blogs', blogData);
            toast.success(isPublishedStatus ? "Đã xuất bản bài viết!" : "Đã lưu nháp!");
            navigate('/admin/blogs');
        } catch (error) {
            toast.error("Lỗi khi lưu bài!");
        }
    };

    return (
        <AdminLayout>
        <Card className="p-4 shadow-sm border-0">
            <h4 className="mb-4 fw-bold text-primary">
                {id ? <><i className="bi bi-pencil-square me-2"></i>Sửa Bài Viết</> : <><i className="bi bi-plus-circle me-2"></i>Viết Blog Mới</>}
            </h4>
            
            <Form.Group className="mb-3">
                <Form.Label className="fw-semibold">Tiêu đề bài viết</Form.Label>
                <Form.Control value={title} onChange={(e) => setTitle(e.target.value)} />
            </Form.Group>

            <div className="p-3 mb-4 bg-light border rounded">
                <Form.Label className="fw-bold text-primary"><i className="bi bi-robot me-2"></i>Trợ lý AI</Form.Label>
                <div className="d-flex gap-2">
                    <Form.Control 
                        placeholder="Nhập yêu cầu để AI viết bài..." 
                        value={prompt} onChange={(e) => setPrompt(e.target.value)} 
                    />
                    <Button variant="primary" onClick={handleGenerateAI} disabled={isLoadingAI}>
                        {isLoadingAI ? <Spinner size="sm" /> : 'Tạo Content'}
                    </Button>
                </div>
            </div>

            <Form.Group className="mb-4">
                <Form.Label className="fw-semibold">Nội dung</Form.Label>
                <ReactQuill theme="snow" value={content} onChange={setContent} style={{ height: '300px', marginBottom: '50px' }} />
            </Form.Group>

            <div className="d-flex justify-content-end gap-2 mt-4">
                <Button variant="secondary" onClick={() => handleSave(false)}>Lưu Bản Nháp</Button>
                <Button variant="success" onClick={() => handleSave(true)}>
                    <i className="bi bi-globe me-2"></i>Đăng Bài Xuất Bản
                </Button>
            </div>
        </Card>
        </AdminLayout>
    );
};
export default AdminBlogCreatePage;