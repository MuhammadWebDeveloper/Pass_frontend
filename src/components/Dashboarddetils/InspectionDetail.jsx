import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/Dashboard/InspectionDetail.css';

const InspectionDetail = ({ inspection, user, onClose, onEdit, onComplete }) => {
    const navigate = useNavigate();
    const [status, setStatus] = useState(inspection.status || 'draft');
    const [updating, setUpdating] = useState(false);
    const [updateMessage, setUpdateMessage] = useState({ type: '', text: '' });

    // Status options
    const statusOptions = [
        { value: 'draft', label: 'Draft' },
        { value: 'in-progress', label: 'In Progress' },
        // { value: 'review', label: 'Pending Review' },
        { value: 'completed', label: 'Completed' },
        // { value: 'archived', label: 'Archived' }
    ];

    // Status badge helpers
    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'status-completed';
            case 'in-progress': return 'status-in-progress';
            default: return 'status-draft';
        }
    };

    const getStatusText = (status) => {
        const statusMap = {
            'completed': 'Completed',
            'in-progress': 'In Progress',
            'draft': 'Draft'
        };
        return statusMap[status] || status;
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleString();
    };

    const sections = ['civil', 'plumbing', 'electrical'];

    // Update status function with better error handling
    const handleStatusUpdate = async () => {
        if (status === inspection.status) {
            setUpdateMessage({
                type: 'info',
                text: 'Status is already set to this value'
            });
            return;
        }

        setUpdating(true);
        setUpdateMessage({ type: '', text: '' });

        try {
            const token = localStorage.getItem("token");
            if (!token) {
                throw new Error('No authentication token found');
            }

            console.log('📤 Sending status update request:', {
                inspectionId: inspection._id,
                newStatus: status,
                currentStatus: inspection.status
            });

            const response = await axios.put(
                `http://localhost:6565/api/auth/inspections/${inspection._id}/status`,
                { status },
                {
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    timeout: 10000 // 10 second timeout
                }
            );

            console.log('✅ Status update response:', response.data);

            if (response.data.success) {
                setUpdateMessage({
                    type: 'success',
                    text: `✓ Status updated to "${getStatusText(status)}"`
                });

                // Update the inspection in parent component if callback exists
                if (onComplete) {
                    onComplete({
                        ...inspection,
                        status: status,
                        updatedAt: new Date().toISOString()
                    });
                }
            }
        } catch (error) {
            console.error('❌ Error updating status:', error);

            let errorMessage = 'Failed to update status';

            if (error.response) {
                // Server responded with error
                errorMessage = error.response.data?.message || error.response.statusText;
            } else if (error.request) {
                // Request made but no response
                if (error.code === 'ECONNABORTED') {
                    errorMessage = 'Request timeout. Please check your connection.';
                } else {
                    errorMessage = 'Network error. Please check your connection.';
                }
            } else {
                // Other errors
                errorMessage = error.message;
            }

            setUpdateMessage({
                type: 'error',
                text: errorMessage
            });

            // Revert to original status on error
            setStatus(inspection.status);
        } finally {
            setUpdating(false);
        }
    };

    // Handle Enter key press for status update
    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !updating && status !== inspection.status) {
            handleStatusUpdate();
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <div className="modal-title-group">
                        <h2 className="modal-title">Inspection Details</h2>
                        <span className={`status-badge ${getStatusColor(inspection.status)}`}>
                            {getStatusText(inspection.status)}
                        </span>
                    </div>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                {/* Update Message */}
                {updateMessage.text && (
                    <div className={`update-message ${updateMessage.type}`}>
                        <div className="message-content">
                            {updateMessage.type === 'success' && '✓ '}
                            {updateMessage.type === 'error' && '⚠ '}
                            {updateMessage.type === 'info' && 'ℹ '}
                            {updateMessage.text}
                        </div>
                        {updateMessage.type !== 'info' && (
                            <button
                                className="message-close"
                                onClick={() => setUpdateMessage({ type: '', text: '' })}
                            >
                                ×
                            </button>
                        )}
                    </div>
                )}

                {/* Status Update Section */}
                <div className="status-update-section">
                    <div className="status-update-header">
                        <div className="detail-label">Update Status</div>
                        <div className="current-status-display">
                            Current: <span className={`current-status ${getStatusColor(inspection.status)}`}>
                                {getStatusText(inspection.status)}
                            </span>
                        </div>
                    </div>

                    <div className="status-controls">
                        <div className="status-select-wrapper">
                            <select
                                className="status-select"
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                onKeyPress={handleKeyPress}
                                disabled={updating}
                            >
                                {statusOptions.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <div className="select-arrow">▼</div>
                        </div>

                        <button
                            className="btn btn-status-update"
                            onClick={handleStatusUpdate}
                            disabled={updating || status === inspection.status}
                        >
                            {updating ? (
                                <>
                                    <span className="spinner"></span>
                                    Updating...
                                </>
                            ) : 'Update Status'}
                        </button>
                    </div>

                    {status !== inspection.status && (
                        <div className="status-change-info">
                            Changing from <strong>{getStatusText(inspection.status)}</strong> to <strong>{getStatusText(status)}</strong>
                        </div>
                    )}
                </div>

                {/* Info */}
                <div className="inspection-detail-grid">
                    <div className="detail-group">
                        <div className="detail-label">Client</div>
                        <div className="detail-value">{inspection.client?.name || 'N/A'}</div>
                    </div>

                    <div className="detail-group">
                        <div className="detail-label">Inspector</div>
                        <div className="detail-value">{inspection.inspector?.name || user?.name || 'N/A'}</div>
                    </div>

                    <div className="detail-group">
                        <div className="detail-label">Created</div>
                        <div className="detail-value">{formatDate(inspection.createdAt)}</div>
                    </div>

                    <div className="detail-group">
                        <div className="detail-label">Last Updated</div>
                        <div className="detail-value">{formatDate(inspection.updatedAt)}</div>
                    </div>
                </div>

                {/* Address */}
                <div className="detail-section">
                    <div className="detail-label">Property Address</div>
                    <div className="detail-value-large">
                        {inspection.propertyAddress || 'N/A'}
                    </div>
                </div>

                {/* Sections - Simple white cards */}
                <div className="detail-section">
                    <div className="detail-label">Inspection Sections</div>
                    <div className="sections-grid">
                        {sections.map((section) => (
                            <div
                                key={section}
                                className="section-card"
                                style={{ cursor: 'pointer' }}
                                onClick={() => {
                                    navigate(`/inspections/${inspection._id}/part?part=${section}`);
                                    onClose();
                                }}
                            >
                                <div className="section-name">
                                    {section.toUpperCase()}
                                </div>
                                <div className="section-status">
                                    Click to Fill
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Actions */}
                <div className="modal-actions">
                    <button className="btn btn-cancel" onClick={onClose}>
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default InspectionDetail;