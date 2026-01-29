import "../../styles/headerandfooter/footer.css";
import {
    FaPhoneAlt,
    FaEnvelope,
    FaMapMarkerAlt,
    FaFacebookF,
    FaInstagram,
    FaYoutube,
    FaArrowUp
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import logoimg from "../../../assets/logoassets/logo34.png";
const Footer = () => {
    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <footer className="footer">
            <div className="footer-container">

                {/* Logo & Intro */}
                <div className="footer-box">
                    <img
                        src={logoimg}
                        alt="Prime Assessment Logo"
                        className="footer-logo"
                    />
                    <p className="footer-text">
                        Prime Assessment Services provides reliable evaluation, inspection,
                        and professional assessment solutions with accuracy, integrity,
                        and excellence.
                    </p>
                </div>

                {/* Services */}
                <div className="footer-box">
                    <h3 className="footer-heading">Our Services</h3>
                    <ul>
                        <li>Property Assessment</li>
                        <li>Structural Evaluation</li>
                        <li>Risk Analysis</li>
                        <li>Compliance Inspection</li>
                        <li>Consultation Services</li>
                        <li>Technical Reporting</li>
                    </ul>
                </div>

                {/* Support */}
                <div className="footer-box">
                    <h3 className="footer-heading">Our Support</h3>
                    <ul>
                        <li>How to Get Started</li>
                        <li>FAQs</li>
                        <li>Client Testimonials</li>
                        <li>Request a Quote</li>
                        <li>Help Center</li>
                        <li>Insights & Articles</li>
                    </ul>
                </div>

                {/* Contact Info */}
                <div className="footer-box">
                    <h3 className="footer-heading">Contact Info</h3>
                    <ul className="contact-list">
                        <li>
                            <FaPhoneAlt />
                            <a href="tel:+04235741460">+042 35741460</a>
                        </li>

                        <li>
                            <FaEnvelope />
                            <a href="mailto:info@primeassessment.com">
                                info@primeassessment.com
                            </a>
                        </li>

                        <li>
                            <FaMapMarkerAlt />
                            <span>2nd Floor, DHA Phase 3, Lahore</span>
                        </li>
                    </ul>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="footer-bottom">
                <p>© 2026 Prime Assessment Services & Solutions. All rights reserved.</p>

                <div className="social-icons">
                    <a href="#" aria-label="Facebook"><FaFacebookF /></a>
                    <a href="#" aria-label="Twitter"><FaXTwitter /></a>
                    <a href="#" aria-label="Instagram"><FaInstagram /></a>
                    <a href="#" aria-label="YouTube"><FaYoutube /></a>

                    <button
                        className="scroll-top"
                        onClick={scrollToTop}
                        aria-label="Scroll to top"
                    >
                        <FaArrowUp />
                    </button>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
