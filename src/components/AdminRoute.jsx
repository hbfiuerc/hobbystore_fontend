import { useContext, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Spinner, Container } from 'react-bootstrap';
import { toast } from 'react-toastify';

const AdminRoute = ({ children }) => {
    const { user, loading } = useContext(AuthContext);
    const [isChecking, setIsChecking] = useState(true);

    const checkIsAdmin = (userObj) => {
        if (!userObj) return false;

        console.log("DỮ LIỆU USER ĐANG CHECK:", userObj);

        const rolesData = userObj.roles || userObj.authorities || userObj.role || [];

        if (typeof rolesData === 'string') {
            return rolesData.includes('ADMIN') || rolesData.includes('STAFF');
        }

        if (Array.isArray(rolesData)) {
            return rolesData.some(r => {
                if (typeof r === 'string') {
                    return r.includes('ADMIN') || r.includes('STAFF');
                }
                if (typeof r === 'object' && r !== null) {
                    const roleName = r.name || r.authority || r.roleName || '';
                    return roleName.includes('ADMIN') || roleName.includes('STAFF');
                }
                return false;
            });
        }
        
        return false;
    };

    const isAdminOrStaff = checkIsAdmin(user);

    useEffect(() => {
        if (!loading) {
            const timer = setTimeout(() => {
                setIsChecking(false);
                
                if (!user) {
                    toast.warning("Vui lòng đăng nhập để tiếp tục!");
                } else if (!isAdminOrStaff) {
                    toast.error("Bạn không có quyền truy cập vào trang Quản trị!");
                }
            }, 300);
            
            return () => clearTimeout(timer);
        }
    }, [user, loading, isAdminOrStaff]);

    if (loading || isChecking) {
        return (
            <Container className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
                <Spinner animation="border" variant="primary" />
            </Container>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (!isAdminOrStaff) {
        return <Navigate to="/" replace />;
    }

    return children;
};

export default AdminRoute;