// src/context/AuthContext.js
import { createContext, useState, useEffect, useContext } from "react";
import axios from "axios";

// ✅ Create AuthContext
export const AuthContext = createContext();

// ✅ AuthProvider component
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(
        JSON.parse(localStorage.getItem("user")) || null
    );
    const [token, setToken] = useState(localStorage.getItem("token") || null);
    const [authStatus, setAuthStatus] = useState({ message: "", success: null }); // structured feedback
    const [loading, setLoading] = useState(true); // loading state for initial load

    // 🔄 Sync localStorage whenever user or token changes
    useEffect(() => {
        if (token) localStorage.setItem("token", token);
        else localStorage.removeItem("token");

        if (user) localStorage.setItem("user", JSON.stringify(user));
        else localStorage.removeItem("user");

        setLoading(false); // done loading after checking localStorage
    }, [token, user]);

    // ✅ Login helper: stores user/token and provides feedback
    const loginUser = (userData, token) => {
        setUser(userData);
        setToken(token);
        setAuthStatus({ message: "Login successful!", success: true });
    };

    // ✅ Logout helper: clears user/token, optionally notifies backend, provides feedback
    const logoutUser = async () => {
        try {
            if (token) {
                await axios.post(
                    "http://localhost:6565/api/auth/logout",
                    {},
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );
            }
            setAuthStatus({ message: "Logged out successfully", success: true });
        } catch (error) {
            console.error("Logout request failed:", error);
            setAuthStatus({
                message: "Logout failed. Try again later",
                success: false,
            });
        } finally {
            setUser(null);
            setToken(null);
            localStorage.removeItem("token");
            localStorage.removeItem("user");
        }
    };

    // ✅ Helper to clear auth messages
    const clearAuthStatus = () => setAuthStatus({ message: "", success: null });

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                authStatus,
                loginUser,
                logoutUser,
                clearAuthStatus,
                loading, // expose loading for ProtectedRoute
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// ✅ Custom hook to use AuthContext
export const useAuth = () => useContext(AuthContext);
