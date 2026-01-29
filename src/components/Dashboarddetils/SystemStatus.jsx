import React from 'react';
import '../styles/Dashboard/SystemStatus.css';

const SystemStatus = () => {
  const statusItems = [
    { label: 'API Connection', status: 'Connected', color: '#27AE60', icon: '✅' },
    { label: 'Database', status: 'Operational', color: '#27AE60', icon: '✅' },
    { label: 'Storage', status: '65% used', color: '#F39C12', icon: '⚠️' }
  ];

  return (
    <div className="dashboard-card">
      <h3 className="card-title">System Status</h3>
      <ul className="status-list">
        {statusItems.map((item, index) => (
          <li key={index} className="status-item">
            <span className="status-icon">{item.icon}</span>
            <span className="status-label">{item.label}</span>
            <span className="status-value" style={{ color: item.color }}>
              {item.status}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SystemStatus;