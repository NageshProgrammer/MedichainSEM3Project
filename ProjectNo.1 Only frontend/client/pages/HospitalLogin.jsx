import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Shield, Mail, Lock, User, FileText, ArrowLeft } from "lucide-react";

export default function HospitalAuth() {
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    hospitalName: "",
    registrationNumber: "",
    contactEmail: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    // Validate email
    if (name === "contactEmail") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value) && value.length > 0) {
        setError("Please enter a valid email address (e.g., user@example.com)");
      } else {
        setError("");
      }
    }

    // Validate password length
    if (name === "password" && value.length < 6 && value.length > 0) {
      setError("Password must be at least 6 characters long");
    }

    // Validate confirm password match
    if (name === "confirmPassword" && isSignup && value !== formData.password) {
      setError("Passwords do not match");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Client-side validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.contactEmail)) {
      setError("Invalid email format");
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long");
      setLoading(false);
      return;
    }

    if (isSignup) {
      if (formData.password !== formData.confirmPassword) {
        setError("Passwords don't match");
        setLoading(false);
        return;
      }
      if (!formData.hospitalName.trim() || !formData.registrationNumber.trim()) {
        setError("All fields are required for signup");
        setLoading(false);
        return;
      }
      if (formData.hospitalName.length < 3) {
        setError("Hospital name must be at least 3 characters long");
        setLoading(false);
        return;
      }
      if (formData.registrationNumber.length < 5) {
        setError("Registration number must be at least 5 characters long");
        setLoading(false);
        return;
      }
    }

    try {
      const url = isSignup
        ? "http://localhost:5000/api/auth/hospital-signup"
        : "http://localhost:5000/api/auth/hospital-login";

      const payload = isSignup
        ? {
            hospitalName: formData.hospitalName,
            registrationNumber: formData.registrationNumber,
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
            hospitalName: "",
            registrationNumber: "",
            contactEmail: "",
            password: "",
            confirmPassword: "",
          });
          setError("Signup successful! Please log in.");
        } else {
          localStorage.setItem("hospitalToken", data.token); // Consistent with HospitalDashboard.jsx
          navigate("/hospital/dashboard");
        }
      } else {
        setError(data.message || "Authentication failed");
      }
    } catch (err) {
      console.error("Authentication error:", err);
      setError("Network error: Unable to connect to the server");
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsSignup(!isSignup);
    setError("");
    setFormData({
      hospitalName: "",
      registrationNumber: "",
      contactEmail: "",
      password: "",
      confirmPassword: "",
    });
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #e6f3ff, #ffffff, #cffafe)",
        fontFamily: '"Poppins", sans-serif',
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "28rem",
          backgroundColor: "#ffffff",
          border: "1px solid #dbeafe",
          borderRadius: "0.75rem",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
          padding: "2rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            marginBottom: "1.5rem",
            justifyContent: "center",
          }}
        >
          <Shield style={{ width: "2rem", height: "2rem", color: "#3b82f6" }} />
          <h2
            style={{
              fontSize: "1.5rem",
              fontWeight: "700",
              color: "#1e293b",
            }}
          >
            {isSignup ? "Hospital Signup" : "Hospital Login"}
          </h2>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: "#fee2e2",
              color: "#991b1b",
              padding: "0.75rem",
              borderRadius: "0.375rem",
              textAlign: "center",
              marginBottom: "1rem",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {isSignup && (
            <>
              <div style={{ position: "relative" }}>
                <User
                  style={{
                    width: "1.25rem",
                    height: "1.25rem",
                    color: "#6b7280",
                    position: "absolute",
                    left: "0.75rem",
                    top: "50%",
                    transform: "translateY(-50%)",
                  }}
                />
                <input
                  type="text"
                  name="hospitalName"
                  placeholder="Hospital Name"
                  value={formData.hospitalName}
                  onChange={handleChange}
                  aria-label="Hospital Name"
                  style={{
                    padding: "0.75rem 0.75rem 0.75rem 2.5rem",
                    border: "1px solid #dbeafe",
                    borderRadius: "0.375rem",
                    fontSize: "1rem",
                    width: "100%",
                    transition: "border-color 0.3s, box-shadow 0.3s",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#3b82f6";
                    e.target.style.boxShadow = "0 0 5px rgba(59, 130, 246, 0.3)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#dbeafe";
                    e.target.style.boxShadow = "none";
                  }}
                  required
                  disabled={loading}
                />
              </div>
              <div style={{ position: "relative" }}>
                <FileText
                  style={{
                    width: "1.25rem",
                    height: "1.25rem",
                    color: "#6b7280",
                    position: "absolute",
                    left: "0.75rem",
                    top: "50%",
                    transform: "translateY(-50%)",
                  }}
                />
                <input
                  type="text"
                  name="registrationNumber"
                  placeholder="Registration Number"
                  value={formData.registrationNumber}
                  onChange={handleChange}
                  aria-label="Registration Number"
                  style={{
                    padding: "0.75rem 0.75rem 0.75rem 2.5rem",
                    border: "1px solid #dbeafe",
                    borderRadius: "0.375rem",
                    fontSize: "1rem",
                    width: "100%",
                    transition: "border-color 0.3s, box-shadow 0.3s",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#3b82f6";
                    e.target.style.boxShadow = "0 0 5px rgba(59, 130, 246, 0.3)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#dbeafe";
                    e.target.style.boxShadow = "none";
                  }}
                  required
                  disabled={loading}
                />
              </div>
            </>
          )}

          <div style={{ position: "relative" }}>
            <Mail
              style={{
                width: "1.25rem",
                height: "1.25rem",
                color: "#6b7280",
                position: "absolute",
                left: "0.75rem",
                top: "50%",
                transform: "translateY(-50%)",
              }}
            />
            <input
              type="email"
              name="contactEmail"
              placeholder="Contact Email"
              value={formData.contactEmail}
              onChange={handleChange}
              aria-label="Contact Email"
              style={{
                padding: "0.75rem 0.75rem 0.75rem 2.5rem",
                border: "1px solid #dbeafe",
                borderRadius: "0.375rem",
                fontSize: "1rem",
                width: "100%",
                transition: "border-color 0.3s, box-shadow 0.3s",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "#3b82f6";
                e.target.style.boxShadow = "0 0 5px rgba(59, 130, 246, 0.3)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#dbeafe";
                e.target.style.boxShadow = "none";
              }}
              required
              disabled={loading}
            />
          </div>

          <div style={{ position: "relative" }}>
            <Lock
              style={{
                width: "1.25rem",
                height: "1.25rem",
                color: "#6b7280",
                position: "absolute",
                left: "0.75rem",
                top: "50%",
                transform: "translateY(-50%)",
              }}
            />
            <input
              type="password"
              name="password"
              placeholder="Enter Password"
              value={formData.password}
              onChange={handleChange}
              aria-label="Password"
              style={{
                padding: "0.75rem 0.75rem 0.75rem 2.5rem",
                border: "1px solid #dbeafe",
                borderRadius: "0.375rem",
                fontSize: "1rem",
                width: "100%",
                transition: "border-color 0.3s, box-shadow 0.3s",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "#3b82f6";
                e.target.style.boxShadow = "0 0 5px rgba(59, 130, 246, 0.3)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#dbeafe";
                e.target.style.boxShadow = "none";
              }}
              required
              disabled={loading}
            />
          </div>

          {isSignup && (
            <div style={{ position: "relative" }}>
              <Lock
                style={{
                  width: "1.25rem",
                  height: "1.25rem",
                  color: "#6b7280",
                  position: "absolute",
                  left: "0.75rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                }}
              />
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                aria-label="Confirm Password"
                style={{
                  padding: "0.75rem 0.75rem 0.75rem 2.5rem",
                  border: "1px solid #dbeafe",
                  borderRadius: "0.375rem",
                  fontSize: "1rem",
                  width: "100%",
                  transition: "border-color 0.3s, box-shadow 0.3s",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#3b82f6";
                  e.target.style.boxShadow = "0 0 5px rgba(59, 130, 246, 0.3)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#dbeafe";
                  e.target.style.boxShadow = "none";
                }}
                required
                disabled={loading}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "0.75rem",
              backgroundColor: loading ? "#6b7280" : "#3b82f6",
              color: "#ffffff",
              border: "none",
              borderRadius: "0.375rem",
              fontSize: "1rem",
              fontWeight: "500",
              cursor: loading ? "not-allowed" : "pointer",
              transition: "background-color 0.3s",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
            }}
            onMouseOver={(e) => {
              if (!loading) e.target.style.backgroundColor = "#2563eb";
            }}
            onMouseOut={(e) => {
              if (!loading) e.target.style.backgroundColor = "#3b82f6";
            }}
          >
            {loading && (
              <svg
                style={{
                  width: "1rem",
                  height: "1rem",
                  animation: "spin 1s linear infinite",
                }}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            )}
            {loading ? "Loading..." : isSignup ? "Sign Up" : "Login"}
          </button>

          <Link
            to="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              textAlign: "center",
              fontSize: "0.875rem",
              color: "#ffffff",
              textDecoration: "none",
              backgroundColor: "#ef4444",
              padding: "0.5rem",
              borderRadius: "0.375rem",
              transition: "background-color 0.3s",
              marginTop: "1rem",
            }}
            onMouseOver={(e) => {
              e.target.style.backgroundColor = "#dc2626";
            }}
            onMouseOut={(e) => {
              e.target.style.backgroundColor = "#ef4444";
            }}
          >
            <ArrowLeft style={{ width: "1rem", height: "1rem" }} />
            Back to Homepage
          </Link>
        </form>

        <p
          style={{
            textAlign: "center",
            fontSize: "0.875rem",
            color: "#6b7280",
            marginTop: "1rem",
          }}
        >
          {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
          <span
            onClick={toggleMode}
            style={{
              color: "#3b82f6",
              fontWeight: "500",
              cursor: "pointer",
              transition: "color 0.3s",
            }}
            onMouseOver={(e) => {
              e.target.style.color = "#2563eb";
            }}
            onMouseOut={(e) => {
              e.target.style.color = "#3b82f6";
            }}
          >
            {isSignup ? "Login" : "Sign Up"}
          </span>
        </p>
      </div>

      {/* Inline CSS for spinner animation */}
      <style>
        {`
          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}
      </style>
    </div>
  );
}