import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Dashboard/StatsCards.css";

const StatsCards = ({ stats }) => {
  const navigate = useNavigate();

  const statItems = [
    {
      label: "Total Inspections",
      value: stats.totalInspections,
      color: "#C09B50",
      icon: "📋",
      route: "/inspections",
    },
    {
      label: "Completed Reports",
      value: stats.completedReports,
      color: "#27AE60",
      icon: "✅",
      route: "/reports",
    },
    {
      label: "Total Clients",
      value: stats.totalClients,
      color: "#9B59B6",
      icon: "👥",
      route: "/clients",
    },
    {
      label: "Inspectors",
      value: stats.inspectors,
      color: "#1ABC9C",
      icon: "👨‍🔧",
      route: "/inspectors",
    },
  ];

  return (
    <div className="stats-cards-container">
      {statItems.map((stat, index) => (
        <div
          key={index}
          className="stat-card"
          style={{ backgroundColor: stat.color, cursor: "pointer" }}
          onClick={() => navigate(stat.route)}
        >
          <div className="stat-icon">{stat.icon}</div>
          <div className="stat-value">{stat.value}</div>
          <div className="stat-label">{stat.label}</div>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;
