import React from 'react';
import '../styles/Dashboard/QuickActions.css';

const QuickActions = ({
    onNewInspection,
    onGenerateReport,
    onUploadPhotos,
    onExportData
}) => {
    const actions = [
        {
            label: 'New Inspection',
            icon: '🏠',
            color: '#C09B50',
            onClick: onNewInspection
        },
        {
            label: 'Generate Report',
            icon: '📊',
            color: '#3498DB',
            onClick: onGenerateReport
        },
        {
            label: 'Upload Photos',
            icon: '📸',
            color: '#9B59B6',
            onClick: onUploadPhotos
        },
        {
            label: 'Export Data',
            icon: '📥',
            color: '#1ABC9C',
            onClick: onExportData
        }
    ];

    return (
        <div className="dashboard-card">
            <h3 className="card-title">Quick Actions</h3>
            <div className="quick-actions-grid">
                {actions.map((action, index) => (
                    <button
                        key={index}
                        className="quick-action-btn"
                        onClick={action.onClick}
                        style={{ backgroundColor: action.color }}
                    >
                        <span className="action-icon">{action.icon}</span>
                        <span className="action-label">{action.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default QuickActions;