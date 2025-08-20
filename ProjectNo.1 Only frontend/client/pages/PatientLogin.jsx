import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function PatientAuth() {
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    dateOfBirth: "",
    age: "",
    mobile: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    let sanitizedValue = value;

    if (name === "mobile" || name === "age") {
      sanitizedValue = value.replace(/[^0-9]/g, "");
    }

    setFormData({ ...formData, [name]: sanitizedValue });

    if (name === "email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value) && value.length > 0) {
        setError("Please enter a valid email address (e.g., user@example.com)");
      } else {
        setError("");
      }
    }

    if (name === "mobile" && isSignup) {
      const mobileRegex = /^\d{10}$/;
      if (!mobileRegex.test(value) && value.length > 0) {
        setError("Please enter a valid 10-digit mobile number");
      } else if (error.includes("mobile")) {
        setError("");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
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
      const mobileRegex = /^\d{10}$/;
      if (!mobileRegex.test(formData.mobile)) {
        setError("Mobile number must be 10 digits");
        setLoading(false);
        return;
      }
      if (!formData.name || !formData.dateOfBirth || !formData.age) {
        setError("All fields are required for signup");
        setLoading(false);
        return;
      }
    }

    try {
      const url = isSignup
        ? "http://localhost:5000/api/auth/signup"
        : "http://localhost:5000/api/auth/patient/login";

      const payload = isSignup
        ? {
            name: formData.name,
            dateOfBirth: formData.dateOfBirth,
            age: parseInt(formData.age),
            mobile: formData.mobile,
            email: formData.email,
            password: formData.password,
          }
        : {
            email: formData.email,
            password: formData.password,
          };

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      console.log("Auth fetch status:", response.status);
      console.log("Auth fetch headers:", Object.fromEntries(response.headers));
      const text = await response.text();
      console.log("Auth raw response:", text.slice(0, 100));

      const data = JSON.parse(text);

      if (response.ok && data.success) {
        if (isSignup) {
          setIsSignup(false);
          setFormData({
            name: "",
            dateOfBirth: "",
            age: "",
            mobile: "",
            email: "",
            password: "",
            confirmPassword: "",
          });
          setError("Signup successful! Please log in.");
        } else {
          localStorage.setItem("patientToken", data.token);
          localStorage.setItem("blockchainId", data.blockchainId);
          navigate("/patient/dashboard");
        }
      } else {
        setError(data.message || "Authentication failed");
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError(`Network error: ${err.message || "Failed to connect to the server"}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #e6f3ff, #ffffff, #cffafe)",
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
          border: "1px solid #dbeafe",
          borderRadius: "0.75rem",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
          padding: "2rem",
        }}
      >
        <h2
          style={{
            textAlign: "center",
            fontSize: "1.5rem",
            fontWeight: "700",
            color: "#1e293b",
            marginBottom: "1rem",
          }}
        >
          {isSignup ? "Patient Signup" : "Patient Login"}
        </h2>

        {loading && (
          <div
            style={{
              textAlign: "center",
              padding: "1rem",
              color: "#6b7280",
            }}
          >
            <svg
              style={{
                width: "2rem",
                height: "2rem",
                animation: "spin 1s linear infinite",
                margin: "0 auto",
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
            <p>Loading...</p>
          </div>
        )}

        {!loading && (
          <>
            {error && (
              <p
                style={{
                  textAlign: "center",
                  fontSize: "0.875rem",
                  color: "#991b1b",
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
                  <input
                    type="text"
                    name="name"
                    placeholder="Full Name"
                    value={formData.name}
                    onChange={handleChange}
                    style={{
                      padding: "0.75rem",
                      border: "1px solid #dbeafe",
                      borderRadius: "0.375rem",
                      fontSize: "1rem",
                      outline: "none",
                      transition: "border-color 0.2s, box-shadow 0.2s",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#3b82f6";
                      e.target.style.boxShadow = "0 0 0 2px rgba(59, 130, 246, 0.2)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#dbeafe";
                      e.target.style.boxShadow = "none";
                    }}
                    required
                    disabled={loading}
                  />
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    style={{
                      padding: "0.75rem",
                      border: "1px solid #dbeafe",
                      borderRadius: "0.375rem",
                      fontSize: "1rem",
                      outline: "none",
                      transition: "border-color 0.2s, box-shadow 0.2s",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#3b82f6";
                      e.target.style.boxShadow = "0 0 0 2px rgba(59, 130, 246, 0.2)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#dbeafe";
                      e.target.style.boxShadow = "none";
                    }}
                    required
                    disabled={loading}
                  />
                  <input
                    type="number"
                    name="age"
                    placeholder="Age"
                    value={formData.age}
                    onChange={handleChange}
                    style={{
                      padding: "0.75rem",
                      border: "1px solid #dbeafe",
                      borderRadius: "0.375rem",
                      fontSize: "1rem",
                      outline: "none",
                      transition: "border-color 0.2s, box-shadow 0.2s",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#3b82f6";
                      e.target.style.boxShadow = "0 0 0 2px rgba(59, 130, 246, 0.2)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#dbeafe";
                      e.target.style.boxShadow = "none";
                    }}
                    min="1"
                    max="120"
                    required
                    disabled={loading}
                  />
                  <input
                    type="tel"
                    name="mobile"
                    placeholder="Mobile Number (10 digits)"
                    value={formData.mobile}
                    onChange={handleChange}
                    maxLength={10}
                    style={{
                      padding: "0.75rem",
                      border: "1px solid #dbeafe",
                      borderRadius: "0.375rem",
                      fontSize: "1rem",
                      outline: "none",
                      transition: "border-color 0.2s, box-shadow 0.2s",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#3b82f6";
                      e.target.style.boxShadow = "0 0 0 2px rgba(59, 130, 246, 0.2)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#dbeafe";
                      e.target.style.boxShadow = "none";
                    }}
                    required
                    disabled={loading}
                  />
                </>
              )}

              <input
                type="email"
                name="email"
                placeholder="Enter Email"
                value={formData.email}
                onChange={handleChange}
                style={{
                  padding: "0.75rem",
                  border: "1px solid #dbeafe",
                  borderRadius: "0.375rem",
                  fontSize: "1rem",
                  outline: "none",
                  transition: "border-color 0.2s, box-shadow 0.2s",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#3b82f6";
                  e.target.style.boxShadow = "0 0 0 2px rgba(59, 130, 246, 0.2)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#dbeafe";
                  e.target.style.boxShadow = "none";
                }}
                required
                disabled={loading}
              />
              <input
                type="password"
                name="password"
                placeholder="Enter Password"
                value={formData.password}
                onChange={handleChange}
                style={{
                  padding: "0.75rem",
                  border: "1px solid #dbeafe",
                  borderRadius: "0.375rem",
                  fontSize: "1rem",
                  outline: "none",
                  transition: "border-color 0.2s, box-shadow 0.2s",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#3b82f6";
                  e.target.style.boxShadow = "0 0 0 2px rgba(59, 130, 246, 0.2)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#dbeafe";
                  e.target.style.boxShadow = "none";
                }}
                required
                disabled={loading}
              />
              {isSignup && (
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm Password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  style={{
                    padding: "0.75rem",
                    border: "1px solid #dbeafe",
                    borderRadius: "0.375rem",
                    fontSize: "1rem",
                    outline: "none",
                    transition: "border-color 0.2s, box-shadow 0.2s",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#3b82f6";
                    e.target.style.boxShadow = "0 0 0 2px rgba(59, 130, 246, 0.2)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#dbeafe";
                    e.target.style.boxShadow = "none";
                  }}
                  required
                  disabled={loading}
                />
              )}

              <button
                type="submit"
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  backgroundColor: loading ? "#6b7280" : "#3b82f6",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "0.375rem",
                  fontSize: "1rem",
                  fontWeight: "500",
                  cursor: loading ? "not-allowed" : "pointer",
                  transition: "background-color 0.3s",
                }}
                onMouseOver={(e) => {
                  if (!loading) e.target.style.backgroundColor = "#2563eb";
                }}
                onMouseOut={(e) => {
                  if (!loading) e.target.style.backgroundColor = "#3b82f6";
                }}
                disabled={loading}
              >
                {loading ? (
                  <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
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
                    Loading...
                  </span>
                ) : isSignup ? (
                  "Sign Up"
                ) : (
                  "Login"
                )}
              </button>

              <Link
                to="/"
                style={{
                  display: "block",
                  textAlign: "center",
                  fontSize: "0.875rem",
                  color: "#ffffff",
                  textDecoration: "none",
                  backgroundColor: "#6b7280",
                  padding: "0.75rem",
                  borderRadius: "0.375rem",
                  transition: "background-color 0.3s",
                  marginTop: "1rem",
                }}
                onMouseOver={(e) => {
                  e.target.style.backgroundColor = "#4b5563";
                }}
                onMouseOut={(e) => {
                  e.target.style.backgroundColor = "#6b7280";
                }}
              >
                ⬅ Back to Homepage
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
                onClick={() => {
                  setIsSignup(!isSignup);
                  setError("");
                  setFormData({
                    name: "",
                    dateOfBirth: "",
                    age: "",
                    mobile: "",
                    email: "",
                    password: "",
                    confirmPassword: "",
                  });
                }}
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
          </>
        )}
      </div>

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