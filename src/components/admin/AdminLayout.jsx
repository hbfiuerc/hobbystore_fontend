import AdminSidebar from './AdminSidebar';

const AdminLayout = ({ children }) => {
    return (
        <div className="d-flex">
            {/* Cột Trái: Sidebar cố định */}
            <AdminSidebar />
            
            {/* Cột Phải: Nội dung thay đổi (Dashboard, Product...) */}
            <div className="flex-grow-1 bg-light p-4" style={{ height: '100vh', overflowY: 'auto' }}>
                {children}
            </div>
        </div>
    );
};

export default AdminLayout;