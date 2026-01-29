import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";

import "swiper/css";
import "swiper/css/pagination";
import dpimgs from "../../../assets/dpimgs.jpg"
import "../../styles/home/hometestimonials.css";
const testimonials = [
    {
        text: "The inspection team was very professional and detailed. Their report helped me decide confidently before buying my house in Lahore. Truly reliable!",
        author: "Ali Khan",
        location: "Buyer, Lahore",

    },
    {
        text: "We wanted to sell our property in Karachi with full transparency. The inspection report highlighted areas to fix, and the team was fast and accurate. Excellent service!",
        author: "Sara Ahmed",
        location: "Seller, Lahore",

    },
    {
        text: "Professional inspection! They checked the structure, plumbing, and electrical systems thoroughly. The report was clear and very helpful. Highly recommended in Islamabad!",
        author: "Hassan Raza",
        location: "Buyer, Lahore",

    },
    {
        text: "Their house inspection service in Faisalabad is top-notch. Fast, detailed, and trustworthy. They helped us sell our property confidently with all details covered.",
        author: "Ayesha Malik",
        location: "Seller, lahore",

    },
    {
        text: "The inspection team made buying our dream house in Multan so easy. They highlighted everything we needed to know before making a decision. Very professional!",
        author: "Bilal Hussain",
        location: "Buyer, lahore",

    },
];


const TestimonialsSlider = () => {
    return (
        <section className="testimonials-section">
            <div className="testimonials-wrapper">
                <div className="testimonials-label">TESTIMONIALS</div>
                <h2 className="testimonials-title">
                    What clients say about our inspections
                </h2>
                <p className="testimonials-lead">
                    Expert inspections for buyers and sellers to make confident decisions.
                </p>

                <Swiper
                    modules={[Autoplay, Pagination]}
                    spaceBetween={30}
                    slidesPerView={2}
                    loop={true}
                    autoplay={{ delay: 3000, disableOnInteraction: false }}
                    pagination={{ clickable: true }}
                    breakpoints={{
                        320: { slidesPerView: 1, spaceBetween: 20 },
                        768: { slidesPerView: 1, spaceBetween: 20 },
                        992: { slidesPerView: 2, spaceBetween: 30 },
                        1200: { slidesPerView: 3, spaceBetween: 30 },
                    }}
                    className="testimonials-swiper"
                >
                    {testimonials.map((item, idx) => (
                        <SwiperSlide key={idx}>
                            <div className="testimonials-item">
                                <div className="testimonials-text">{item.text}</div>
                                <div className="testimonials-author">
                                    <img
                                        src={item.img || dpimgs}
                                        alt={item.author}
                                        className="testimonials-author-img"
                                    />
                                    <div>
                                        <div className="testimonials-author-name">{item.author}</div>
                                        <div className="testimonials-author-location">{item.location}</div>
                                    </div>
                                </div>
                                <div className="testimonials-quote">&rdquo;&rdquo;</div>
                            </div>
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>
        </section>
    );
};

export default TestimonialsSlider;
