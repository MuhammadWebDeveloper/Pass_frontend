import React from 'react';
import {
  FiRefreshCw,
  FiEye,
  FiEdit2,
  FiCheck,
  FiTrash2,
  FiCalendar,
  FiMapPin,
  FiUser,
  FiAlertCircle
} from 'react-icons/fi';
import '../styles/Dashboard/InspectionTable.css';

const InspectionTable = ({
  inspections,
  loading,
  onRefresh,
  onViewDetails,
  onEdit,
  onComplete,
  onDelete
}) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'status-completed';
      case 'in_progress': return 'status-in-progress';
      case 'pending_review': return 'status-pending';
      case 'scheduled': return 'status-scheduled';
      default: return 'status-draft';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusText = (status) => {
    const statusMap = {
      'completed': 'Completed',
      'in_progress': 'In Progress',
      'pending_review': 'Pending Review',
      'scheduled': 'Scheduled',
      'draft': 'Draft'
    };
    return statusMap[status] || status;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <FiCheck size={12} />;
      case 'in_progress': return <FiRefreshCw size={12} />;
      case 'pending_review': return <FiAlertCircle size={12} />;
      case 'scheduled': return <FiCalendar size={12} />;
      default: return <FiAlertCircle size={12} />;
    }
  };

  if (loading) {
    return (
      <div className="dashboard-card loading-container">
        <div className="card-header">
          <h3 className="card-title">Recent Inspections</h3>
          <div className="refresh-placeholder"></div>
        </div>

        <div className="skeleton-container">
          {/* Skeleton header */}
          <div className="skeleton-row header">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton-cell skeleton-header-cell"></div>
            ))}
          </div>

          {/* Skeleton rows */}
          {[...Array(5)].map((_, rowIndex) => (
            <div key={rowIndex} className="skeleton-row">
              {[...Array(6)].map((_, cellIndex) => (
                <div key={cellIndex} className="skeleton-cell">
                  <div className="skeleton-text"></div>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Loading overlay */}
        <div className="loading-overlay">
          <div className="loading-content">
            <div className="spinner-container">
              <div className="spinner"></div>
              <FiRefreshCw className="spinner-icon" />
            </div>
            <p className="loading-text">Loading inspections...</p>
          </div>
        </div>
      </div>
    );
  }

  if (inspections.length === 0) {
    return (
      <div className="dashboard-card empty-state">
        <FiAlertCircle className="empty-icon" />
        <p>No inspections found.</p>
        <p>Create your first inspection to get started!</p>
      </div>
    );
  }

  return (
    <div className="dashboard-card">
      <div className="card-header">
        <h3 className="card-title">Recent Inspections</h3>
        <button
          className="btn-refresh"
          onClick={onRefresh}
          title="Refresh"
          disabled={loading}
        >
          <FiRefreshCw className={`refresh-icon ${loading ? 'spin' : ''}`} />
          <span className="refresh-text">Refresh</span>
        </button>
      </div>

      <div className="table-responsive">
        <table className="inspection-table">
          <thead>
            <tr>
              <th className="column-id">
                <FiUser className="column-icon" />
                <span className="column-text">ID</span>
              </th>
              <th className="column-property">
                <FiMapPin className="column-icon" />
                <span className="column-text">Property</span>
              </th>
              <th className="column-client">
                <FiUser className="column-icon" />
                <span className="column-text">Client</span>
              </th>
              <th className="column-status">
                <FiCheck className="column-icon" />
                <span className="column-text">Status</span>
              </th>
              <th className="column-date">
                <FiCalendar className="column-icon" />
                <span className="column-text">Date</span>
              </th>
              <th className="column-actions">
                <FiEye className="column-icon" />
                <span className="column-text">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {inspections.slice(0, 10).map((inspection) => (
              <tr key={inspection._id} className="table-row">
                <td className="inspection-id">
                  <div className="id-content">
                    <span className="id-prefix">INSP-</span>
                    {inspection.inspectionId || inspection._id?.slice(-6)}
                  </div>
                </td>
                <td className="property-cell">
                  <div className="property-content">
                    <FiMapPin className="cell-icon" />
                    <span className="property-text">
                      {inspection.propertyAddress || 'N/A'}
                    </span>
                  </div>
                </td>
                <td className="client-cell">
                  <div className="client-content">
                    <FiUser className="cell-icon" />
                    <span className="client-text">
                      {inspection.client?.name || 'N/A'}
                    </span>
                  </div>
                </td>
                <td className="status-cell">

                  <span className={`status-badge ${getStatusColor(inspection.status)}`}>
                     {getStatusIcon(inspection.status)}
                     <span className="status-text"> {getStatusText(inspection.status)}</span>
                  </span>
                </td>
                <td className="date-cell">
                  <div className="date-content">
                    <FiCalendar className="cell-icon" />
                    <span className="date-text">

                      {formatDate(inspection.createdAt)}
                    </span>
                  </div>
                </td>
                <td className="actions-cell">
                  <div className="action-buttons">
                    {/* <button
                      className="action-btn view-btn"
                      onClick={() => onViewDetails(inspection)}
                      title="View Details"
                    >
                      <FiEye className="action-icon" />
                      <span className="action-text">View</span>
                    </button> */}
                    <button
                      className="action-btn edit-btn"
                      onClick={() => onEdit(inspection)}
                      title="Edit"
                    >
                      <FiEdit2 className="action-icon" />
                      <span className="action-text">Edit</span>
                    </button>
                    <button
                      className="action-btn complete-btn"
                      onClick={() => onComplete(inspection._id)}
                      disabled={inspection.status === 'completed'}
                      title="Complete"
                    >
                      <FiCheck className="action-icon" />
                      <span className="action-text">Complete</span>
                    </button>
                    <button
                      className="action-btn delete-btn"
                      onClick={() => onDelete(inspection._id)}
                      title="Delete"
                    >
                      <FiTrash2 className="action-icon" />
                      <span className="action-text">Delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InspectionTable;