import Header from "./components/eachpagecomonents/headerandfooter/header.jsx";
import EquipmentHeader from "./components/eachpagecomonents/headerandfooter/equipmentHeaderAndFooter/header.jsx";
import Footer from "./components/eachpagecomonents/headerandfooter/footer.jsx";
import { Routes, Route, useLocation } from "react-router-dom";
import Home from "./components/pages/home.jsx";
import AboutUs from "./components/pages/About.jsx";
import Contactus from "./components/pages/Contactus.jsx";
import Inspection404 from "./components/pages/errorpage.jsx";
import Services from "./components/pages/services.jsx";
import LandingPage from "./components/pages/landingPage.jsx";

// Equipment inspection pages (to be created)
import EquipmentHome from "./components/equipmentPages/equipmentPages.jsx";
import EquipmentAbout from "./components/equipmentPages/EquipmentAbout.jsx";
import EquipmentServices from "./components/equipmentPages/EquipmentServices.jsx";
import EquipmentContact from "./components/equipmentPages/EquipmentContact.jsx";

import "./App.css";

function App() {
  const location = useLocation();

  // Determine which header to show based on route
  const getHeader = () => {
    // Hide header on landing page
    if (location.pathname === "/") {
      return null;
    }

    // Show equipment header for equipment routes
    if (location.pathname.startsWith("/equipment")) {
      return <EquipmentHeader />;
    }

    // Default to building header for all other routes
    return <Header />;
  };

  const showFooter = location.pathname !== "/"; // Hide footer on landing page if needed

  return (
    <>
      {getHeader()}

      <Routes>
        {/* Landing page */}
        <Route path="/" element={<LandingPage />} />

        {/* Building inspection pages */}
        <Route path="/building" element={<Home />} />
        <Route path="/building/about" element={<AboutUs />} />
        <Route path="/building/services" element={<Services />} />
        <Route path="/building/contactus" element={<Contactus />} />

        {/* Equipment inspection pages */}
        <Route path="/equipment" element={<EquipmentHome />} />
        <Route path="/equipment/about" element={<EquipmentAbout />} />
        <Route path="/equipment/services" element={<EquipmentServices />} />
        <Route path="/equipment/contactus" element={<EquipmentContact />} />

        {/* Catch-all for unknown routes */}
        <Route path="*" element={<Inspection404 />} />
      </Routes>

      <Footer />
    </>
  );
}

export default App;