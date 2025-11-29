import { Toaster } from "./components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import NotFound from "./pages/NotFound";
import PatientLogin from "./pages/PatientLogin";
import HospitalLogin from "./pages/HospitalLogin";
import InsuranceLogin from "./pages/InsuranceLogin";
import PatientDashboard from "./pages/PatientDashboard";
import HospitalDashboard from "./pages/HospitalDashboard";
import InsuranceDashboard from "./pages/InsuranceDashboard";
import AboutUs from "./pages/AboutUs";
import Services from "./pages/Services";
import ContactUs from "./pages/ContactUs";
import Index from "./pages/Index";
import UpdateProfile from "./pages/UpdateProfile";

const queryClient = new QueryClient();

// This component checks for a token and redirects if the user is not authenticated.
const PatientProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("patientToken");
  if (!token) {
    return <Navigate to="/patient/login" />;
  }
  return children;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />

            {/* Patient Routes */}
            {/* The login page. It will redirect to the dashboard if a token exists. */}
            <Route path="/patient/login" element={<PatientLogin />} />
            {/* Redirecting the root /patient to the login page */}
            <Route path="/patient" element={<Navigate to="/patient/login" />} />
            {/* This is the protected dashboard route. It will only render if a token is present. */}
            <Route
              path="/patient/dashboard"
              element={
                <PatientProtectedRoute>
                  <PatientDashboard />
                </PatientProtectedRoute>
              }
            />

            {/* Hospital Routes */}
            <Route path="/hospital/login" element={<HospitalLogin />} />
            <Route
              path="/hospital"
              element={<Navigate to="/hospital/login" />}
            />
            <Route path="/hospital/dashboard" element={<HospitalDashboard />} />
            <Route path="/patient/update-profile" element={<UpdateProfile />} />

            {/* Insurance Routes */}
            <Route path="/insurance/login" element={<InsuranceLogin />} />
            <Route
              path="/insurance"
              element={<Navigate to="/insurance/login" />}
            />
            <Route
              path="/insurance/dashboard"
              element={<InsuranceDashboard />}
            />

            {/* Info Pages */}
            <Route path="/about-us" element={<AboutUs />} />
            <Route path="/services" element={<Services />} />
            <Route path="/contact-us" element={<ContactUs />} />

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;