import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import "../../styles/headerandfooter/header.css";
import logoImage from "../../../assets/logoassets/logo34.png";

import {
    FaPhoneVolume,
    FaBriefcase,
    FaFacebookF,
    FaInstagram,
    FaYoutube,
    FaBars,
    FaTimes,
    FaChevronDown
} from "react-icons/fa";

import { FaXTwitter, FaTiktok } from "react-icons/fa6";

const Header = () => {
    const [menuOpen, setMenuOpen] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState(null);

    const toggleDropdown = (name) => {
        setActiveDropdown(activeDropdown === name ? null : name);
    };

    const closeMenu = () => {
        setMenuOpen(false);
        setActiveDropdown(null);
    };

    return (
        <header className="inspection-header">

            {/* ================= TOP HEADER ================= */}
            <div className="inspection-header__top">
                <div className="inspection-header__container">

                    {/* LOGO + MARQUEE */}
                    <div className="inspection-header__logo-wrapper">
                        <div className="inspection-header__logo">
                            <img src={logoImage} alt="Prime Assessment Logo" />
                        </div>

                        <div className="logo-marquee">
                            <div className="logo-marquee__track">
                                <span>
                                    Professional Building Assessment Specialists. We help people select durable and sustainable buildings.
                                </span>
                                <span>
                                    Professional Building Assessment Specialists. We help people select durable and sustainable buildings.
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* INFO */}
                    <div className="inspection-header__info">

                        <div className="info-box">
                            <FaPhoneVolume />
                            <div>
                                <p>Call Us Now!</p>
                                <a href="tel:+04235741460">+042 35741460</a>
                            </div>
                        </div>

                        <div className="info-box">
                            <FaBriefcase />
                            <div>
                                <p>Email Us</p>
                                <a href="mailto:info@primeassessment.com">
                                    info@primeassessment.com
                                </a>
                            </div>
                        </div>

                        <div className="info-box">
                            <FaBriefcase />
                            <div>
                                <p>Visit Us</p>
                                <a
                                    href="https://www.google.com/maps/search/?api=1&query=Prime+Assessment+Services"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    2nd Floor, DHA Phase 3, Lahore
                                </a>
                            </div>
                        </div>

                    </div>

                    {/* HAMBURGER */}
                    <button
                        className="hamburger"
                        onClick={() => setMenuOpen(true)}
                        aria-label="Open menu"
                    >
                        <FaBars />
                    </button>

                </div>
            </div>

            {/* ================= NAVIGATION ================= */}
            <nav className={`inspection-header__nav ${menuOpen ? "open" : ""}`}>

                <button
                    className="close-menu"
                    onClick={closeMenu}
                    aria-label="Close menu"
                >
                    <FaTimes />
                </button>

                <ul className="nav-menu">

                    <li>
                        <NavLink to="/" end onClick={closeMenu}>
                            Home
                        </NavLink>
                    </li>

                    <li>
                        <NavLink to="/about" onClick={closeMenu}>
                            About Us
                        </NavLink>
                    </li>

                    <li className={`dropdown ${activeDropdown === "services" ? "open" : ""}`}>
                        <button onClick={() => toggleDropdown("services")}>
                            <NavLink to="/services" onClick={closeMenu}>
                                Services
                            </NavLink>
                        </button>
                        {/* <ul className="dropdown-menu"> 
                            <li>
                                <NavLink to="/services/structural-inspection" onClick={closeMenu}>
                                    Structural Inspection
                                </NavLink>
                            </li>
                            <li>
                                <NavLink to="/services/safety-inspection" onClick={closeMenu}>
                                    Safety Inspection
                                </NavLink>
                            </li>
                        </ul> */}
                    </li>


                    {/* <li className={`dropdown ${activeDropdown === "pages" ? "open" : ""}`}>
                        <button onClick={() => toggleDropdown("pages")}>
                            Tools <FaChevronDown />
                        </button>

                        <ul className="dropdown-menu">
                            <li>
                                <NavLink to="/reports" onClick={closeMenu}>
                                    Reports
                                </NavLink>
                            </li>
                            <li>
                                <NavLink to="/Inspection/new" onClick={closeMenu}>
                                    Create Inspection
                                </NavLink>
                            </li>
                        </ul>
                    </li> */}

                    <li>
                        <NavLink to="/contactus" onClick={closeMenu}>
                            Contact Us
                        </NavLink>
                    </li>


                    {/* LOGIN BUTTON */}
                    {/* <li className="nav-login">
                        <NavLink to="/login" className="login-btn" onClick={closeMenu}>
                            Login
                        </NavLink>
                    </li> */}

                    {/* SOCIAL ICONS */}
                    <li className="nav-social">
                        <a href="#"><FaFacebookF /></a>
                        <a href="#"><FaXTwitter /></a>
                        <a href="#"><FaInstagram /></a>
                        <a href="#"><FaYoutube /></a>
                        <a href="#"><FaTiktok /></a>
                    </li>

                </ul>
            </nav>

            {menuOpen && <div className="menu-overlay" onClick={closeMenu} />}
        </header>
    );
};

export default Header;
