import React, { useRef, useState } from "react";
import emailjs from "@emailjs/browser";
import "../../styles/contact/contactForm.css";

const ContactForm = () => {
    const form = useRef();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");

    const sendEmail = (e) => {
        e.preventDefault();
        setLoading(true);
        setSuccess("");

        emailjs
            .sendForm(
                "service_7h927nt",
                "template_9ua9ucb",
                form.current,
                "QIct3i-WujnzWpoFI"
            )
            .then(
                () => {
                    setLoading(false);
                    setSuccess("Message sent successfully!");
                    form.current.reset();
                },
                (error) => {
                    setLoading(false);
                    setSuccess("Failed to send message. Try again.");
                    console.error(error.text);
                }
            );
    };

    return (
        <section className="contact-form-section">
            <div className="contact-form-section__wrapper">

                {/* Map Section */}
                <div className="contact-form-section__map">
                    <iframe
                        title="Inspection Office Map"
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3402.9308201256895!2d74.35946497506735!3d31.471089149576173!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x391907002e60e833%3A0x225c6f0b4d098f92!2sPrime%20Consultants!5e0!3m2!1sen!2s!4v1768505945004!5m2!1sen!2s"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                    ></iframe>
                </div>

                {/* Form Section */}
                <div className="contact-form-section__form">
                    <span className="contact-form-section__tag">
                        <span className="contact-form-section__dot">•</span> GET IN TOUCH
                    </span>
                    <h2 className="contact-form-section__title">
                        Building or House Inspection for Buyers and Sellers
                    </h2>

                    <form ref={form} onSubmit={sendEmail} className="contact-form-section__form-inner">
                        <div className="contact-form-section__grid">
                            <div>
                                <label htmlFor="name" className="contact-form-section__label">Name</label>
                                <input type="text" id="name" name="name" placeholder="Your name" className="contact-form-section__input" required />
                            </div>

                            <div>
                                <label htmlFor="phone" className="contact-form-section__label">Phone</label>
                                <input type="tel" id="phone" name="phone" placeholder="Phone number" className="contact-form-section__input" required />
                            </div>

                            <div>
                                <label htmlFor="email" className="contact-form-section__label">Email</label>
                                <input type="email" id="email" name="email" placeholder="Your email" className="contact-form-section__input" required />
                            </div>

                            <div>
                                <label htmlFor="subject" className="contact-form-section__label">Subject</label>
                                <input type="text" id="subject" name="subject" placeholder="Subject" className="contact-form-section__input" required />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="message" className="contact-form-section__label">Message</label>
                            <textarea
                                id="message"
                                name="message"
                                rows="6"
                                placeholder="Describe your inspection request"
                                className="contact-form-section__textarea"
                                required
                            ></textarea>
                        </div>

                        <button type="submit" className="contact-form-section__submit" disabled={loading}>
                            {loading ? "Sending..." : "Send Message"}
                        </button>

                        {success && <p className="contact-form-section__success">{success}</p>}
                    </form>
                </div>

            </div>
        </section>
    );
};

export default ContactForm;
