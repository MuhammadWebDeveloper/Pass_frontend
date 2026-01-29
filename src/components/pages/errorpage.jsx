import React from "react";
import "../styles/errorpage/errorpage.css"; // link to the CSS file

const Inspection404 = () => {
    return (
        <div className="inspection404">
            <div className="inspection404__overlay">
                <div className="inspection404__content">
                    <div className="inspection404__separator"></div>
                    <h1 className="inspection404__title">404</h1>
                    <h2 className="inspection404__subtitle">Page Not Found</h2>
                    <p className="inspection404__description">
                        The page you are looking for does not exist. Our team provides
                        professional building and house inspections for buyers and sellers
                        in Pakistan. You can go back to the homepage to continue exploring
                        our services.
                    </p>
                    <a href="/" className="inspection404__button">
                        Back To Homepage
                    </a>
                </div>
            </div>
        </div>
    );
};

export default Inspection404;
