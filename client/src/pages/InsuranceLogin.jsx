import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, Mail, Lock, ArrowLeft, Shield } from 'lucide-react';

export default function InsuranceAuth() {
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    companyName: "",
    licenseNumber: "",
    contactEmail: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    if (name === "contactEmail") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value) && value.length > 0) {
        setError("Please enter a valid email address (e.g., user@example.com)");
      } else {
        setError("");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.contactEmail)) {
      setError("Invalid email format");
      setLoading(false);
      return;
    }

    if (isSignup) {
      if (formData.password !== formData.confirmPassword) {
        setError("Passwords don't match");
        setLoading(false);
        return;
      }
      if (!formData.companyName || !formData.licenseNumber) {
        setError("All fields are required for signup");
        setLoading(false);
        return;
      }
    }

    try {
      const url = isSignup
        ? "http://localhost:5000/api/insurance/signup" 
        : "http://localhost:5000/api/insurance/login"; 

      const payload = isSignup
        ? {
            companyName: formData.companyName,
            licenseNumber: formData.licenseNumber,
            contactEmail: formData.contactEmail,
            password: formData.password,
          }
        : {
            contactEmail: formData.contactEmail,
            password: formData.password,
          };

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        if (isSignup) {
          setIsSignup(false);
          setFormData({
            companyName: "",
            licenseNumber: "",
            contactEmail: "",
            password: "",
            confirmPassword: "",
          });
          setError("Signup successful! Please log in.");
        } else {
          localStorage.setItem("insuranceToken", data.token);
          navigate("/insurance/dashboard");
        }
      } else {
        setError(data.message || `Authentication failed. Server responded with status ${response.status}.`);
      }
    } catch (err) {
      console.error("Authentication error:", err);
      setError(`Network error or invalid server URL. Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(to bottom right, #e0f7fa, #ffffff, #e6f3ff)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        fontFamily: '"Poppins", sans-serif',
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "28rem",
          backgroundColor: "#ffffff",
          border: "1px solid #e0e7ff",
          borderRadius: "0.5rem",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
          padding: "2rem",
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', justifyContent: 'center' }}>
          <Shield style={{ width: '2rem', height: '2rem', color: '#3b82f6' }} />
          <h2
            style={{
              textAlign: "center",
              fontSize: "1.5rem",
              fontWeight: "bold",
              color: "#1e293b",
            }}
          >
            {isSignup ? "Insurance Signup" : "Insurance Login"}
          </h2>
        </div>

        {error && (
          <p
            style={{
              textAlign: "center",
              fontSize: "0.875rem",
              color: "#ef4444",
              marginBottom: "1rem",
              padding: "0.5rem",
              backgroundColor: "#fee2e2",
              borderRadius: "0.375rem",
            }}
          >
            {error}
          </p>
        )}

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          {isSignup && (
            <>
              <div style={{ position: 'relative' }}>
                <Building2 style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280', position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  name="companyName"
                  placeholder="Company Name"
                  value={formData.companyName}
                  onChange={handleChange}
                  style={{
                    padding: "0.75rem 0.75rem 0.75rem 2.5rem",
                    border: "1px solid #e0e7ff",
                    borderRadius: "0.375rem",
                    fontSize: "1rem",
                    width: "100%",
                    outline: "none",
                    transition: "border-color 0.2s, box-shadow 0.2s",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#3b82f6";
                    e.target.style.boxShadow = "0 0 0 2px rgba(59, 130, 246, 0.2)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#e0e7ff";
                    e.target.style.boxShadow = "none";
                  }}
                  required
                  disabled={loading}
                />
              </div>
              <div style={{ position: 'relative' }}>
                <Lock style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280', position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  name="licenseNumber"
                  placeholder="License Number"
                  value={formData.licenseNumber}
                  onChange={handleChange}
                  style={{
                    padding: "0.75rem 0.75rem 0.75rem 2.5rem",
                    border: "1px solid #e0e7ff",
                    borderRadius: "0.375rem",
                    fontSize: "1rem",
                    width: "100%",
                    outline: "none",
                    transition: "border-color 0.2s, box-shadow 0.2s",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#3b82f6";
                    e.target.style.boxShadow = "0 0 0 2px rgba(59, 130, 246, 0.2)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#e0e7ff";
                    e.target.style.boxShadow = "none";
                  }}
                  required
                  disabled={loading}
                />
              </div>
            </>
          )}

          <div style={{ position: 'relative' }}>
            <Mail style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280', position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="email"
              name="contactEmail"
              placeholder="Contact Email"
              value={formData.contactEmail}
              onChange={handleChange}
              style={{
                padding: "0.75rem 0.75rem 0.75rem 2.5rem",
                border: "1px solid #e0e7ff",
                borderRadius: "0.375rem",
                fontSize: "1rem",
                width: "100%",
                outline: "none",
                transition: "border-color 0.2s, box-shadow 0.2s",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "#3b82f6";
                e.target.style.boxShadow = "0 0 0 2px rgba(59, 130, 246, 0.2)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#e0e7ff";
                e.target.style.boxShadow = "none";
              }}
              required
              disabled={loading}
            />
          </div>
          <div style={{ position: 'relative' }}>
            <Lock style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280', position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="password"
              name="password"
              placeholder="Enter Password"
              value={formData.password}
              onChange={handleChange}
              style={{
                padding: "0.75rem 0.75rem 0.75rem 2.5rem",
                border: "1px solid #e0e7ff",
                borderRadius: "0.375rem",
                fontSize: "1rem",
                width: "100%",
                outline: "none",
                transition: "border-color 0.2s, box-shadow 0.2s",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "#3b82f6";
                e.target.style.boxShadow = "0 0 0 2px rgba(59, 130, 246, 0.2)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#e0e7ff";
                e.target.style.boxShadow = "none";
              }}
              required
              disabled={loading}
            />
          </div>
          {isSignup && (
            <div style={{ position: 'relative' }}>
              <Lock style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280', position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                style={{
                  padding: "0.75rem 0.75rem 0.75rem 2.5rem",
                  border: "1px solid #e0e7ff",
                  borderRadius: "0.375rem",
                  fontSize: "1rem",
                  width: "100%",
                  outline: "none",
                  transition: "border-color 0.2s, box-shadow 0.2s",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#3b82f6";
                  e.target.style.boxShadow = "0 0 0 2px rgba(59, 130, 246, 0.2)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e0e7ff";
                  e.target.style.boxShadow = "none";
                }}
                required
                disabled={loading}
              />
            </div>
          )}

          <button
            type="submit"
            style={{
              width: "100%",
              padding: "0.75rem",
              backgroundColor: loading ? "#9ca3af" : "#2563eb",
              color: "#ffffff",
              border: "none",
              borderRadius: "0.375rem",
              fontSize: "1rem",
              fontWeight: "500",
              cursor: loading ? "not-allowed" : "pointer",
              transition: "background-color 0.2s",
            }}
            onMouseOver={(e) => { if (!loading) e.target.style.backgroundColor = "#1d4ed8"; }}
            onMouseOut={(e) => { if (!loading) e.target.style.backgroundColor = "#2563eb"; }}
            disabled={loading}
          >
            {loading ? "Loading..." : isSignup ? "Sign Up" : "Login"}
          </button>

          <Link
            to="/"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              fontSize: "0.875rem",
              color: "#ffffff",
              textDecoration: "none",
              backgroundColor: "#ef4444",
              padding: "0.75rem",
              borderRadius: "0.375rem",
              transition: "background-color 0.2s",
              marginTop: "1rem",
            }}
            onMouseOver={(e) => { e.target.style.backgroundColor = "#dc2626"; }}
            onMouseOut={(e) => { e.target.style.backgroundColor = "#ef4444"; }}
          >
            <ArrowLeft style={{ width: '1rem', height: '1rem' }} />
            Back to Homepage
          </Link>
        </form>

        <p
          style={{
            textAlign: "center",
            fontSize: "0.875rem",
            color: "#64748b",
            marginTop: "1rem",
          }}
        >
          {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
          <span
            onClick={() => {
              setIsSignup(!isSignup);
              setError("");
              setFormData({
                companyName: "",
                licenseNumber: "",
                contactEmail: "",
                password: "",
                confirmPassword: "",
              });
            }}
            style={{
              color: "#3b82f6",
              fontWeight: "medium",
              cursor: "pointer",
              transition: "color 0.2s",
            }}
            onMouseOver={(e) => { e.target.style.color = "#2563eb"; }}
            onMouseOut={(e) => { e.target.style.color = "#3b82f6"; }}
          >
            {isSignup ? "Login" : "Sign Up"}
          </span>
        </p>
      </div>
    </div>
  );
}