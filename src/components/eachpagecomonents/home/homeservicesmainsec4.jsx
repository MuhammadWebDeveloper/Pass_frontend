import React from "react";
import services from "../../../utils/servics.js";
import "../../styles/home/servicesSection4.css";

const ServicesSection = () => {
    return (
        <section className="services-section">
            <div className="services-section__container">
                {/* Intro */}
                <div className="services-section__intro">
                    <div className="services-section__label">
                        <div className="services-section__label-dot"></div>
                        <p>Our Services</p>
                    </div>
                    <h2 className="services-section__title">
                        Let us handle the dirty work so you don’t have to
                    </h2>
                    <p className="services-section__description-text">
                        Ligula semper cras congue vestibulum mattis et elit hac himenaeos.
                        Ulltrices ac si maximus nostra arcu massa vel praesent efficitur class.
                        Conubia est vehicula blandit nisl praesent consectetur vulputate.
                    </p>
                    <span className="services-section__underline"></span>
                </div>

                {/* Cards */}
                <div className="services-section__cards">
                    {services.map((service) => {
                        const Icon = service.icon; // get component reference
                        return (
                            <div key={service.id} className="services-section__card">
                                <h3 className="services-section__card-title">{service.title}</h3>
                                <p className="services-section__card-text">{service.description}</p>
                                <button className="services-section__card-btn">Learn More</button>
                                <div className="services-section__card-icon">
                                    <Icon size={40} color="#c09b50" />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default ServicesSection;
