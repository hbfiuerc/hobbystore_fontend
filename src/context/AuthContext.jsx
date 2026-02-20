import { createContext, useState, useEffect } from 'react';

// 1. Tạo Context
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null); // null = chưa đăng nhập

    // 2. Check xem đã có token trong LocalStorage chưa khi F5 lại trang
    useEffect(() => {
        const token = localStorage.getItem('token');
        const username = localStorage.getItem('username');
        if (token && username) {
            setUser({ username, token });
        }
    }, []);

    // 3. Hàm Đăng nhập (Lưu token)
    const login = (token, username) => {
        localStorage.setItem('token', token);
        localStorage.setItem('username', username);
        setUser({ token, username });
    };

    // 4. Hàm Đăng xuất (Xóa token)
    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        setUser(null);
        // Có thể redirect về trang chủ nếu cần
        window.location.href = "/login";
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};