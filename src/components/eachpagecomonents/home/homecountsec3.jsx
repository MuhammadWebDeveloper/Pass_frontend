import React, { useEffect, useRef, useState } from "react";
import "../../styles/home/homecountsec3.css";

// Helper function for counting animation
const animateCounter = (target, setValue, duration = 2000) => {
  let start = 0;
  const increment = target / (duration / 30);
  const timer = setInterval(() => {
    start += increment;
    if (start >= target) {
      start = target;
      clearInterval(timer);
    }
    setValue(Math.floor(start));
  }, 30);
};

const HouseSection = () => {
  // Counter states
  const [clients, setClients] = useState(0);
  const [projects, setProjects] = useState(0);
  const [reports, setReports] = useState(0);
  const [experience, setExperience] = useState(0);

  // Toggle state for accordion
  const [openAccordion, setOpenAccordion] = useState(null);

  const statsRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(88000, setClients);
            animateCounter(96, setProjects);
            animateCounter(123000, setReports);
            animateCounter(24, setExperience);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.5 }
    );

    if (statsRef.current) observer.observe(statsRef.current);

    return () => {
      if (statsRef.current) observer.unobserve(statsRef.current);
    };
  }, []);

  // Toggle accordion helper
  const handleAccordionToggle = (index) => {
    setOpenAccordion((prev) => (prev === index ? null : index));
  };

  return (
    <section className="house-section">
      <div className="house-section__container">
        <div className="house-section__content">
          <h2 className="house-section__title">
            Trust Your Home to Our Skilled Inspectors
          </h2>

          <p className="house-section__description">
            We inspect homes thoroughly from foundation to finish. Our experts
            ensure every corner meets quality and safety standards, providing
            peace of mind for buyers and homeowners alike.
          </p>

          {/* Services List */}
          <div className="house-section__list-grid">
            <ul className="house-section__list">
              {/* Accordion Item */}
              <li
                className="house-section__accordion"
                onClick={() => handleAccordionToggle(0)}
              >
                <div className="house-section__accordion-header">
                  <div className="house-section__accordion-left">
                    <span className="house-section__icon">&#10003;</span>
                    <span>Grey Structure</span>
                  </div>
                  <span
                    className={`house-section__chevron ${openAccordion === 0 ? "rotate" : ""
                      }`}
                  >
                    &#9660;
                  </span>
                </div>

                {openAccordion === 0 && (
                  <div className="house-section__details">
                    <ul className="house-section__details-list">
                      <li>✔ Foundation</li>
                      <li>✔ Columns</li>
                      <li>✔ Beams</li>
                      <li>✔ Slab</li>
                      <li>✔ Stairs</li>
                      <li>✔ Brick Works</li>
                      <li>✔ Door & Window Frames</li>
                    </ul>
                  </div>
                )}
              </li>

              {/* Static Items */}
              <li>
                <span className="house-section__icon">&#10003;</span>
                <span> Plumbing Inspection</span>
              </li>
              <li>
                <span className="house-section__icon">&#10003;</span>
                <span> Electrical Inspection</span>
              </li>
              <li>
                <span className="house-section__icon">&#10003;</span>
                <span> Solar System Inspection</span>
              </li>
              <li>
                <span className="house-section__icon">&#10003;</span>
                <span> Roof & Boundary Wall Quality</span>
              </li>
              <li>
                <span className="house-section__icon">&#10003;</span>
                <span> Flooring & Finishes</span>
              </li>
            </ul>

            <ul className="house-section__list">
              <li>
                <span className="house-section__icon">&#10003;</span>
                HVAC & Ventilation Checks
              </li>
              <li>
                <span className="house-section__icon">&#10003;</span>
                Safety & Compliance Reports
              </li>
              <li>
                <span className="house-section__icon">&#10003;</span>
                Detailed Digital Report
              </li>
              <li>
                <span className="house-section__icon">&#10003;</span>
                Recommendations for Buyers
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="house-section__stats" ref={statsRef}>
        <div className="house-section__stat-card">
          <div className="house-section__stat-number">
            {clients.toLocaleString()}+
          </div>
          <div className="house-section__stat-label">Happy Clients</div>
        </div>

        <div className="house-section__stat-card">
          <div className="house-section__stat-number">{projects}%</div>
          <div className="house-section__stat-label">Completed Projects</div>
        </div>

        <div className="house-section__stat-card">
          <div className="house-section__stat-number">
            {reports.toLocaleString()}+
          </div>
          <div className="house-section__stat-label">Reports Generated</div>
        </div>

        <div className="house-section__stat-card">
          <div className="house-section__stat-number">{experience}+ </div>
          <div className="house-section__stat-label">Years of Experience</div>
        </div>
      </div>
    </section>
  );
};

export default HouseSection;
