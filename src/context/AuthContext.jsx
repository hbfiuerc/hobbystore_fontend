import { createContext, useState, useEffect } from 'react';


export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    
    useEffect(() => {
        const token = localStorage.getItem('token');
        const username = localStorage.getItem('username');
        const rolesString = localStorage.getItem('roles');
        if (token && username) {
            let roles = [];
            try {
                roles = rolesString ? JSON.parse(rolesString) : [];
            } catch (e) {
                console.error("Lỗi parse roles:", e);
            }
            setUser({ username, token, roles });
        }setLoading(false);
    }, []);

    const login = (token, username, roles = []) => {
        localStorage.setItem('token', token);
        localStorage.setItem('username', username);
        localStorage.setItem('roles', JSON.stringify(roles));
        setUser({ token, username, roles });
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        localStorage.removeItem('roles'); 
        setUser(null);
        window.location.href = "/login";
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};