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




// import React from "react";
// import "../../styles/home/homemainsec1.css";

// // Swiper imports
// import { Swiper, SwiperSlide } from "swiper/react";
// import { Navigation, Pagination, Autoplay } from "swiper/modules";

// // Swiper styles
// import "swiper/css";
// import "swiper/css/navigation";
// import "swiper/css/pagination";

// // Images
// import hero from "../../../assets/hero.jpg";
// import hero1 from "../../../assets/hero1.jpg"
// import hero2 from "../../../assets/hero2.jpg";

// // const slidesData = [
// //     {
// //         image: hero,
// //         title: `Your Trusted Partner
// //         For Complete Building Inspections
// //         From Foundation To Finish`,
// //         text: "Ensuring every detail is perfect, so buyers can feel confident and secure.",
// //     },
// //     {
// //         image: hero1,
// //         title: `Reliable Property Inspection
// //         Services You Can Trust`,
// //         text: "We inspect every corner to ensure safety, quality, and long-term durability.",
// //     },
// //     {
// //         image: hero2,
// //         title: `Protect Your Investment
// // With Expert Inspection`,
// //         text: "Comprehensive inspections that give you peace of mind before you buy.",
// //     },
// // ];
// const slidesData = [
//     {
//         image: hero,
//         title: `Your Trusted Partner
// For third-party Building & Equipment Inspection`,
//         text: `We provide complete inspections for building and equipment, ensuring safety, durability, and performance so you can make confident decisions.`,
//         // cta: "Get Free Quotes",
//     },
//     {
//         image: hero1,
//         title: `Comprehensive Equipment
// Inspection & Analysis`,
//         text: `From HVAC systems to electrical panels and mechanical equipment, we thoroughly inspect performance, safety, and efficiency to ensure everything operates reliably.`,
//         // cta: "View Services",
//     },
//     {
//         image: hero1,
//         title: `Comprehensive Equipment
// Inspection & Analysis`,
//         text: `From HVAC systems to electrical panels and mechanical equipment, we thoroughly inspect performance, safety, and efficiency to ensure everything operates reliably.`,
//         // cta: "View Services",
//     },
//     {
//         image: hero2,
//         title: `Comprehensive Building
// Inspection & Analysis`,
//         text: `Get clear, professional reports highlighting defects, risks, and recommendations for complete peace of mind.`,
//         // cta: "Contact Us",
//     }
// ];
// const HeroSection = () => {
//     return (
//         <section className="hero-section">
//             <Swiper
//                 modules={[Navigation, Pagination, Autoplay]}
//                 loop={true}
//                 navigation={true}
//                 pagination={{ clickable: true }}
//                 autoplay={{ delay: 4000 }}
//                 speed={2000}
//                 className="hero-swiper"
//             >
//                 {slidesData.map((slide, index) => (
//                     <SwiperSlide key={index}>
//                         <div
//                             className="hero-slide"
//                             style={{
//                                 background: `url(${slide.image}) center/cover no-repeat`,
//                             }}
//                         >
//                             {/* Overlay */}
//                             <div className="hero-overlay"></div>

//                             {/* Content */}
//                             <div className="hero-content">
//                                 <h1 className="hero-title">
//                                     {slide.title.split("\n").map((line, i) => (
//                                         <span key={i}>
//                                             {line} <br />
//                                         </span>
//                                     ))}
//                                 </h1>

//                                 <div className="hero-text-container">
//                                     <div className="hero-text-line"></div>
//                                     <p className="hero-text">{slide.text}</p>
//                                 </div>

//                                 <button className="hero-btn">Get Free Quotes</button>
//                             </div>
//                         </div>
//                     </SwiperSlide>
//                 ))}
//             </Swiper>

//             {/* Decorative stripes */}
//             <div className="hero-stripes">
//                 <div className="stripe stripe1"></div>
//                 <div className="stripe stripe2"></div>
//                 <div className="stripe stripe3"></div>
//             </div>
//         </section>
//     );
// };

// export default HeroSection;