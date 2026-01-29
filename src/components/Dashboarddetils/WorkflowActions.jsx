import React from 'react';
import '../styles/Dashboard/WorkflowActions.css';

const WorkflowActions = ({ inspection, onSectionUpdate, onComplete }) => {
  const workflowItems = [
    { id: 'civil', label: 'Civil', icon: '🏗️', color: '#3498DB' },
    { id: 'plumbing', label: 'Plumbing', icon: '🚰', color: '#9B59B6' },
    { id: 'electrical', label: 'Electrical', icon: '⚡', color: '#F39C12' },
    { id: 'basic', label: 'Basic', icon: '📝', color: '#1ABC9C' },
    { id: 'complete', label: 'Complete', icon: '🔒', color: '#27AE60' }
  ];

  return (
    <div className="dashboard-card workflow-card">
      <h3 className="card-title">Workflow: {inspection.property?.address}</h3>
      <div className="workflow-grid">
        {workflowItems.map((item) => (
          <button
            key={item.id}
            className={`workflow-btn ${item.id}`}
            onClick={() => item.id === 'complete' ? onComplete(inspection._id) : onSectionUpdate(inspection._id, item.id)}
            disabled={item.id === 'complete' && inspection.status === 'completed'}
            style={{ backgroundColor: item.color }}
          >
            <span className="workflow-icon">{item.icon}</span>
            <span className="workflow-label">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default WorkflowActions;