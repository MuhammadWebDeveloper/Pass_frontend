import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/allclients.css";

const AllClients = () => {
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        fetchClients();
    }, []);

    const fetchClients = async () => {
        try {
            const token = localStorage.getItem("token");

            const res = await axios.get(
                "http://localhost:6565/api/auth/allclients",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data =
                Array.isArray(res.data)
                    ? res.data
                    : res.data?.data
                        ? res.data.data
                        : res.data?.clients
                            ? res.data.clients
                            : [];

            setClients(data);
        } catch (err) {
            setError("Failed to load clients");
        } finally {
            setLoading(false);
        }
    };

    /* ===============================
       DELETE CLIENT
    ================================ */
    const handleDelete = async (clientId) => {
        if (!window.confirm("Are you sure you want to delete this client?")) return;

        try {
            const token = localStorage.getItem("token");

            await axios.delete(
                `http://localhost:6565/api/auth/remclients/${clientId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            // Remove client from UI
            setClients((prev) => prev.filter((c) => c._id !== clientId));
        } catch (err) {
            alert("Failed to delete client");
        }
    };

    /* ===============================
       UPDATE CLIENT
    ================================ */
    // const handleEdit = (clientId) => {
    //     navigate(`/clients/edit/${clientId}`);
    // };

    /* ===============================
       START INSPECTION
    ================================ */
    const handleStartInspection = (clientId) => {
        navigate(`/inspection/start/${clientId}`);
    };

    if (loading) return <div className="clients-loading">Loading clients...</div>;
    if (error) return <div className="clients-error">{error}</div>;

    return (
        <div className="clients-container">
            <div className="clients-header">
                <div className="clients-header-left">
                    <button
                        className="back-btn"
                        onClick={() => navigate("/inspec_admin_dashboard")}
                    >
                        ← Back
                    </button>
                    <h2>Clients</h2>
                </div>

                <button
                    className="add-client-btn"
                    onClick={() => navigate("/register")}
                >
                    + Add Client
                </button>
            </div>

            {clients.length === 0 ? (
                <p className="no-clients">No clients found</p>
            ) : (
                <div className="clients-table-wrapper">
                    <table className="clients-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Created At</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {clients.map((client) => (
                                <tr key={client._id}>
                                    <td>{client.name}</td>
                                    <td>{client.email}</td>
                                    <td>{client.phone || "-"}</td>
                                    <td>
                                        {client.createdAt
                                            ? new Date(client.createdAt).toLocaleDateString()
                                            : "-"}
                                    </td>
                                    <td className="client-actions">
                                        {/* <button
                                            className="btn-edit"
                                            onClick={() => handleEdit(client._id)}
                                        >
                                            ✏️ Edit
                                        </button> */}

                                        <button
                                            className="btn-delete"
                                            onClick={() => handleDelete(client._id)}
                                        >
                                            🗑 Delete
                                        </button>

                                        <button
                                            className="btn-inspect"
                                            onClick={() => handleStartInspection(client._id)}
                                        >
                                            ▶ Start Inspection
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default AllClients;
