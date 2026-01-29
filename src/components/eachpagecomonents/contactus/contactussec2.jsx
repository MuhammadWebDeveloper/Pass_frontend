import React from "react";
import "../../styles/contact/contactInfo.css";
import { FaPhoneAlt, FaMapMarkerAlt, FaEnvelope } from "react-icons/fa";

const ContactInfo = () => {
    return (
        <section className="contact-info">
            <div className="contact-info__wrapper">

                {/* Phone */}
                <div className="contact-info__card">
                    <div className="contact-info__icon">
                        <FaPhoneAlt className="contact-info__react-icon" />
                    </div>
                    <h3 className="contact-info__title">Call Us Now!</h3>
                    <a href="tel:+04235741460" className="contact-info__link">+042 35741460</a>
                </div>

                {/* Office Location */}
                <div className="contact-info__card">
                    <div className="contact-info__icon">
                        <FaMapMarkerAlt className="contact-info__react-icon" />
                    </div>
                    <h3 className="contact-info__title">Visit Us</h3>
                    <p className="contact-info__text">2nd Floor, DHA Phase 3, Lahore</p>
                    {/* Optional Google Map iframe */}
                    {/* <div className="contact-info__map">
                        <iframe
                            title="Prime Assessment Office"
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3403.472802186504!2d74.37624531509384!3d31.486365181429277!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x391904b2545cb1e5%3A0x123456789abcdef0!2sDHA%20Phase%203%2C%20Lahore%2C%20Pakistan!5e0!3m2!1sen!2s!4v1700000000000!5m2!1sen!2s"
                            width="100%"
                            height="150"
                            style={{ border: 0, borderRadius: "8px" }}
                            allowFullScreen
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        ></iframe>
                    </div> */}
                </div>

                {/* Email */}
                <div className="contact-info__card">
                    <div className="contact-info__icon">
                        <FaEnvelope className="contact-info__react-icon" />
                    </div>
                    <h3 className="contact-info__title">Email Us</h3>
                    <a href="mailto:info@primeassessment.com" className="contact-info__link">info@primeassessment.com</a>
                </div>

            </div>
        </section>
    );
};

export default ContactInfo;
