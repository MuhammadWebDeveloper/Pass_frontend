import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom"; // <-- import navigate
import "../styles/Dashboard/ClientList.css";

const API_BASE = "http://localhost:6565/api/auth";

const ClientList = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate(); // <-- hook for navigation
  const token = localStorage.getItem("token");

  /* =========================
    FETCH CLIENTS
  ========================= */
  const fetchClients = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/allclients`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setClients(res.data.data || []);
      // console.log("the response ",res);

    } catch (err) {
      setError("Failed to load clients");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  /* =========================
    REDIRECT TO REGISTER PAGE
  ========================= */
  const handleAddClient = () => {
    navigate("/register"); // <-- redirect to your register page
  };

  const handleEditClient = (client) => {
    // you can either keep modal for editing OR redirect to a "Register/Edit" page
    alert("Editing client is still modal-based for now");
  };

  const handleDeleteClient = async (id) => {
    if (!window.confirm("Delete this client?")) return;

    try {
      await axios.delete(`${API_BASE}/remoclients/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setClients((prev) => prev.filter((c) => c._id !== id));
    } catch {
      alert("Failed to delete client");
    }
  };

  /* =========================
    UI STATES
  ========================= */
  if (loading) return <div className="dashboard-card">Loading clients...</div>;
  if (error) return <div className="dashboard-card">{error}</div>;

  return (
    <div className="dashboard-card">
      <div className="card-header">
        <h3>Client Management</h3>
        {/* <button className="btn-add" onClick={handleAddClient}>
          + Add Client
        </button> */}
      </div>

      {clients.length === 0 ? (
        <p>No clients found.</p>
      ) : (
        <ul className="client-list">
          {clients.map((client) => (
            <li key={client._id} className="client-item">
              <div>
                <strong>{client.name}</strong>
                <div>{client.email || "No email"}</div>
                <div>{client.phone || "No phone"}</div>
              </div>

              <div className="client-actions">
                {/* <button onClick={() => handleEditClient(client)}>✏️</button> */}
                <button onClick={() => handleDeleteClient(client._id)}>🗑</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ClientList;
