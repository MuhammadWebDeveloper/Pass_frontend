// utils/api.js
import axios from "axios";

const API_BASE_URL = "http://localhost:6565/api/auth";

export const getAuthHeaders = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
        "Content-Type": "application/json",
    },
});

// Inspections
export const fetchAllInspections = async () => {
    const res = await axios.get(`${API_BASE_URL}/allinspections`, getAuthHeaders());
    return res.data.inspections || [];
};

export const fetchSingleInspection = async (id) => {
    const res = await axios.get(`${API_BASE_URL}/inspections/${id}`, getAuthHeaders());
    return res.data.inspection;
};

export const createInspection = async (formData) => {
    const res = await axios.post(`${API_BASE_URL}/newinspections`, formData, getAuthHeaders());
    return res.data;
};

export const updateInspectionPart = async (id, part, formData) => {
    const res = await axios.put(`${API_BASE_URL}/inspections/${id}/part?part=${part}`, formData, getAuthHeaders());
    return res.data;
};

export const completeInspection = async (id) => {
    const res = await axios.post(`${API_BASE_URL}/inspections/${id}/complete`, {}, getAuthHeaders());
    return res.data;
};

export const updateInspectionStatus = async (id, status) => {
    const res = await axios.patch(`${API_BASE_URL}/inspections/${id}/status`, { status }, getAuthHeaders());
    return res.data;
};

export const deleteInspection = async (id) => {
    const res = await axios.delete(`${API_BASE_URL}/inspections/${id}`, getAuthHeaders());
    return res.data;
};

// Clients
export const fetchAllClients = async () => {
    const res = await axios.get(`${API_BASE_URL}/allclients`, getAuthHeaders());
    return res.data.clients || res.data?.data || [];
};

export const createClient = async (formData) => {
    const res = await axios.post(`${API_BASE_URL}/clients`, formData, getAuthHeaders());
    return res.data;
};
