import React from "react";
import "../../styles/home/homeaboutsec2.css"; // Make sure to create this CSS file
import img1 from "../../../assets/insepctionimg.jpg"; // Make sure to create this CSS file
import img2 from "../../../assets/insepctionimg1.jpg"; // Make sure to create this CSS file
import img3 from "../../../assets/insepctionimg2.jpg"; // Make sure to create this CSS file

const AboutUsSection = () => {
    return (
        <section className="aboutus-section">
            <div className="aboutus-section__container">
                {/* Left Content */}
                <div className="aboutus-section__left">
                    <div className="aboutus-section__label">
                        <span className="aboutus-section__label-dot"></span>
                        ABOUT US
                    </div>
                    <h2 className="aboutus-section__title">
                        Comprehensive Building Inspections
                        From Foundation To Finish
                    </h2>
                    <p className="aboutus-section__text">
                        We provide comprehensive inspection for buildings, evaluating everything from the foundation to the finish. Our focus is on assessing safety, quality, and overall condition, so buyers and homeowners can make informed decisions with confidence.
                    </p>
                    <p className="aboutus-section__text">
                        We examine structural integrity, plumbing, electrical systems, solar system, roofing & finishes, delivering clear reports that highlight defects, risks, and maintenance concerns for complete peace of mind.
                    </p>

                    <button className="aboutus-section__button">
                        Discover More
                    </button>
                </div>

                {/* Right Content */}
                <div className="aboutus-section__right">
                    {/* <span className="aboutus-section__vertical-text">
                        AUTO<span className="aboutus-section__highlight">RIZEN</span>
                    </span> */}

                    <img
                        src={img3}
                        alt="Mechanic checking car engine"
                        className="aboutus-section__main-image"
                    />

                    <div className="aboutus-section__small-images">
                        <img
                            src={img2}
                            alt="Mechanic working on engine"
                            className="aboutus-section__small-image"
                        />
                        <img
                            src={img1}
                            alt="Hand holding wrench"
                            className="aboutus-section__small-image"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AboutUsSection;
