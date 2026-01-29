import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../../styles/Auths/register.css";

const Register = () => {
    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        address: "",
        password: "",
        role: "client",
        licenseNumber: "",
    });

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (form.role === "inspector" && !form.licenseNumber) {
            setMessage("License Number is required for inspectors");
            return;
        }

        if ((form.role === "inspector" || form.role === "admin") && !form.password) {
            setMessage("Password is required for inspectors and admins");
            return;
        }

        setLoading(true);
        setMessage("");

        try {
            const token = localStorage.getItem("token");

            const payload = { ...form };
            if (form.role === "client") delete payload.password;

            const res = await axios.post(
                "http://localhost:6565/api/auth/createcnewcli",
                payload,
                {
                    headers: token
                        ? { Authorization: `Bearer ${token}` }
                        : {},
                }
            );

            setMessage(res.data.message || "Registration successful!");

            setForm({
                name: "",
                email: "",
                phone: "",
                address: "",
                password: "",
                role: "client",
                licenseNumber: "",
            });

            setTimeout(() => navigate("/clients"), 1000);
        } catch (err) {
            setMessage(err.response?.data?.message || "Error registering");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-container">
            <div className="register-card">

                {/* ✅ BACK BUTTON */}
                <button
                    className="back-btn"
                    onClick={() => navigate("/inspec_admin_dashboard")}
                >
                    ← Back to Dashboard
                </button>

                <h2 className="register-title">Register</h2>

                <form className="register-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Name</label>
                        <input
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Phone</label>
                        <input
                            type="text"
                            name="phone"
                            value={form.phone}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {(form.role === "inspector" || form.role === "admin") && (
                        <div className="form-group">
                            <label>Password</label>
                            <input
                                type="password"
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <label>Role</label>
                        <select name="role" value={form.role} onChange={handleChange}>
                            <option value="client">Client</option>
                            <option value="inspector">Inspector</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>

                    {form.role === "inspector" && (
                        <div className="form-group">
                            <label>License Number</label>
                            <input
                                type="text"
                                name="licenseNumber"
                                value={form.licenseNumber}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    )}

                    <button type="submit" className="register-btn" disabled={loading}>
                        {loading ? "Registering..." : "Register"}
                    </button>
                </form>

                {message && <p className="register-message">{message}</p>}
            </div>
        </div>
    );
};

export default Register;
