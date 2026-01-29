import React, { useState, useEffect } from "react";
import "../styles/Dashboard/dashboard.css";

// Components
import DashboardHeader from "./DashboardHeader.jsx";
import StatsCards from "./StatsCards.jsx";
import InspectionTable from "./InspectionTable.jsx";
import ClientList from "./ClientList.jsx";
import QuickActions from "./QuickActions.jsx";
import SystemStatus from "./SystemStatus.jsx";
import ClientForm from "./ClientForm.jsx";
import InspectionForm from "./InspectionForm.jsx";
import InspectionDetail from "./InspectionDetail.jsx";
import WorkflowActions from "./WorkflowActions.jsx";

// API
import {
    fetchAllInspections,
    fetchAllClients,
    createInspection,
    completeInspection,
    updateInspectionPart,
    updateInspectionStatus,
    deleteInspection,
} from "../../utils/inspectionmanagement.js";

const Dashboard = () => {
    const [user] = useState({ name: "Inspector", role: "inspector" });

    const [clients, setClients] = useState([]);
    const [inspections, setInspections] = useState([]);
    const [loading, setLoading] = useState({ clients: false, inspections: false });
    const [message, setMessage] = useState({ text: "", type: "" });

    const [selectedInspection, setSelectedInspection] = useState(null);
    const [showInspectionForm, setShowInspectionForm] = useState(false);
    const [showClientForm, setShowClientForm] = useState(false);
    const [selectedClient, setSelectedClient] = useState(null);

    // Forms
    const [inspectionForm, setInspectionForm] = useState({
        clientId: "",
        propertyAddress: "",
        inspectionType: "full",
        scheduledDate: new Date().toISOString().split("T")[0],
        notes: "",
    });

    const [clientForm, setClientForm] = useState({
        name: "",
        email: "",
        phone: "",
        address: "",
        notes: "",
    });

    // Message helper
    const showMessage = (text, type = "success") => {
        setMessage({ text, type });
        setTimeout(() => setMessage({ text: "", type: "" }), 3000);
    };

    /* ================= FETCH DATA ================= */
    const loadClients = async () => {
        setLoading((prev) => ({ ...prev, clients: true }));
        try {
            const data = await fetchAllClients();
            // console.log(data);

            setClients(data);
        } catch {
            showMessage("Failed to fetch clients", "error");
        } finally {
            setLoading((prev) => ({ ...prev, clients: false }));
        }
    };

    const loadInspections = async () => {
        setLoading((prev) => ({ ...prev, inspections: true }));
        try {
            const data = await fetchAllInspections();
            setInspections(data);
            console.log(data);

        } catch {
            showMessage("Failed to fetch inspections", "error");
        } finally {
            setLoading((prev) => ({ ...prev, inspections: false }));
        }
    };

    useEffect(() => {
        loadClients();
        loadInspections();
    }, []);

    /* ================= STATS ================= */
    const stats = {
        totalInspections: inspections.length,
        completedReports: inspections.filter((i) => i.isCompleted).length,
        totalClients: clients.length,
        inspectors: user.role === "admin" ? 8 : 1,
    };

    return (
        <div className="dashboard-container">
            <DashboardHeader />

            {message.text && <div className={`message-alert ${message.type}`}>{message.text}</div>}

            <StatsCards stats={stats} />

            <div className="dashboard-content">
                {/* MAIN INSPECTIONS */}
                <div className="dashboard-main">
                    <InspectionTable
                        inspections={inspections}
                        loading={loading.inspections}
                        onRefresh={loadInspections}
                        onViewDetails={setSelectedInspection}
                        onEdit={setSelectedInspection}
                        onDelete={async (id) => {
                            await deleteInspection(id);
                            showMessage("Inspection deleted", "info");
                            loadInspections();
                        }}
                        onComplete={async (id) => {
                            await completeInspection(id);
                            showMessage("Inspection marked complete", "success");
                            loadInspections();
                        }}
                    />

                    {selectedInspection && (
                        <WorkflowActions
                            inspection={selectedInspection}
                            onSectionUpdate={async (part, formData) => {
                                await updateInspectionPart(selectedInspection._id, part, formData);
                                showMessage("Inspection updated", "success");
                                loadInspections();
                            }}
                            onComplete={async () => {
                                await completeInspection(selectedInspection._id);
                                showMessage("Inspection completed", "success");
                                setSelectedInspection(null);
                                loadInspections();
                            }}
                        />
                    )}
                </div>

                {/* SIDEBAR CLIENTS + QUICK ACTIONS */}
                <div className="dashboard-sidebar">
                    <ClientList
                        clients={clients}
                        loading={loading.clients}
                        onAddClient={() => setShowClientForm(true)}
                        onEditClient={setSelectedClient}
                        onDeleteClient={() => { }}
                    />

                    <QuickActions
                        onNewInspection={() => setShowInspectionForm(true)}
                        onGenerateReport={() => showMessage("Report generation started", "info")}
                        onUploadPhotos={() => showMessage("Upload ready", "info")}
                        onExportData={() => showMessage("Export started", "info")}
                    />

                    <SystemStatus />
                </div>
            </div>

            {/* MODALS */}
            <ClientForm
                isOpen={showClientForm}
                onClose={() => setShowClientForm(false)}
                formData={clientForm}
                onFormChange={setClientForm}
                onSubmit={async () => {
                    // Call your createClient API here
                    setShowClientForm(false);
                    await loadClients();
                }}
                isEditing={!!selectedClient}
            />

            <InspectionForm
                isOpen={showInspectionForm}
                onClose={() => setShowInspectionForm(false)}
                formData={inspectionForm}
                onFormChange={setInspectionForm}
                clients={clients}
                onSubmit={async () => {
                    // Call your createInspection API here
                    setShowInspectionForm(false);
                    await loadInspections();
                }}
                isEditing={!!selectedInspection}
            />

            {selectedInspection && (
                <InspectionDetail
                    inspection={selectedInspection}
                    user={user}
                    onClose={() => setSelectedInspection(null)}
                />
            )}
        </div>
    );
};

export default Dashboard;
