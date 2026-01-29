// src/pages/inspections/InspectionsList.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
// import { getAllInspections, deleteInspection, exportData } from './dataPersistenceIndexedDB';
import "../../styles/Dashboard/components/inspection.css";
import { getRiskColor, getRiskEmoji } from './riskcalculation';


const InspectionsList = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [inspections, setInspections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [message, setMessage] = useState('');

    useEffect(() => {
        loadInspections();
        if (location.state?.message) {
            setMessage(location.state.message);
            setTimeout(() => setMessage(''), 3000);
        }
    }, [location]);

    const loadInspections = async () => {
        setLoading(true);
        try {
            const data = await getAllInspections();
            setInspections(data);
        } catch (error) {
            console.error('Error loading inspections:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (window.confirm('Are you sure you want to delete this inspection? This action cannot be undone.')) {
            try {
                await deleteInspection(id);
                loadInspections();
            } catch (error) {
                console.error('Error deleting inspection:', error);
            }
        }
    };

    const handleExport = async () => {
        try {
            const data = await exportData();
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `inspections-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error exporting data:', error);
        }
    };

    const filteredInspections = inspections.filter(inspection => {
        // Filter by risk level
        if (filter !== 'all' && inspection.summary?.riskLevel !== filter) return false;

        // Search filter
        if (searchTerm) {
            const searchLower = searchTerm.toLowerCase();
            const matches =
                inspection.inspectionNumber?.toLowerCase().includes(searchLower) ||
                inspection.basicInfo?.clientName?.toLowerCase().includes(searchLower) ||
                inspection.basicInfo?.siteName?.toLowerCase().includes(searchLower) ||
                inspection.basicInfo?.location?.toLowerCase().includes(searchLower);

            return matches;
        }

        return true;
    });

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const formatDateTime = (dateString) => {
        return new Date(dateString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="inspections-list-page">
            {/* Header */}
            <div className="page-header">
                <div>
                    <h1>📋 Inspection Reports</h1>
                    <p className="subtitle">All saved inspections ({inspections.length} total)</p>
                </div>
                <div className="header-actions">
                    <button
                        className="btn-primary"
                        onClick={() => navigate('/inspections/new')}
                    >
                        ＋ New Inspection
                    </button>
                    <button
                        className="btn-secondary"
                        onClick={handleExport}
                    >
                        📥 Export Data
                    </button>
                </div>
            </div>

            {message && (
                <div className="success-message">
                    ✅ {message}
                </div>
            )}

            {/* Filters */}
            <div className="filters-container">
                <div className="search-box">
                    <input
                        type="text"
                        placeholder="Search by client, site, or location..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="filter-buttons">
                    <button
                        className={filter === 'all' ? 'active' : ''}
                        onClick={() => setFilter('all')}
                    >
                        All ({inspections.length})
                    </button>
                    <button
                        className={filter === 'High' ? 'active' : ''}
                        onClick={() => setFilter('High')}
                    >
                        🔴 High Risk ({inspections.filter(i => i.summary?.riskLevel === 'High').length})
                    </button>
                    <button
                        className={filter === 'Medium' ? 'active' : ''}
                        onClick={() => setFilter('Medium')}
                    >
                        🟡 Medium ({inspections.filter(i => i.summary?.riskLevel === 'Medium').length})
                    </button>
                    <button
                        className={filter === 'Low' ? 'active' : ''}
                        onClick={() => setFilter('Low')}
                    >
                        🟢 Low ({inspections.filter(i => i.summary?.riskLevel === 'Low').length})
                    </button>
                </div>
            </div>

            {/* Inspections List */}
            {loading ? (
                <div className="loading">
                    <div className="spinner"></div>
                    <p>Loading inspections...</p>
                </div>
            ) : filteredInspections.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">📋</div>
                    <h3>No inspections found</h3>
                    <p>{searchTerm ? 'Try a different search term' : 'Start by creating a new inspection!'}</p>
                    <button
                        className="btn-primary"
                        onClick={() => navigate('/inspections/new')}
                    >
                        ＋ Create First Inspection
                    </button>
                </div>
            ) : (
                <>
                    <div className="inspections-grid">
                        {filteredInspections.map((inspection) => (
                            <div
                                key={inspection.id}
                                className="inspection-card"
                                onClick={() => navigate(`/inspections/${inspection.id}`)}
                            >
                                <div className="card-header">
                                    <div>
                                        <h3>{inspection.basicInfo?.siteName || 'Unnamed Site'}</h3>
                                        <div className="inspection-id">{inspection.inspectionNumber}</div>
                                    </div>
                                    <div
                                        className="status-badge"
                                        style={{
                                            backgroundColor: getRiskColor(inspection.summary?.riskLevel),
                                            color: 'white'
                                        }}
                                    >
                                        {getRiskEmoji(inspection.summary?.riskLevel)} {inspection.summary?.riskLevel || 'Unknown'}
                                    </div>
                                </div>

                                <div className="card-content">
                                    <div className="info-row">
                                        <span className="label">Client:</span>
                                        <span className="value">{inspection.basicInfo?.clientName || 'N/A'}</span>
                                    </div>
                                    <div className="info-row">
                                        <span className="label">Location:</span>
                                        <span className="value">{inspection.basicInfo?.location || 'N/A'}</span>
                                    </div>
                                    <div className="info-row">
                                        <span className="label">Type:</span>
                                        <span className="value">{inspection.basicInfo?.buildingType || 'N/A'}</span>
                                    </div>
                                    <div className="info-row">
                                        <span className="label">Floors:</span>
                                        <span className="value">{inspection.basicInfo?.floors || 'N/A'}</span>
                                    </div>
                                    <div className="info-row">
                                        <span className="label">Confidence:</span>
                                        <span className="value confidence-value">
                                            {inspection.summary?.confidenceScore || 0}%
                                        </span>
                                    </div>
                                    <div className="info-row">
                                        <span className="label">Submitted:</span>
                                        <span className="value">{formatDate(inspection.summary?.submittedAt)}</span>
                                    </div>
                                    <div className="info-row">
                                        <span className="label">Photos:</span>
                                        <span className="value">{Object.values(inspection.photos || {}).flat().length || 0}</span>
                                    </div>
                                </div>

                                <div className="card-actions">
                                    <button
                                        className="view-btn"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            navigate(`/inspections/${inspection.id}`);
                                        }}
                                    >
                                        👁️ View Details
                                    </button>
                                    <button
                                        className="delete-btn"
                                        onClick={(e) => handleDelete(inspection.id, e)}
                                    >
                                        🗑️ Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Summary Stats */}
                    <div className="summary-stats">
                        <div className="stat-card">
                            <div className="stat-value">{inspections.length}</div>
                            <div className="stat-label">Total Inspections</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">
                                {inspections.filter(i => i.summary?.riskLevel === 'High').length}
                            </div>
                            <div className="stat-label">High Risk</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">
                                {Math.round(inspections.reduce((acc, i) => acc + (i.summary?.confidenceScore || 0), 0) / inspections.length) || 0}%
                            </div>
                            <div className="stat-label">Avg. Confidence</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">
                                {inspections.reduce((acc, i) => acc + Object.values(i.photos || {}).flat().length, 0)}
                            </div>
                            <div className="stat-label">Total Photos</div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default InspectionsList;