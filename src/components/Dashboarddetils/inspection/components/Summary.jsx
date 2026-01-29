// src/pages/inspections/components/SummaryCard.jsx
import React from 'react';
import { calculateConfidenceScore, calculateRiskLevel } from '../riskCalculation';

const SummaryCard = ({ formData, photos, onSave, onSubmit, isSubmitting }) => {
    const confidenceScore = calculateConfidenceScore(formData);
    const riskLevel = calculateRiskLevel(formData);
    
    const criticalDefects = [];
    
    // Check for critical issues
    if (parseFloat(formData.civilWorks?.crackAssessment?.width) > 2) {
        criticalDefects.push(`Crack width exceeds 2mm: ${formData.civilWorks.crackAssessment.width}mm`);
    }
    
    if (formData.electricalWorks?.earthingProtection?.earthPit === 'Absent') {
        criticalDefects.push('Earth pit is absent (HIGH FIRE RISK)');
    }
    
    if (formData.civilWorks?.foundation?.differentialSettlement === 'Severe') {
        criticalDefects.push('Severe differential settlement detected');
    }
    
    const totalPhotos = Object.values(photos).flat().length;

    return (
        <div className="summary-card">
            <h3>🔚 FINAL AUTO OUTPUT</h3>
            
            <div className="summary-grid">
                <div className="summary-item risk-level">
                    <div className="summary-label">Risk Level:</div>
                    <div className={`risk-badge risk-${riskLevel.toLowerCase()}`}>
                        {riskLevel === 'High' ? '🔴 High' : 
                         riskLevel === 'Medium' ? '🟡 Medium' : '🟢 Low'}
                    </div>
                </div>
                
                <div className="summary-item confidence-score">
                    <div className="summary-label">Buyer Confidence Score:</div>
                    <div className="score-value">{confidenceScore}%</div>
                </div>
                
                <div className="summary-item photo-count">
                    <div className="summary-label">Photo Evidence:</div>
                    <div className="photo-value">{totalPhotos} photos attached</div>
                </div>
            </div>
            
            {criticalDefects.length > 0 && (
                <div className="critical-defects">
                    <h4>⚠️ Critical Defects List</h4>
                    <ul>
                        {criticalDefects.map((defect, index) => (
                            <li key={index}>{defect}</li>
                        ))}
                    </ul>
                </div>
            )}
            
            <div className="summary-actions">
                <button 
                    type="button" 
                    onClick={onSave}
                    className="save-summary"
                >
                    💾 Save Final Draft
                </button>
                
                <button 
                    type="button" 
                    onClick={onSubmit}
                    disabled={isSubmitting}
                    className="generate-pdf"
                >
                    📄 Generate PDF Report
                </button>
                
                <button 
                    type="button" 
                    onClick={onSubmit}
                    disabled={isSubmitting}
                    className="submit-inspection"
                >
                    {isSubmitting ? 'Submitting...' : '✅ Submit Inspection'}
                </button>
            </div>
        </div>
    );
};

export default SummaryCard;