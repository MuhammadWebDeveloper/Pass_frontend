import React from "react";

// Core Swiper
import { Swiper, SwiperSlide } from "swiper/react";

// Modules - CORRECTED IMPORT PATHS
import { Autoplay } from "swiper/modules";
import { Pagination } from "swiper/modules";

// Swiper styles
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/autoplay"; // Also need to import autoplay CSS

import "../../styles/home/homeslidersec6.css";
import icons from "../../../utils/venders.js"
const InspectionIconCarousel = () => {

    return (
        <section className="inspection-carousel">
            <div className="inspection-carousel__wrapper">
                <Swiper
                    modules={[Autoplay, Pagination]}
                    spaceBetween={40}
                    slidesPerView={4}
                    loop={true}
                    autoplay={{ delay: 2500, disableOnInteraction: false }}
                    pagination={{ clickable: true }}
                    breakpoints={{
                        320: { slidesPerView: 1, spaceBetween: 20 },
                        480: { slidesPerView: 2, spaceBetween: 25 },
                        768: { slidesPerView: 3, spaceBetween: 30 },
                        1024: { slidesPerView: 5, spaceBetween: 40 },
                    }}
                >
                    {icons.map((icon, idx) => (
                        <SwiperSlide key={idx}>
                            <div className="inspection-carousel__icon">
                                <img src={icon.src} alt={icon.alt} />
                                {/* <span>{icon.label}</span> */}
                            </div>
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>

            <div className="inspection-carousel__divider"></div>
        </section>
    );
};

export default InspectionIconCarousel;