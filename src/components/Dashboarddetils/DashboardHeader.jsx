import React from 'react';
import '../styles/Dashboard/dashboardHeader.css';


const DashboardHeader = ({ onNewInspection, onNewClient, onRegister }) => {
  
  return (
    <header className="dashboard-header">
      <div className="header-content">
        <h1 className="dashboard-title">
          <span className="dashboard-icon">🏢</span>
          Building Inspection Dashboard
        </h1>

        <div className="header-actions">
          {/* <button
            className="btn btn-secondary"
            onClick={onRegister}
          >
            <span className="btn-icon">+</span>
            Add Client
          </button> */}

          {/* ✅ Register Button */}
          {/* <button
            className="btn btn-outline"
            onClick={onRegister}
          >
            Register
          </button> */}
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
