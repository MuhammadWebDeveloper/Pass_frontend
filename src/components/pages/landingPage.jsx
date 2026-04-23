// LandingPage.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/landdingPage.css";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="landingpage_landing-page">
      {/* Hero Section */}
      <section className="landingpage_hero-section">
        <h1>Prime Assessment Services</h1>
        <p>
          Professional inspection services to help you select durable and
          sustainable buildings or equipment. Ensuring every detail is perfect
          so you can make informed decisions confidently.
        </p>
      </section>

      {/* Services Section */}
      <section className="landingpage_services-section">
        {/* Building Inspection Card */}
        <div
          className="landingpage_service-card landingpage_building-card"
          onClick={() => navigate("/building")}
        >
          <h2>Building Inspection</h2>
          <p>
            Comprehensive inspection from foundation to finish. Structural,
            plumbing, electrical, and safety assessments for homes and
            buildings.
          </p>
        </div>

        {/* Equipment Inspection Card */}
        <div
          className="landingpage_service-card landingpage_equipment-card"
          onClick={() => navigate("/equipment")}
        >
          <h2>Equipment Inspection</h2>
          <p>
            Inspection of machinery, asphalt equipment, and industrial
            systems. Ensuring operational safety, quality, and compliance.
          </p>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;