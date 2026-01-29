// src/components/Auth/Login.js
import { useState, useContext } from "react";
import axios from "axios";
import { AuthContext } from "./AuthContext";
import { useNavigate } from "react-router-dom";
import "../../styles/Auths/login.css";

const Login = () => {
    const { loginUser } = useContext(AuthContext);
    const navigate = useNavigate();

    const [form, setForm] = useState({ email: "", password: "" });
    const [message, setMessage] = useState("");

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post(
                "http://localhost:6565/api/auth/login",
                form
            );

            const { token, user } = res.data.data;

            if (token) {
                localStorage.setItem("token", token);
                localStorage.setItem("user", JSON.stringify(user));
                loginUser(user, token);
                navigate("/inspec_admin_dashboard");
            }
        } catch (err) {
            setMessage(err.response?.data?.message || "Login failed");
        }
    };

    return (
        <div className="login-page">
            <div className="login-overlay"></div>

            <div className="login-card">
                <h2 className="login-title">Welcome Back</h2>
                <p className="login-subtitle">
                    Sign in to continue
                </p>

                <form onSubmit={handleSubmit} className="login-form">
                    <input
                        name="email"
                        type="email"
                        placeholder="Email Address"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="password"
                        type="password"
                        placeholder="Password"
                        value={form.password}
                        onChange={handleChange}
                        required
                    />

                    <button type="submit">Login</button>
                </form>

                {message && <p className="login-message">{message}</p>}
            </div>
        </div>
    );
};

export default Login;
