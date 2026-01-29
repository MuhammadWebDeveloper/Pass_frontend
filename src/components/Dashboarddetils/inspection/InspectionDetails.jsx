// src/pages/inspections/InspectionDetails.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
// import { getInspectionById, deleteInspection } from './dataPersistenceIndexedDB';
import '../../styles/Dashboard/components/inspection.css';
import { getRiskColor, getRiskEmoji } from './riskcalculation';
const InspectionDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [inspection, setInspection] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [showRawData, setShowRawData] = useState(false);
    const [exportingPDF, setExportingPDF] = useState(false);

    useEffect(() => {
        loadInspection();
    }, [id]);

    const loadInspection = async () => {
        setLoading(true);
        try {
            const data = await getInspectionById(Number(id));
            setInspection(data);
        } catch (error) {
            console.error('Error loading inspection:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this inspection? This action cannot be undone.')) {
            try {
                await deleteInspection(Number(id));
                navigate('/inspections');
            } catch (error) {
                console.error('Error deleting inspection:', error);
            }
        }
    };

    const handleExportPDF = async () => {
        setExportingPDF(true);
        try {
            // Generate PDF using jsPDF
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            // Add title
            doc.setFontSize(20);
            doc.text('Building Inspection Report', 105, 20, { align: 'center' });

            // Add inspection details
            doc.setFontSize(12);
            doc.text(`Inspection Number: ${inspection.inspectionNumber}`, 20, 40);
            doc.text(`Site: ${inspection.basicInfo.siteName}`, 20, 50);
            doc.text(`Location: ${inspection.basicInfo.location}`, 20, 60);
            doc.text(`Client: ${inspection.basicInfo.clientName}`, 20, 70);
            doc.text(`Risk Level: ${inspection.summary.riskLevel}`, 20, 80);
            doc.text(`Confidence Score: ${inspection.summary.confidenceScore}%`, 20, 90);

            // Add critical defects
            if (inspection.summary.criticalDefects?.length > 0) {
                doc.setFontSize(14);
                doc.text('Critical Defects:', 20, 110);
                doc.setFontSize(10);
                inspection.summary.criticalDefects.forEach((defect, index) => {
                    doc.text(`• ${defect}`, 25, 120 + (index * 7));
                });
            }

            // Save PDF
            doc.save(`Inspection-${inspection.inspectionNumber}.pdf`);
        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Failed to generate PDF. Please try again.');
        } finally {
            setExportingPDF(false);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const renderPhotos = () => {
        if (!inspection.photos || Object.keys(inspection.photos).length === 0) {
            return <p className="no-photos">No photos available for this inspection.</p>;
        }

        return Object.entries(inspection.photos).map(([field, photoList]) => (
            photoList.length > 0 && (
                <div key={field} className="photo-section">
                    <h4>{field.replace(/_/g, ' ').replace(/_photo/g, '').toUpperCase()}</h4>
                    <div className="photo-grid">
                        {photoList.map((photo, index) => (
                            <div key={index} className="photo-item">
                                <img
                                    src={photo}
                                    alt={`${field} ${index + 1}`}
                                    onClick={() => window.open(photo, '_blank')}
                                />
                                <div className="photo-caption">Photo {index + 1}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )
        ));
    };

    const renderSection = (title, data) => {
        if (!data) return null;

        return (
            <div className="detail-section">
                <h3>{title}</h3>
                <div className="detail-grid">
                    {Object.entries(data).map(([key, value]) => {
                        if (typeof value === 'object' && value !== null) {
                            return renderSection(`${title} - ${key}`, value);
                        }

                        if (value === '' || value === null || value === undefined) return null;

                        return (
                            <div key={key} className="detail-item">
                                <div className="label">
                                    {key.replace(/([A-Z])/g, ' $1').toUpperCase()}
                                </div>
                                <div className="value">
                                    {typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
                <p>Loading inspection details...</p>
            </div>
        );
    }

    if (!inspection) {
        return (
            <div className="error-state">
                <h2>Inspection not found</h2>
                <p>The requested inspection does not exist or has been deleted.</p>
                <button onClick={() => navigate('/inspections')} className="btn-primary">
                    ← Back to Inspections
                </button>
            </div>
        );
    }

    return (
        <div className="inspection-details-page">
            {/* Header */}
            <div className="details-header">
                <div className="header-top">
                    <button onClick={() => navigate('/inspections')} className="back-btn">
                        ← Back to List
                    </button>
                    <div className="header-actions">
                        <button
                            className="btn-secondary"
                            onClick={() => setShowRawData(!showRawData)}
                        >
                            {showRawData ? '📊 Hide Raw Data' : '📄 Show Raw Data'}
                        </button>
                        <button
                            className="btn-success"
                            onClick={handleExportPDF}
                            disabled={exportingPDF}
                        >
                            {exportingPDF ? 'Generating...' : '📥 Export PDF'}
                        </button>
                        <button
                            className="btn-danger"
                            onClick={handleDelete}
                        >
                            🗑️ Delete
                        </button>
                    </div>
                </div>

                <h1>{inspection.basicInfo?.siteName || 'Unnamed Site'}</h1>
                <div className="inspection-meta">
                    <span className="inspection-id">{inspection.inspectionNumber}</span>
                    <span className="inspection-date">
                        {formatDate(inspection.summary?.submittedAt)}
                    </span>
                    <span
                        className="risk-badge"
                        style={{
                            backgroundColor: getRiskColor(inspection.summary?.riskLevel),
                            color: 'white'
                        }}
                    >
                        {getRiskEmoji(inspection.summary?.riskLevel)} {inspection.summary?.riskLevel}
                    </span>
                </div>
            </div>

            {/* Tabs */}
            <div className="details-tabs">
                <button
                    className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
                    onClick={() => setActiveTab('overview')}
                >
                    📊 Overview
                </button>
                <button
                    className={`tab-button ${activeTab === 'basic' ? 'active' : ''}`}
                    onClick={() => setActiveTab('basic')}
                >
                    👤 Basic Info
                </button>
                <button
                    className={`tab-button ${activeTab === 'civil' ? 'active' : ''}`}
                    onClick={() => setActiveTab('civil')}
                >
                    🏗️ Civil Works
                </button>
                <button
                    className={`tab-button ${activeTab === 'plumbing' ? 'active' : ''}`}
                    onClick={() => setActiveTab('plumbing')}
                >
                    🚰 Plumbing
                </button>
                <button
                    className={`tab-button ${activeTab === 'electrical' ? 'active' : ''}`}
                    onClick={() => setActiveTab('electrical')}
                >
                    ⚡ Electrical
                </button>
                <button
                    className={`tab-button ${activeTab === 'photos' ? 'active' : ''}`}
                    onClick={() => setActiveTab('photos')}
                >
                    📸 Photos ({Object.values(inspection.photos || {}).flat().length || 0})
                </button>
                <button
                    className={`tab-button ${activeTab === 'summary' ? 'active' : ''}`}
                    onClick={() => setActiveTab('summary')}
                >
                    📋 Summary
                </button>
            </div>

            {/* Tab Content */}
            <div className="tab-content">
                {activeTab === 'overview' && (
                    <div className="overview-tab">
                        <div className="overview-stats">
                            <div className="stat-card">
                                <div className="stat-value">{inspection.summary?.confidenceScore || 0}%</div>
                                <div className="stat-label">Confidence Score</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-value">{Object.values(inspection.photos || {}).flat().length || 0}</div>
                                <div className="stat-label">Total Photos</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-value">{inspection.summary?.criticalDefects?.length || 0}</div>
                                <div className="stat-label">Critical Defects</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-value">{inspection.basicInfo?.floors || 'N/A'}</div>
                                <div className="stat-label">Floors</div>
                            </div>
                        </div>

                        <div className="critical-defects-section">
                            <h3>⚠️ Critical Defects</h3>
                            {inspection.summary?.criticalDefects?.length > 0 ? (
                                <ul>
                                    {inspection.summary.criticalDefects.map((defect, index) => (
                                        <li key={index}>{defect}</li>
                                    ))}
                                </ul>
                            ) : (
                                <p>No critical defects detected. ✅</p>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'basic' && renderSection('Basic Information', inspection.basicInfo)}
                {activeTab === 'civil' && renderSection('Civil Works', inspection.civilWorks)}
                {activeTab === 'plumbing' && renderSection('Plumbing Works', inspection.plumbingWorks)}
                {activeTab === 'electrical' && renderSection('Electrical Works', inspection.electricalWorks)}
                {activeTab === 'photos' && renderPhotos()}
                {activeTab === 'summary' && renderSection('Summary', inspection.summary)}
            </div>

            {/* Raw Data Modal */}
            {showRawData && (
                <div className="raw-data-modal">
                    <div className="modal-header">
                        <h3>Raw Inspection Data</h3>
                        <button onClick={() => setShowRawData(false)}>✕</button>
                    </div>
                    <div className="modal-content">
                        <pre>{JSON.stringify(inspection, null, 2)}</pre>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InspectionDetails;