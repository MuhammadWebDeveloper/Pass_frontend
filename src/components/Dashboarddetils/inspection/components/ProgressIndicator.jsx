// src/pages/inspections/components/ProgressIndicator.jsx
import React from 'react';

const ProgressIndicator = ({ confidenceScore, lastSaved }) => {
    const getRiskLevel = (score) => {
        if (score >= 80) return { level: 'Low', color: '#10b981', emoji: '🟢' };
        if (score >= 60) return { level: 'Medium', color: '#f59e0b', emoji: '🟡' };
        return { level: 'High', color: '#ef4444', emoji: '🔴' };
    };

    const riskInfo = getRiskLevel(confidenceScore);

    return (
        <div className="progress-indicator">
            <div className="confidence-circle">
                <div
                    className="circle-progress"
                    style={{
                        background: `conic-gradient(${riskInfo.color} ${confidenceScore}%, #e5e7eb 0%)`
                    }}
                >
                    <div className="circle-inner">
                        <span className="score">{confidenceScore}%</span>
                    </div>
                </div>
            </div>

            <div className="progress-details">
                <div className="risk-level">
                    <span className="risk-emoji">{riskInfo.emoji}</span>
                    <span className="risk-text">Risk: {riskInfo.level}</span>
                </div>
                <div className="confidence-text">
                    Buyer Confidence Score: <strong>{confidenceScore}%</strong>
                </div>
                {lastSaved && (
                    <div className="last-saved">
                        Last saved: {new Date(lastSaved).toLocaleTimeString()}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProgressIndicator;