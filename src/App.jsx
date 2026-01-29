import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./components/eachpagecomonents/auths/AuthContext.jsx";

import Register from "./components/eachpagecomonents/auths/Register.jsx";
import Login from "./components/eachpagecomonents/auths/login.jsx";
import LogoutButton from "./components/eachpagecomonents/auths/logout";

import Header from "./components/eachpagecomonents/headerandfooter/header.jsx";
import Footer from "./components/eachpagecomonents/headerandfooter/footer.jsx";

import Home from "./components/pages/home.jsx";
import AboutUs from "./components/pages/About.jsx";
import Contactus from "./components/pages/Contactus.jsx";
import Inspection404 from "./components/pages/errorpage.jsx";

import Dashboard from "./components/Dashboarddetils/Dashboard.jsx";

import "./App.css";
import ProtectedRoute from "./components/eachpagecomonents/auths/ProtectedRoute.jsx";
import AllClients from "./components/Dashboarddetils/allclients.jsx";
// import InspectionForm from "./components/Dashboarddetils/InspectionForm.jsx";
import Inspectionlinkselection from "./components/Dashboarddetils/InspectionlinkSelection.jsx";
import Reports from "./components/Dashboarddetils/Reposrts.jsx";
import InspectionReportViewer from "./components/Dashboarddetils/Singlesectionpage.jsx";
import StartInspection from "./components/Dashboarddetils/basicStartinspection.jsx";
// import CivilInspectionForm from "./components/Dashboarddetils/civilsectionDetailsins.jsx";
// import InspectionTools from "./components/eachpagecomonents/home/toolssection.jsx";
// import Serviceslist from "./components/eachpagecomonents/services/services.jsx";
import Services from "./components/pages/services.jsx";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Header />

        <Routes>
          {/* Auth routes */}
          <Route path="/register" element={<Register />} />
          {/* <Route path="/login" element={<Login />} /> */}
          <Route path="/logout" element={<LogoutButton />} />

          {/* Public pages */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/services" element={<Services />} />
          <Route path="/contactus" element={<Contactus />} />

          {/* 🔐 PROTECTED DASHBOARD */}
          <Route
            path="/inspec_admin_dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/inspection/start/:id"
            element={
              <ProtectedRoute>
                <StartInspection />
              </ProtectedRoute>
            }
          />
          <Route
            path="/inspections/:id/:part"
            element={
              <ProtectedRoute>
                <Inspectionlinkselection />
              </ProtectedRoute>
            }
          />
          <Route
            path="/clients"
            element={
              <ProtectedRoute>
                <AllClients />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute>
                <Reports />
              </ProtectedRoute>
            }
          />
          <Route
            path="/inspections/:id/details"
            element={
              <ProtectedRoute>
                <InspectionReportViewer />
              </ProtectedRoute>
            }
          />
          {/* <Route
            path="/create-inspection"
            element={
              <ProtectedRoute>
                <Register />
              </ProtectedRoute>
            }
          />  */}

          {/* 404 */}
          {/* <Route path="/Inspection/new" element={<CompleteInspectionForm />} />
          <Route path="/inspections/:id" element={<InspectionDetails />} />
          <Route path="/allInspection" element={<InspectionsList />} /> */}


          <Route path="*" element={<Inspection404 />} />
        </Routes>

        <Footer />
      </Router>
    </AuthProvider>
  );
}

export default App;






// import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
// // import { FirebaseClientProvider } from "@/firebase/client-provider";
// import { Toaster } from "@/components/ui/toaster";

// // Your Existing Components
// import Header from "./components/eachpagecomonents/headerandfooter/header.jsx";
// import Footer from "./components/eachpagecomonents/headerandfooter/footer.jsx";
// import Home from "./components/pages/home.jsx";
// import AboutUs from "./components/pages/About.jsx";
// import Contactus from "./components/pages/Contactus.jsx";
// import Inspection404 from "./components/pages/errorpage.jsx";
// import Dashboard from "./components/Dashboarddetils/Dashboard.jsx";
// import AllClients from "./components/Dashboarddetils/allclients.jsx";
// import Inspectionlinkselection from "./components/Dashboarddetils/InspectionlinkSelection.jsx";
// import Reports from "./components/Dashboarddetils/Reposrts.jsx";
// import InspectionReportViewer from "./components/Dashboarddetils/Singlesectionpage.jsx";
// import StartInspection from "./components/Dashboarddetils/basicStartinspection.jsx";
// import ProtectedRoute from "./components/eachpagecomonents/auths/ProtectedRoute.jsx";

// // New Authentication Page
// // import AuthenticationPage from "./pages/AuthenticationPage.jsx";

// function App() {
//   return (
//     // The Firebase provider now wraps your entire application
//     // <FirebaseClientProvider>
//       <Router>
//         <Header />
//         {/* <Toaster /> Toaster for notifications */}

//         <Routes>
//           {/* Auth routes now point to a single, unified auth page */}
//           {/* <Route path="/register" element={<AuthenticationPage />} />
//           <Route path="/login" element={<AuthenticationPage />} /> */}

//           {/* Your public pages are kept */}
//           <Route path="/" element={<Home />} />
//           <Route path="/about" element={<AboutUs />} />
//           <Route path="/contactus" element={<Contactus />} />

//           {/* Your Protected Dashboard routes now use the updated ProtectedRoute */}
//           <Route
//             path="/inspec_admin_dashboard"
//             element={
//               <ProtectedRoute>
//                 <Dashboard />
//               </ProtectedRoute>
//             }
//           />
//           <Route
//             path="/inspection/start/:id"
//             element={
//               <ProtectedRoute>
//                 <StartInspection />
//               </ProtectedRoute>
//             }
//           />
//           <Route
//             path="/inspections/:id/:part"
//             element={
//               <ProtectedRoute>
//                 <Inspectionlinkselection />
//               </ProtectedRoute>
//             }
//           />
//           <Route
//             path="/clients"
//             element={
//               <ProtectedRoute>
//                 <AllClients />
//               </ProtectedRoute>
//             }
//           />
//           <Route
//             path="/reports"
//             element={
//               <ProtectedRoute>
//                 <Reports />
//               </ProtectedRoute>
//             }
//           />
//           <Route
//             path="/inspections/:id/details"
//             element={
//               <ProtectedRoute>
//                 <InspectionReportViewer />
//               </ProtectedRoute>
//             }
//           />

//           <Route path="*" element={<Inspection404 />} />
//         </Routes>

//         <Footer />
//       </Router>
//     // </FirebaseClientProvider>
//   );
// }

// export default App;
