import React from "react";
import { FaSearch, FaUserTie, FaShieldAlt } from "react-icons/fa";
import "../../styles/home/homewhyussec5.css";
import exteriorhouseimg from "../../../assets/homeexteriorinspection.jpg";
import buildinginspectionimg from "../../../assets/buildinginspectionimg.avif";
import homeINTERIORinspection from "../../../assets/homeINTERIORinspection.jpg";


const WhyChooseUs = () => {
    return (
        <section className="whyus">
            <div className="whyus__container">

                {/* LEFT CONTENT */}
                <div className="whyus__content">
                    <span className="whyus__label">
                        <span className="whyus__dot"></span>
                        WHY CHOOSE US
                    </span>

                    <h2 className="whyus__title">
                        Trusted Building & Home Inspection <br /> Experts
                    </h2>

                    <p className="whyus__description">
                        We provide detailed, unbiased inspections to help you
                        understand the true condition of your property—from
                        foundation to roof—so you can make confident decisions.
                    </p>

                    <div className="whyus__features">
                        {/* Feature 1 */}
                        <div className="whyus__feature">
                            <FaSearch className="whyus__icon" />
                            <div>
                                <h4>Thorough Property Inspection</h4>
                                <p>
                                    Complete evaluation of structure, roofing,
                                    plumbing, electrical systems, and safety
                                    concerns.
                                </p>
                            </div>
                        </div>

                        {/* Feature 2 */}
                        <div className="whyus__feature">
                            <FaUserTie className="whyus__icon" />
                            <div>
                                <h4>Certified & Experienced Inspectors</h4>
                                <p>
                                    Inspections performed by trained professionals
                                    with years of on-site building assessment
                                    experience.
                                </p>
                            </div>
                        </div>

                        {/* Feature 3 */}
                        <div className="whyus__feature">
                            <FaShieldAlt className="whyus__icon" />
                            <div>
                                <h4>Reliable Reports & Peace of Mind</h4>
                                <p>
                                    Clear, easy-to-understand reports that help
                                    buyers, sellers, and owners avoid costly
                                    surprises.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT IMAGES */}
                <div className="whyus__images">
                    <span className="whyus__accent"></span>

                    <img
                        src={exteriorhouseimg}
                        alt="Home inspection exterior"
                        className="whyus__img whyus__img--top"
                    />

                    <img
                        src={buildinginspectionimg}
                        alt="Inspector checking house interior"
                        className="whyus__img whyus__img--middle"
                    />

                    <img
                        src={homeINTERIORinspection}
                        alt="Building structure inspection"
                        className="whyus__img whyus__img--bottom"
                    />
                </div>

            </div>
        </section>
    );
};

export default WhyChooseUs;
