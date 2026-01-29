// src/pages/inspections/InspectionReportPDF.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getInspectionById } from './dataPersistenceIndexedDB';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import './styles/inspections.css';
import { getRiskEmoji, getRiskColor } from './riskcalculation';

getRiskEmoji
const InspectionReportPDF = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [inspection, setInspection] = useState(null);
    const [loading, setLoading] = useState(true);
    const [generatingPDF, setGeneratingPDF] = useState(false);
    const [reportGenerated, setReportGenerated] = useState(false);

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

    const generatePDF = async () => {
        if (!inspection) return;

        setGeneratingPDF(true);
        try {
            const doc = new jsPDF();

            // Add company logo/header
            doc.setFontSize(24);
            doc.setTextColor(37, 99, 235); // Blue color
            doc.text('BUILDING INSPECTION REPORT', 105, 20, { align: 'center' });

            doc.setFontSize(10);
            doc.setTextColor(100, 100, 100);
            doc.text('Professional Building Inspection Services', 105, 28, { align: 'center' });

            // Add line separator
            doc.setDrawColor(200, 200, 200);
            doc.line(20, 35, 190, 35);

            // Inspection Details Table
            const inspectionDetails = [
                ['Inspection Number:', inspection.inspectionNumber],
                ['Site Name:', inspection.basicInfo?.siteName || 'N/A'],
                ['Location:', inspection.basicInfo?.location || 'N/A'],
                ['Client:', inspection.basicInfo?.clientName || 'N/A'],
                ['Inspection Date:', new Date(inspection.submittedAt).toLocaleDateString()],
                ['Building Type:', inspection.basicInfo?.buildingType || 'N/A'],
                ['Number of Floors:', inspection.basicInfo?.floors || 'N/A'],
                ['Construction Year:', inspection.basicInfo?.constructionYear || 'N/A'],
                ['Inspector ID:', inspection.basicInfo?.inspectorId || 'N/A']
            ];

            doc.autoTable({
                startY: 40,
                head: [['Inspection Details', '']],
                body: inspectionDetails,
                theme: 'grid',
                headStyles: { fillColor: [37, 99, 235], textColor: 255 },
                margin: { left: 20, right: 20 }
            });

            // Risk Assessment Section
            const lastY = doc.lastAutoTable.finalY + 10;
            doc.setFontSize(16);
            doc.setTextColor(37, 99, 235);
            doc.text('RISK ASSESSMENT', 20, lastY);

            const riskData = [
                ['Risk Level:', `${getRiskEmoji(inspection.summary?.riskLevel)} ${inspection.summary?.riskLevel}`],
                ['Confidence Score:', `${inspection.summary?.confidenceScore || 0}%`],
                ['Critical Defects:', inspection.summary?.criticalDefects?.length || 0],
                ['Total Photos:', Object.values(inspection.photos || {}).flat().length || 0]
            ];

            doc.autoTable({
                startY: lastY + 5,
                body: riskData,
                theme: 'grid',
                margin: { left: 20, right: 20 }
            });

            // Critical Defects Section
            if (inspection.summary?.criticalDefects?.length > 0) {
                const defectsY = doc.lastAutoTable.finalY + 10;
                doc.setFontSize(16);
                doc.setTextColor(239, 68, 68); // Red color for critical
                doc.text('⚠️ CRITICAL DEFECTS', 20, defectsY);

                const defectsBody = inspection.summary.criticalDefects.map(defect => [defect]);

                doc.autoTable({
                    startY: defectsY + 5,
                    body: defectsBody,
                    theme: 'grid',
                    headStyles: { fillColor: [239, 68, 68], textColor: 255 },
                    margin: { left: 20, right: 20 }
                });
            }

            // Civil Works Summary
            const civilY = doc.lastAutoTable.finalY + 15;
            doc.setFontSize(16);
            doc.setTextColor(37, 99, 235);
            doc.text('CIVIL / STRUCTURAL WORKS', 20, civilY);

            const civilData = [
                ['Foundation Type:', inspection.civilWorks?.foundation?.foundationType || 'N/A'],
                ['Differential Settlement:', inspection.civilWorks?.foundation?.differentialSettlement || 'N/A'],
                ['Crack Width:', inspection.civilWorks?.crackAssessment?.width ? `${inspection.civilWorks.crackAssessment.width} mm` : 'N/A'],
                ['Roof Condition:', inspection.civilWorks?.roofWaterproofing?.waterproofMembrane || 'N/A']
            ];

            doc.autoTable({
                startY: civilY + 5,
                body: civilData,
                theme: 'grid',
                margin: { left: 20, right: 20 }
            });

            // Plumbing Summary
            const plumbingY = doc.lastAutoTable.finalY + 10;
            doc.setFontSize(16);
            doc.setTextColor(37, 99, 235);
            doc.text('PLUMBING & SANITARY WORKS', 20, plumbingY);

            const plumbingData = [
                ['Water Source:', inspection.plumbingWorks?.waterSupplySystem?.source || 'N/A'],
                ['Pipe Material:', inspection.plumbingWorks?.waterSupplySystem?.pipeMaterial || 'N/A'],
                ['Tank Leakage:', inspection.plumbingWorks?.waterTanks?.leakage || 'N/A'],
                ['Geyser Safety:', inspection.plumbingWorks?.geyserGas?.safetyValveInstalled || 'N/A']
            ];

            doc.autoTable({
                startY: plumbingY + 5,
                body: plumbingData,
                theme: 'grid',
                margin: { left: 20, right: 20 }
            });

            // Electrical Summary
            const electricalY = doc.lastAutoTable.finalY + 10;
            doc.setFontSize(16);
            doc.setTextColor(37, 99, 235);
            doc.text('ELECTRICAL & SOLAR WORKS', 20, electricalY);

            const electricalData = [
                ['Earthing:', inspection.electricalWorks?.earthingProtection?.earthPit || 'N/A'],
                ['RCD/ELCB:', inspection.electricalWorks?.distributionBoards?.rcdElcb || 'N/A'],
                ['Wiring Safety:', inspection.electricalWorks?.wiringSystem?.exposedWiring === 'Yes' ? '⚠️ Exposed' : 'OK'],
                ['Solar System:', inspection.electricalWorks?.solarSystem?.equipmentQuality || 'N/A']
            ];

            doc.autoTable({
                startY: electricalY + 5,
                body: electricalData,
                theme: 'grid',
                margin: { left: 20, right: 20 }
            });

            // Recommendations Section
            const recommendationsY = doc.lastAutoTable.finalY + 15;
            doc.setFontSize(16);
            doc.setTextColor(16, 185, 129); // Green color
            doc.text('RECOMMENDATIONS', 20, recommendationsY);

            const recommendations = generateRecommendations(inspection);
            const recBody = recommendations.map(rec => [rec]);

            doc.autoTable({
                startY: recommendationsY + 5,
                body: recBody,
                theme: 'grid',
                headStyles: { fillColor: [16, 185, 129], textColor: 255 },
                margin: { left: 20, right: 20 }
            });

            // Footer
            const footerY = doc.lastAutoTable.finalY + 20;
            doc.setFontSize(10);
            doc.setTextColor(100, 100, 100);
            doc.text('Report generated on: ' + new Date().toLocaleDateString(), 20, footerY);
            doc.text('This is an automated inspection report. For detailed analysis, consult a professional.', 105, footerY + 10, { align: 'center' });
            doc.text('Page 1 of 1', 190, footerY, { align: 'right' });

            // Save PDF
            doc.save(`Inspection_Report_${inspection.inspectionNumber}.pdf`);

            setReportGenerated(true);
            setTimeout(() => setReportGenerated(false), 3000);

        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Failed to generate PDF report');
        } finally {
            setGeneratingPDF(false);
        }
    };

    const generateRecommendations = (inspection) => {
        const recommendations = [];

        // Civil recommendations
        if (parseFloat(inspection.civilWorks?.crackAssessment?.width) > 2) {
            recommendations.push('Immediate structural assessment required for cracks wider than 2mm');
        }

        if (inspection.civilWorks?.foundation?.differentialSettlement === 'Severe') {
            recommendations.push('Foundation stabilization required');
        }

        // Electrical recommendations
        if (inspection.electricalWorks?.earthingProtection?.earthPit === 'Absent') {
            recommendations.push('Install earth pit immediately - HIGH FIRE RISK');
        }

        if (inspection.electricalWorks?.wiringSystem?.exposedWiring === 'Yes') {
            recommendations.push('Conceal exposed electrical wiring for safety');
        }

        // Plumbing recommendations
        if (inspection.plumbingWorks?.waterTanks?.leakage === 'Yes') {
            recommendations.push('Repair water tank leakage to prevent water damage');
        }

        if (inspection.plumbingWorks?.geyserGas?.safetyValveInstalled === 'No') {
            recommendations.push('Install safety valve on geyser to prevent accidents');
        }

        // General recommendations
        if (inspection.summary?.confidenceScore < 60) {
            recommendations.push('Consider professional consultation before purchase/renovation');
        }

        if (recommendations.length === 0) {
            recommendations.push('No major issues detected. Regular maintenance recommended.');
        }

        return recommendations;
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading inspection data...</p>
            </div>
        );
    }

    if (!inspection) {
        return (
            <div className="error-container">
                <h2>Inspection not found</h2>
                <button onClick={() => navigate('/inspections')} className="btn-primary">
                    ← Back to Inspections
                </button>
            </div>
        );
    }

    return (
        <div className="pdf-report-page">
            <div className="report-header">
                <button onClick={() => navigate(`/inspections/${id}`)} className="back-btn">
                    ← Back to Details
                </button>
                <h1>📄 Generate PDF Report</h1>
                <div className="header-info">
                    <span className="inspection-id">{inspection.inspectionNumber}</span>
                    <span className="site-name">{inspection.basicInfo?.siteName}</span>
                </div>
            </div>

            <div className="report-preview">
                <div className="preview-card">
                    <h3>Report Preview</h3>

                    <div className="preview-header">
                        <div className="company-logo">
                            <h2>🏢 Building Inspection Report</h2>
                            <p>Professional Building Inspection Services</p>
                        </div>
                    </div>

                    <div className="preview-section">
                        <h4>Inspection Details</h4>
                        <div className="preview-grid">
                            <div className="preview-item">
                                <span className="label">Inspection Number:</span>
                                <span className="value">{inspection.inspectionNumber}</span>
                            </div>
                            <div className="preview-item">
                                <span className="label">Site Name:</span>
                                <span className="value">{inspection.basicInfo?.siteName}</span>
                            </div>
                            <div className="preview-item">
                                <span className="label">Client:</span>
                                <span className="value">{inspection.basicInfo?.clientName}</span>
                            </div>
                            <div className="preview-item">
                                <span className="label">Inspection Date:</span>
                                <span className="value">{new Date(inspection.submittedAt).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>

                    <div className="preview-section">
                        <h4>Risk Assessment</h4>
                        <div className="risk-preview">
                            <div className="risk-item">
                                <span className="label">Risk Level:</span>
                                <span className={`value risk-${inspection.summary?.riskLevel?.toLowerCase()}`}>
                                    {getRiskEmoji(inspection.summary?.riskLevel)} {inspection.summary?.riskLevel}
                                </span>
                            </div>
                            <div className="risk-item">
                                <span className="label">Confidence Score:</span>
                                <span className="value">{inspection.summary?.confidenceScore || 0}%</span>
                            </div>
                        </div>
                    </div>

                    {inspection.summary?.criticalDefects?.length > 0 && (
                        <div className="preview-section critical-section">
                            <h4>⚠️ Critical Defects</h4>
                            <ul className="defects-list">
                                {inspection.summary.criticalDefects.map((defect, index) => (
                                    <li key={index}>{defect}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className="preview-section">
                        <h4>Key Findings</h4>
                        <div className="findings-grid">
                            <div className="finding-item">
                                <span className="label">Civil Works:</span>
                                <span className="value">
                                    {inspection.civilWorks?.foundation?.foundationType || 'N/A'}
                                </span>
                            </div>
                            <div className="finding-item">
                                <span className="label">Plumbing:</span>
                                <span className="value">
                                    {inspection.plumbingWorks?.waterSupplySystem?.source || 'N/A'}
                                </span>
                            </div>
                            <div className="finding-item">
                                <span className="label">Electrical:</span>
                                <span className="value">
                                    {inspection.electricalWorks?.earthingProtection?.earthPit || 'N/A'}
                                </span>
                            </div>
                            <div className="finding-item">
                                <span className="label">Total Photos:</span>
                                <span className="value">
                                    {Object.values(inspection.photos || {}).flat().length || 0}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="report-controls">
                    <button
                        onClick={generatePDF}
                        disabled={generatingPDF}
                        className="generate-pdf-btn"
                    >
                        {generatingPDF ? (
                            <>
                                <span className="spinner-small"></span>
                                Generating PDF...
                            </>
                        ) : (
                            '📄 Generate PDF Report'
                        )}
                    </button>

                    <button
                        onClick={() => window.print()}
                        className="print-btn"
                    >
                        🖨️ Print Report
                    </button>

                    <button
                        onClick={() => navigate(`/inspections/${id}`)}
                        className="back-details-btn"
                    >
                        ← Back to Details
                    </button>
                </div>

                {reportGenerated && (
                    <div className="success-message">
                        ✅ PDF report generated successfully!
                    </div>
                )}

                <div className="report-info">
                    <h4>📋 Report Features:</h4>
                    <ul>
                        <li>Professional layout with company branding</li>
                        <li>Complete inspection details and findings</li>
                        <li>Risk assessment and confidence score</li>
                        <li>Critical defects list (if any)</li>
                        <li>Expert recommendations</li>
                        <li>Automatically generated timestamp</li>
                        <li>Ready for printing and sharing</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default InspectionReportPDF;