import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import '../styles/Dashboard/InspectionReportViewer.css';

const InspectionReportViewer = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [inspection, setInspection] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeSection, setActiveSection] = useState('summary');
    const [showAll, setShowAll] = useState(false);

    const token = localStorage.getItem('token') || sessionStorage.getItem('token');

    const api = axios.create({
        baseURL: 'http://localhost:6565',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : ''
        }
    });

    useEffect(() => {
        fetchInspectionDetails();
    }, [id]);

    const fetchInspectionDetails = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/api/auth/inspections/${id}`);
            setInspection(response.data.inspection);
            // console.log("this is the resonse", response.data.inspection);

        } catch (error) {
            console.error('Error fetching inspection details:', error);
            if (error.response?.status === 401) {
                navigate('/login');
            }
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'high': return '#e74c3c';
            case 'medium': return '#f39c12';
            case 'low': return '#27ae60';
            default: return '#7f8c8d';
        }
    };

    const getBooleanIcon = (value) => {
        return value ? '✅ Yes' : '❌ No';
    };

    const getSeverityIcon = (value, type = 'boolean') => {
        if (type === 'boolean') {
            return value ? '🔴' : '🟢';
        }
        if (typeof value === 'string') {
            if (value.toLowerCase().includes('poor') ||
                value.toLowerCase().includes('failed') ||
                value.toLowerCase().includes('missing') ||
                value.toLowerCase().includes('unavailable')) {
                return '🔴';
            }
            if (value.toLowerCase().includes('good') ||
                value.toLowerCase().includes('present') ||
                value.toLowerCase().includes('adequate') ||
                value.toLowerCase().includes('proper')) {
                return '🟢';
            }
            if (value.toLowerCase().includes('minor') ||
                value.toLowerCase().includes('cracked')) {
                return '🟡';
            }
        }
        return '⚪';
    };

    const generatePDF = () => {
        const doc = new jsPDF();
        let yPos = 20;

        // Header
        doc.setFontSize(20);
        doc.setTextColor(44, 62, 80);
        doc.text('INSPECTION REPORT', 105, yPos, { align: 'center' });
        yPos += 10;

        doc.setFontSize(12);
        doc.setTextColor(127, 140, 141);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, yPos, { align: 'center' });
        yPos += 20;

        // Basic Information
        doc.setFontSize(16);
        doc.setTextColor(44, 62, 80);
        doc.text('1. Basic Information', 20, yPos);
        yPos += 10;

        const basicInfo = [
            ['Report ID', inspection?.inspectionId || 'N/A'],
            ['Property Address', inspection?.propertyAddress || 'N/A'],
            ['Property Type', inspection?.basicInfo?.buildingType || 'N/A'],
            ['Construction Year', inspection?.basicInfo?.constructionYear || 'N/A'],
            ['Floors', inspection?.basicInfo?.floors || 'N/A'],
            ['Inspection Date', formatDate(inspection?.inspectionDate)],
            ['Inspector', inspection?.inspector?.name || 'N/A'],
            ['Client', inspection?.client?.name || 'N/A']
        ];

        doc.autoTable({
            startY: yPos,
            head: [['Field', 'Value']],
            body: basicInfo,
            theme: 'grid',
            headStyles: { fillColor: [52, 152, 219] },
            margin: { left: 20, right: 20 }
        });

        yPos = doc.autoTable.previous.finalY + 20;

        // Risk Assessment
        doc.setFontSize(16);
        doc.text('2. Risk Assessment', 20, yPos);
        yPos += 10;

        const riskInfo = [
            ['Risk Level', inspection?.riskLevel || 'N/A'],
            ['Confidence Score', `${inspection?.confidenceScore || 0}%`],
            ['Critical Defects', inspection?.criticalDefects?.length || 0]
        ];

        doc.autoTable({
            startY: yPos,
            head: [['Parameter', 'Value']],
            body: riskInfo,
            theme: 'grid',
            headStyles: { fillColor: getStatusColor(inspection?.riskLevel)?.replace('#', '').match(/.{2}/g).map(x => parseInt(x, 16)) || [52, 152, 219] },
            margin: { left: 20, right: 20 }
        });

        // Save PDF
        doc.save(`Inspection_Report_${inspection?.inspectionId || id}.pdf`);
    };

    const sections = [
        { id: 'summary', label: 'Summary', icon: '📋' },
        { id: 'civil', label: 'Civil & Structural', icon: '🏗️' },
        { id: 'plumbing', label: 'Plumbing & Sanitary', icon: '🚰' },
        { id: 'electrical', label: 'Electrical & Solar', icon: '⚡' },
        { id: 'photos', label: 'Photos', icon: '📸' }
    ];

    if (loading) {
        return (
            <div className="report-loading">
                <div className="spinner"></div>
                <p>Loading inspection report...</p>
            </div>
        );
    }

    if (!inspection) {
        return (
            <div className="report-not-found">
                <h2>Report Not Found</h2>
                <p>The requested inspection report could not be found.</p>
                <button onClick={() => navigate('/reports')}>Back to Reports</button>
            </div>
        );
    }

    return (
        <div className="report-viewer-container">
            {/* Header */}
            <div className="report-header">
                <div className="header-left">
                    <button onClick={() => navigate('/reports')} className="btn-back">
                        ← Back to Reports
                    </button>
                    <h1>Inspection Report</h1>
                    <p className="report-id">ID: {inspection.inspectionId || 'N/A'}</p>
                </div>
                <div className="header-right">
                    <button onClick={generatePDF} className="btn-download">
                        📥 Download PDF Report
                    </button>
                </div>
            </div>

            {/* Summary Card */}
            <div className="summary-card">
                <div className="summary-grid">
                    <div className="summary-item">
                        <span className="summary-label">Property</span>
                        <span className="summary-value">{inspection.propertyAddress}</span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">Client</span>
                        <span className="summary-value">{inspection.client?.name || 'N/A'}</span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">Inspector</span>
                        <span className="summary-value">{inspection.inspector?.name || 'N/A'}</span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">Date</span>
                        <span className="summary-value">{formatDate(inspection.inspectionDate)}</span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">Status</span>
                        <span className="summary-value">
                            <span
                                className="status-badge"
                                style={{ backgroundColor: getStatusColor(inspection.riskLevel) }}
                            >
                                {inspection.riskLevel || 'N/A'}
                            </span>
                        </span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">Confidence</span>
                        <span className="summary-value">
                            <div className="confidence-meter">
                                <div
                                    className="confidence-fill"
                                    style={{ width: `${inspection.confidenceScore || 0}%` }}
                                ></div>
                                <span className="confidence-text">{inspection.confidenceScore || 0}%</span>
                            </div>
                        </span>
                    </div>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="section-tabs">
                {sections.map(section => (
                    <button
                        key={section.id}
                        className={`section-tab ${activeSection === section.id ? 'active' : ''}`}
                        onClick={() => setActiveSection(section.id)}
                    >
                        <span className="tab-icon">{section.icon}</span>
                        <span className="tab-label">{section.label}</span>
                    </button>
                ))}
            </div>

            {/* Content Sections */}
            <div className="section-content">

                {/* Summary Section */}
                {activeSection === 'summary' && (
                    <div className="summary-section">
                        <div className="section-card">
                            <h2>📋 Executive Summary</h2>
                            <div className="risk-indicator">
                                <div className="risk-level" style={{ backgroundColor: getStatusColor(inspection.riskLevel) }}>
                                    {inspection.riskLevel || 'N/A'} Risk
                                </div>
                                <div className="risk-score">
                                    Confidence Score: <strong>{inspection.confidenceScore || 0}%</strong>
                                </div>
                            </div>

                            <div className="property-details">
                                <h3>Property Details</h3>
                                <div className="details-grid">
                                    <div className="detail-item">
                                        <span className="detail-label">Building Type</span>
                                        <span className="detail-value">{inspection.basicInfo?.buildingType || 'N/A'}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Construction Year</span>
                                        <span className="detail-value">{inspection.basicInfo?.constructionYear || 'N/A'}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Total Floors</span>
                                        <span className="detail-value">{inspection.basicInfo?.floors || 'N/A'}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Inspection Type</span>
                                        <span className="detail-value">{inspection.inspectionType || 'N/A'}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="critical-issues">
                                <h3>⚠️ Critical Issues Found</h3>
                                {inspection.criticalDefects && inspection.criticalDefects.length > 0 ? (
                                    <ul className="issues-list">
                                        {inspection.criticalDefects.map((defect, index) => (
                                            <li key={index} className="issue-item">
                                                <span className="issue-icon">🔴</span>
                                                <span className="issue-text">{defect}</span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="no-issues">No critical issues found</p>
                                )}
                            </div>

                            <div className="completion-status">
                                <h3>📊 Inspection Completion</h3>
                                <div className="completion-grid">
                                    <div className={`completion-item ${inspection.basicInfo ? 'completed' : 'pending'}`}>
                                        <span className="completion-icon">
                                            {inspection.basicInfo ? '✅' : '⏳'}
                                        </span>
                                        <span className="completion-label">Basic Info</span>
                                    </div>
                                    <div className={`completion-item ${inspection.civilStructural ? 'completed' : 'pending'}`}>
                                        <span className="completion-icon">
                                            {inspection.civilStructural ? '✅' : '⏳'}
                                        </span>
                                        <span className="completion-label">Civil & Structural</span>
                                    </div>
                                    <div className={`completion-item ${inspection.plumbingSanitary ? 'completed' : 'pending'}`}>
                                        <span className="completion-icon">
                                            {inspection.plumbingSanitary ? '✅' : '⏳'}
                                        </span>
                                        <span className="completion-label">Plumbing</span>
                                    </div>
                                    <div className={`completion-item ${inspection.electricalSolar ? 'completed' : 'pending'}`}>
                                        <span className="completion-icon">
                                            {inspection.electricalSolar ? '✅' : '⏳'}
                                        </span>
                                        <span className="completion-label">Electrical</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Civil & Structural Section */}
                {activeSection === 'civil' && (
                    <div className="civil-section">
                        <div className="section-card">
                            <h2>🏗️ Civil & Structural Inspection</h2>

                            {/* Foundations */}
                            <div className="subsection">
                                <h3>📍 Foundations & Substructure</h3>
                                <div className="data-grid">
                                    <div className="data-item">
                                        <span className="data-label">Foundation Type</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.civilStructural?.foundations?.foundationType)}
                                            {inspection.civilStructural?.foundations?.foundationType || 'N/A'}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Differential Settlement</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.civilStructural?.foundations?.differentialSettlement)}
                                            {inspection.civilStructural?.foundations?.differentialSettlement || 'N/A'}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Plinth Protection</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.civilStructural?.foundations?.plinthProtectionCondition)}
                                            {inspection.civilStructural?.foundations?.plinthProtectionCondition || 'N/A'}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Visible Cracks</span>
                                        <span className="data-value">
                                            {getBooleanIcon(inspection.civilStructural?.foundations?.visibleFoundationCracks)}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Soil Erosion</span>
                                        <span className="data-value">
                                            {getBooleanIcon(inspection.civilStructural?.foundations?.soilErosionUndermining)}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Damp Proof Course</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.civilStructural?.foundations?.dampProofCourse)}
                                            {inspection.civilStructural?.foundations?.dampProofCourse || 'N/A'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Columns */}
                            <div className="subsection">
                                <h3>🏛️ Columns</h3>
                                <div className="data-grid">
                                    <div className="data-item">
                                        <span className="data-label">Verticality Issue</span>
                                        <span className="data-value">
                                            {getBooleanIcon(inspection.civilStructural?.superstructure?.columns?.verticalityIssue)}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Honeycombing</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.civilStructural?.superstructure?.columns?.honeycombing)}
                                            {inspection.civilStructural?.superstructure?.columns?.honeycombing || 'N/A'}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Spalling</span>
                                        <span className="data-value">
                                            {getBooleanIcon(inspection.civilStructural?.superstructure?.columns?.spalling)}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Cracks Type</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.civilStructural?.superstructure?.columns?.cracksType)}
                                            {inspection.civilStructural?.superstructure?.columns?.cracksType || 'N/A'}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Corrosion Signs</span>
                                        <span className="data-value">
                                            {getBooleanIcon(inspection.civilStructural?.superstructure?.columns?.corrosionSigns)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Beams */}
                            <div className="subsection">
                                <h3>📏 Beams</h3>
                                <div className="data-grid">
                                    <div className="data-item">
                                        <span className="data-label">Deflection/Sagging</span>
                                        <span className="data-value">
                                            {getBooleanIcon(inspection.civilStructural?.superstructure?.beams?.deflectionSagging)}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Shear Cracks</span>
                                        <span className="data-value">
                                            {getBooleanIcon(inspection.civilStructural?.superstructure?.beams?.shearCracks)}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Flexural Cracks</span>
                                        <span className="data-value">
                                            {getBooleanIcon(inspection.civilStructural?.superstructure?.beams?.flexuralCracks)}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Joint Condition</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.civilStructural?.superstructure?.beams?.beamColumnJointCondition)}
                                            {inspection.civilStructural?.superstructure?.beams?.beamColumnJointCondition || 'N/A'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Crack Assessment */}
                            <div className="subsection">
                                <h3>📐 Crack Assessment</h3>
                                <div className="data-grid">
                                    <div className="data-item">
                                        <span className="data-label">Crack Nature</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.civilStructural?.crackAssessment?.crackNature)}
                                            {inspection.civilStructural?.crackAssessment?.crackNature || 'N/A'}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Orientation</span>
                                        <span className="data-value">
                                            {inspection.civilStructural?.crackAssessment?.orientation || 'N/A'}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Width (mm)</span>
                                        <span className="data-value">
                                            {inspection.civilStructural?.crackAssessment?.widthMm || '0'} mm
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Length (approx)</span>
                                        <span className="data-value">
                                            {inspection.civilStructural?.crackAssessment?.lengthApprox || '0'} cm
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Activity</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.civilStructural?.crackAssessment?.activity)}
                                            {inspection.civilStructural?.crackAssessment?.activity || 'N/A'}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Location</span>
                                        <span className="data-value">
                                            {inspection.civilStructural?.crackAssessment?.location || 'N/A'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Plumbing Section */}
                {activeSection === 'plumbing' && inspection.plumbingSanitary && (
                    <div className="plumbing-section">
                        <div className="section-card">
                            <h2>🚰 Plumbing & Sanitary Inspection</h2>

                            {/* Water Supply */}
                            <div className="subsection">
                                <h3>💧 Water Supply System</h3>
                                <div className="data-grid">
                                    <div className="data-item">
                                        <span className="data-label">Source</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.plumbingSanitary?.waterSupply?.source)}
                                            {inspection.plumbingSanitary?.waterSupply?.source || 'N/A'}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Pipe Material</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.plumbingSanitary?.waterSupply?.pipeMaterial)}
                                            {inspection.plumbingSanitary?.waterSupply?.pipeMaterial || 'N/A'}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Leakage Signs</span>
                                        <span className="data-value">
                                            {getBooleanIcon(inspection.plumbingSanitary?.waterSupply?.leakageSigns)}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Water Pressure</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.plumbingSanitary?.waterSupply?.waterPressure)}
                                            {inspection.plumbingSanitary?.waterSupply?.waterPressure || 'N/A'}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Isolation Valves</span>
                                        <span className="data-value">
                                            {getBooleanIcon(inspection.plumbingSanitary?.waterSupply?.isolationValvesAccessible)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Water Tanks */}
                            <div className="subsection">
                                <h3>🚰 Water Tanks</h3>
                                <div className="data-grid">
                                    <div className="data-item">
                                        <span className="data-label">Structural Condition</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.plumbingSanitary?.waterTanks?.structuralCondition)}
                                            {inspection.plumbingSanitary?.waterTanks?.structuralCondition || 'N/A'}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Leakage</span>
                                        <span className="data-value">
                                            {getBooleanIcon(inspection.plumbingSanitary?.waterTanks?.leakage)}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Cleaning Access</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.plumbingSanitary?.waterTanks?.cleaningAccess)}
                                            {inspection.plumbingSanitary?.waterTanks?.cleaningAccess || 'N/A'}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Overflow Pipe</span>
                                        <span className="data-value">
                                            {getBooleanIcon(inspection.plumbingSanitary?.waterTanks?.overflowPipe)}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Air Lock Pipe</span>
                                        <span className="data-value">
                                            {getBooleanIcon(inspection.plumbingSanitary?.waterTanks?.airLockPipe)}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Cover Condition</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.plumbingSanitary?.waterTanks?.coverCondition)}
                                            {inspection.plumbingSanitary?.waterTanks?.coverCondition || 'N/A'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Fixtures */}
                            <div className="subsection">
                                <h3>🚽 Fixtures & Washrooms</h3>
                                <div className="data-grid">
                                    <div className="data-item">
                                        <span className="data-label">Fixture Quality</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.plumbingSanitary?.fixtures?.fixtureBrandQuality)}
                                            {inspection.plumbingSanitary?.fixtures?.fixtureBrandQuality || 'N/A'}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Brand</span>
                                        <span className="data-value">
                                            {inspection.plumbingSanitary?.fixtures?.brand || 'N/A'}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">WC Distance</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.plumbingSanitary?.fixtures?.wcDistanceFromWalls)}
                                            {inspection.plumbingSanitary?.fixtures?.wcDistanceFromWalls || 'N/A'}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">WC Sealing</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.plumbingSanitary?.fixtures?.wcBasinSealing)}
                                            {inspection.plumbingSanitary?.fixtures?.wcBasinSealing || 'N/A'}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Rubber Seal</span>
                                        <span className="data-value">
                                            {getBooleanIcon(inspection.plumbingSanitary?.fixtures?.rubberSealOnPTrap)}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Water Seal</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.plumbingSanitary?.fixtures?.waterSealInWC)}
                                            {inspection.plumbingSanitary?.fixtures?.waterSealInWC || 'N/A'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Electrical Section */}
                {activeSection === 'electrical' && inspection.electricalSolar && (
                    <div className="electrical-section">
                        <div className="section-card">
                            <h2>⚡ Electrical & Solar Inspection</h2>

                            {/* Incoming Supply */}
                            <div className="subsection">
                                <h3>🔌 Incoming Supply</h3>
                                <div className="data-grid">
                                    <div className="data-item">
                                        <span className="data-label">Meter Condition</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.electricalSolar?.incomingSupply?.meterCondition)}
                                            {inspection.electricalSolar?.incomingSupply?.meterCondition || 'Not Assessed'}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Main Isolator</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.electricalSolar?.incomingSupply?.mainIsolator)}
                                            {inspection.electricalSolar?.incomingSupply?.mainIsolator || 'Not Assessed'}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Load Adequacy</span>
                                        <span className="data-value">
                                            {getSeverityIcon(inspection.electricalSolar?.incomingSupply?.loadAdequacy)}
                                            {inspection.electricalSolar?.incomingSupply?.loadAdequacy || 'Not Assessed'}
                                        </span>
                                    </div>
                                    <div className="data-item">
                                        <span className="data-label">Unauthorized Connections</span>
                                        <span className="data-value">
                                            {getBooleanIcon(inspection.electricalSolar?.incomingSupply?.unauthorizedConnections)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Photos Section */}
                {activeSection === 'photos' && (
                    <div className="photos-section">
                        <div className="section-card">
                            <h2>📸 Photo Documentation</h2>
                            <div className="photos-grid">
                                <div className="photo-category">
                                    <h3>Foundations</h3>
                                    <div className="photo-list">
                                        {inspection.civilStructural?.foundations?.photos &&
                                            Object.values(inspection.civilStructural.foundations.photos).flat().length > 0 ? (
                                            Object.entries(inspection.civilStructural.foundations.photos).map(([category, urls]) => (
                                                urls.length > 0 && (
                                                    <div key={category} className="photo-item">
                                                        <div className="photo-label">{category}</div>
                                                        <div className="photo-urls">
                                                            {urls.map((url, index) => (
                                                                <a key={index} href={url} target="_blank" rel="noopener noreferrer" className="photo-link">
                                                                    📷 Photo {index + 1}
                                                                </a>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )
                                            ))
                                        ) : (
                                            <p className="no-photos">No foundation photos available</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="report-footer">
                <div className="footer-content">
                    <p className="disclaimer">
                        ⚠️ This report is for informational purposes only. For professional advice,
                        consult with a certified inspector.
                    </p>
                    <p className="generated-date">
                        Report generated: {formatDate(new Date())}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default InspectionReportViewer;