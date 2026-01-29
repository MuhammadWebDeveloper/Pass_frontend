import React from 'react';
import '../../styles/services/servicessec1.css';
import servicesimg from "../../../assets/servies.jpg"
const Serviceslist = () => {
    const servicesData = [
        {
            id: "01",
            title: "Property Assessment",
            desc: "A comprehensive evaluation of the property’s condition, value, and overall readiness, helping you make confident and informed investment decisions."
        },
        {
            id: "02",
            title: "Structural Evaluation",
            desc: "Detailed analysis of structural elements including foundations, columns, beams, and slabs to identify defects, weaknesses, or long-term risks."
        },
        {
            id: "03",
            title: "Risk Analysis",
            desc: "Identification and assessment of potential safety, financial, and structural risks that may impact the property’s performance and durability."
        },
        {
            id: "04",
            title: "Compliance Inspection",
            desc: "Verification that the property complies with applicable building codes, safety standards, and regulatory requirements before purchase or handover."
        },
        {
            id: "05",
            title: "Consultation Services",
            desc: "Professional consultation to guide clients through inspections, repairs, renovations, and investment decisions with expert technical insight."
        },
        {
            id: "06",
            title: "Technical Reporting",
            desc: "Clear, detailed, and professionally documented inspection reports including findings, recommendations, and photographic evidence for transparency."
        }
    ];


    return (
        <section className="services-section">
            <div className="services-container">
                {/* Left Column */}
                <div className="services-header">
                    <h2 className="main-title">Our Services</h2>
                    <p className="subtitle">
                        From verification to management and advisory to investment. We take care everything for you. Our company offer following services:
                    </p>
                    <div className="image-wrapper">
                        <img src={servicesimg} alt="Modern House" />
                    </div>
                </div>

                {/* Right Column */}
                <div className="services-list">
                    {servicesData.map((service) => (
                        <div key={service.id} className="service-item">
                            <span className="service-number">{service.id}</span>
                            <h3 className="service-title">{service.title}</h3>
                            <p className="service-desc">{service.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Serviceslist;