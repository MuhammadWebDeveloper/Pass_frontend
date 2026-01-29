import React from "react";
import "../../styles/home/homemainsec1.css"; // Make sure to create this CSS file

const HeroSection = () => {
    return (
        <section className="hero-section">
            {/* Overlay */}
            <div className="hero-overlay"></div>

            {/* Content */}
            <div className="hero-content">
                <h1 className="hero-title">
                    Your Trusted Partner <br />
                    For Complete Building Inspections <br />
                    From Foundation To Finish

                </h1>

                <div className="hero-text-container">
                    <div className="hero-text-line"></div>
                    <p className="hero-text">
                        {/* Ensuring every brick and detail is perfect, so buyers and homeowners can feel confident and secure. */}
                        Ensuring every detail is perfect, so buyers can feel confident and secure.
                    </p>
                    {/* <p className="hero-text">
                        We provide thorough inspections so buyers and clients can rely on the safety, quality, and integrity of the property.
                    </p>
                    <p className="hero-text">
                        Complete home inspections that protect your investment and ensure peace of mind for everyone involved.
                    </p> */}
                </div>

                <button className="hero-btn">Get Free Quotes</button>
            </div>

            {/* Decorative stripes */}
            <div className="hero-stripes">
                <div className="stripe stripe1"></div>
                <div className="stripe stripe2"></div>
                <div className="stripe stripe3"></div>
            </div>
        </section>
    );
};

export default HeroSection;
