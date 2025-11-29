import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AdminMain from './pages/AdminMain';
import AdminHospital from './pages/AdminHospital';
import AdminInsurance from './pages/AdminInsurance';
import Login from './pages/Login';

// ProtectedRoute component for authentication
function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ minHeight: '100vh', padding: 16, fontFamily: 'Arial, sans-serif' }}>
        <Routes>
          {/* Public Route */}
          <Route path="/login" element={<Login />} />

          {/* Admin Routes - Protected */}
          <Route 
            path="/admin/main" 
            element={
              <ProtectedRoute>
                <AdminMain />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/admin/hospital/:hospitalId" 
            element={
              <ProtectedRoute>
                <AdminHospital />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/admin/insurance/:insuranceId" 
            element={
              <ProtectedRoute>
                <AdminInsurance />
              </ProtectedRoute>
            } 
          />

          {/* Redirect unknown routes based on auth status */}
          <Route 
            path="*" 
            element={
              localStorage.getItem('token') ? (
                <Navigate to="/login" replace />
              ) : (
                <Navigate to="/login" replace />
              )
            } 
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}