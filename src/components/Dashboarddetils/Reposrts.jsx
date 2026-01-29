// Reports.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import '../styles/Dashboard/Reports.css';

const Reports = () => {
    const navigate = useNavigate();
    const [inspections, setInspections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filteredInspections, setFilteredInspections] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedClient, setSelectedClient] = useState('all');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [selectedInspector, setSelectedInspector] = useState('all');
    const [clients, setClients] = useState([]);
    const [inspectors, setInspectors] = useState([]);

    const token = localStorage.getItem('token') || sessionStorage.getItem('token');

    const api = axios.create({
        baseURL: 'http://localhost:6565',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : ''
        }
    });

    useEffect(() => {
        fetchInspections();
    }, []);

    const fetchInspections = async () => {
        try {
            setLoading(true);
            const response = await api.get('/api/auth/allinspections');
            const data = response.data.inspections || response.data || [];
            setInspections(data);
            setFilteredInspections(data);

            // Extract unique clients and inspectors
            const uniqueClients = [...new Set(data.map(item => item.client?.name).filter(Boolean))];
            const uniqueInspectors = [...new Set(data.map(item => item.inspector?.name).filter(Boolean))];

            setClients(['all', ...uniqueClients]);
            setInspectors(['all', ...uniqueInspectors]);

        } catch (error) {
            console.error('Error fetching inspections:', error);
            if (error.response?.status === 401) {
                navigate('/login');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        filterInspections();
    }, [searchTerm, selectedClient, selectedStatus, selectedInspector, inspections]);

    const filterInspections = () => {
        let filtered = inspections;

        // Search filter
        if (searchTerm) {
            filtered = filtered.filter(inspection =>
                inspection.propertyAddress?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                inspection.client?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                inspection.inspectionId?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Client filter
        if (selectedClient !== 'all') {
            filtered = filtered.filter(inspection =>
                inspection.client?.name === selectedClient
            );
        }

        // Status filter
        if (selectedStatus !== 'all') {
            filtered = filtered.filter(inspection =>
                inspection.status === selectedStatus
            );
        }

        // Inspector filter
        if (selectedInspector !== 'all') {
            filtered = filtered.filter(inspection =>
                inspection.inspector?.name === selectedInspector
            );
        }

        setFilteredInspections(filtered);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return '#27AE60';
            case 'in_progress': return '#F39C12';
            case 'pending_review': return '#E74C3C';
            case 'scheduled': return '#3498DB';
            case 'draft': return '#95A5A6';
            default: return '#7F8C8D';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'completed': return 'Completed';
            case 'in_progress': return 'In Progress';
            case 'pending_review': return 'Pending Review';
            case 'scheduled': return 'Scheduled';
            case 'draft': return 'Draft';
            default: return status;
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    // PDF Generation
    const generatePDF = (inspection) => {
        const doc = new jsPDF();

        // Add logo or title
        doc.setFontSize(20);
        doc.text('INSPECTION REPORT', 105, 20, { align: 'center' });

        doc.setFontSize(12);
        doc.text(`Report ID: ${inspection.inspectionId || 'N/A'}`, 20, 40);
        doc.text(`Client: ${inspection.client?.name || 'N/A'}`, 20, 50);
        doc.text(`Property Address: ${inspection.propertyAddress || 'N/A'}`, 20, 60);
        doc.text(`Inspector: ${inspection.inspector?.name || 'N/A'}`, 20, 70);
        doc.text(`Date: ${formatDate(inspection.createdAt)}`, 20, 80);
        doc.text(`Status: ${getStatusText(inspection.status)}`, 20, 90);

        // Add sections summary
        doc.setFontSize(14);
        doc.text('Sections Summary', 20, 110);

        const sections = [
            { name: 'Basic Info', completed: !!inspection.basicInfo },
            { name: 'Civil', completed: !!inspection.civilStructural },
            { name: 'Plumbing', completed: !!inspection.plumbingSanitary },
            { name: 'Electrical', completed: !!inspection.electricalSolar }
        ];

        doc.autoTable({
            startY: 115,
            head: [['Section', 'Status']],
            body: sections.map(section => [
                section.name,
                section.completed ? 'Completed' : 'Pending'
            ]),
            theme: 'grid',
            headStyles: { fillColor: [52, 152, 219] }
        });

        // Add risk assessment if available
        if (inspection.riskAssessment) {
            doc.setFontSize(14);
            doc.text('Risk Assessment', 20, doc.autoTable.previous.finalY + 20);
            doc.autoTable({
                startY: doc.autoTable.previous.finalY + 25,
                head: [['Category', 'Risk Level']],
                body: Object.entries(inspection.riskAssessment).map(([key, value]) => [
                    key,
                    value || 'N/A'
                ]),
                theme: 'grid'
            });
        }

        // Add footer
        const pageCount = doc.internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(10);
            doc.text(
                `Page ${i} of ${pageCount}`,
                doc.internal.pageSize.width / 2,
                doc.internal.pageSize.height - 10,
                { align: 'center' }
            );
        }

        doc.save(`Inspection_Report_${inspection.inspectionId || inspection._id}.pdf`);
    };

    // Generate Excel for all filtered inspections
    const generateExcel = () => {
        const data = filteredInspections.map(inspection => ({
            'Report ID': inspection.inspectionId || 'N/A',
            'Client': inspection.client?.name || 'N/A',
            'Property Address': inspection.propertyAddress || 'N/A',
            'Inspector': inspection.inspector?.name || 'N/A',
            'Date': formatDate(inspection.createdAt),
            'Status': getStatusText(inspection.status),
            'Basic Info': inspection.basicInfo ? 'Completed' : 'Pending',
            'Civil': inspection.civilStructural ? 'Completed' : 'Pending',
            'Plumbing': inspection.plumbingSanitary ? 'Completed' : 'Pending',
            'Electrical': inspection.electricalSolar ? 'Completed' : 'Pending',
            'Risk Score': inspection.riskScore || 'N/A'
        }));

        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Inspections');

        // Auto-size columns
        const wscols = [
            { wch: 15 }, // Report ID
            { wch: 20 }, // Client
            { wch: 30 }, // Property Address
            { wch: 20 }, // Inspector
            { wch: 15 }, // Date
            { wch: 15 }, // Status
            { wch: 15 }, // Basic Info
            { wch: 15 }, // Civil
            { wch: 15 }, // Plumbing
            { wch: 15 }, // Electrical
            { wch: 15 }, // Risk Score
        ];
        ws['!cols'] = wscols;

        XLSX.writeFile(wb, `All_Inspections_${new Date().toISOString().split('T')[0]}.xlsx`);
    };

    // Generate PDF for all filtered inspections
    const generateAllPDF = () => {
        const doc = new jsPDF();
        let yPosition = 20;

        doc.setFontSize(16);
        doc.text('ALL INSPECTIONS REPORT', 105, yPosition, { align: 'center' });
        yPosition += 15;

        doc.setFontSize(10);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, yPosition, { align: 'center' });
        yPosition += 10;

        const tableData = filteredInspections.map(inspection => [
            inspection.inspectionId || 'N/A',
            inspection.client?.name || 'N/A',
            inspection.propertyAddress?.substring(0, 30) + '...' || 'N/A',
            inspection.inspector?.name || 'N/A',
            formatDate(inspection.createdAt),
            getStatusText(inspection.status)
        ]);

        doc.autoTable({
            startY: yPosition,
            head: [['ID', 'Client', 'Address', 'Inspector', 'Date', 'Status']],
            body: tableData,
            theme: 'grid',
            headStyles: { fillColor: [52, 152, 219] },
            margin: { top: 20 }
        });

        doc.save(`All_Inspections_${new Date().toISOString().split('T')[0]}.pdf`);
    };

    const viewInspectionDetails = (inspectionId) => {
        navigate(`/inspections/${inspectionId}/details`);
    };

    if (loading) {
        return (
            <div className="reports-container">
                <div className="loading-spinner">
                    <div className="spinner"></div>
                    <p>Loading reports...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="reports-container">
            <div className="reports-header">
                <h1>Inspection Reports</h1>
                <p>View and manage all inspection reports</p>
            </div>

            {/* Filters and Controls */}
            <div className="reports-controls">
                <div className="search-box">
                    <input
                        type="text"
                        placeholder="Search by address, client, or ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <span className="search-icon">🔍</span>
                </div>

                <div className="filter-controls">
                    <select
                        value={selectedClient}
                        onChange={(e) => setSelectedClient(e.target.value)}
                    >
                        <option value="all">All Clients</option>
                        {clients.filter(c => c !== 'all').map((client, index) => (
                            <option key={index} value={client}>{client}</option>
                        ))}
                    </select>

                    <select
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                    >
                        <option value="all">All Status</option>
                        <option value="completed">Completed</option>
                        <option value="in_progress">In Progress</option>
                        <option value="pending_review">Pending Review</option>
                        <option value="scheduled">Scheduled</option>
                        <option value="draft">Draft</option>
                    </select>

                    <select
                        value={selectedInspector}
                        onChange={(e) => setSelectedInspector(e.target.value)}
                    >
                        <option value="all">All Inspectors</option>
                        {inspectors.filter(i => i !== 'all').map((inspector, index) => (
                            <option key={index} value={inspector}>{inspector}</option>
                        ))}
                    </select>
                </div>

                <div className="export-buttons">
                    <button
                        onClick={generateAllPDF}
                        className="btn-export btn-pdf"
                    >
                        📄 Export All as PDF
                    </button>
                    <button
                        onClick={generateExcel}
                        className="btn-export btn-excel"
                    >
                        📊 Export All as Excel
                    </button>
                </div>
            </div>

            {/* Results Count */}
            <div className="results-count">
                <p>Showing {filteredInspections.length} of {inspections.length} reports</p>
            </div>

            {/* Reports Grid */}
            <div className="reports-grid">
                {filteredInspections.length === 0 ? (
                    <div className="no-results">
                        <p>No inspection reports found</p>
                    </div>
                ) : (
                    filteredInspections.map((inspection) => (
                        <div key={inspection._id} className="report-card">
                            <div className="report-header">
                                <div className="report-id">
                                    <span className="id-label">ID:</span>
                                    <span className="id-value">{inspection.inspectionId || 'N/A'}</span>
                                </div>
                                <span
                                    className="status-badge"
                                    style={{ backgroundColor: getStatusColor(inspection.status) }}
                                >
                                    {getStatusText(inspection.status)}
                                </span>
                            </div>

                            <div className="report-content">
                                <div className="client-info">
                                    <h3>{inspection.client?.name || 'Unnamed Client'}</h3>
                                    <p className="property-address">
                                        📍 {inspection.propertyAddress || 'No address provided'}
                                    </p>
                                </div>

                                <div className="inspector-info">
                                    <p>
                                        <span className="label">Inspector:</span>
                                        <span>{inspection.inspector?.name || 'N/A'}</span>
                                    </p>
                                    <p>
                                        <span className="label">Date:</span>
                                        <span>{formatDate(inspection.createdAt)}</span>
                                    </p>
                                </div>

                                {/* Progress Section */}
                                <div className="progress-section">
                                    <div className="sections-progress">
                                        <div className={`section-indicator ${inspection.basicInfo ? 'completed' : 'pending'}`}>
                                            Basic
                                        </div>
                                        <div className={`section-indicator ${inspection.civilStructural ? 'completed' : 'pending'}`}>
                                            Civil
                                        </div>
                                        <div className={`section-indicator ${inspection.plumbingSanitary ? 'completed' : 'pending'}`}>
                                            Plumbing
                                        </div>
                                        <div className={`section-indicator ${inspection.electricalSolar ? 'completed' : 'pending'}`}>
                                            Electrical
                                        </div>
                                    </div>
                                    <div className="progress-text">
                                        {[
                                            inspection.basicInfo,
                                            inspection.civilStructural,
                                            inspection.plumbingSanitary,
                                            inspection.electricalSolar
                                        ].filter(Boolean).length}/4 sections completed
                                    </div>
                                </div>
                            </div>

                            <div className="report-actions">
              
                                <button
                                    onClick={() => navigate(`/inspections/${inspection._id}/details`)}
                                    className="btn-view"
                                >
                                    👁 View Full Report
                                </button>
                                <button
                                    onClick={() => generatePDF(inspection)}
                                    className="btn-download"
                                >
                                    📥 Download PDF
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Reports;