import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Shield, CreditCard, Search, Users, FileText, Activity, LogOut, Eye, Edit, Save, Trash2, CheckCircle, PlusCircle, X } from "lucide-react";
import io from 'socket.io-client';

export default function InsuranceDashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [insuranceStaff, setInsuranceStaff] = useState({
    name: "",
    email: "",
    licenseNumber: "",
    insuranceId: ""
  });
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showAccessForm, setShowAccessForm] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [phone, setPhone] = useState("");
  const [accessedData, setAccessedData] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editedData, setEditedData] = useState(null);
  const [recentClaims, setRecentClaims] = useState([]);
  const [claimsStats, setClaimsStats] = useState({
    totalProcessed: 0,
    pendingReview: 0,
    claimsApproved: 0,
  });
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [tokenStatus, setTokenStatus] = useState("checking");
  const [isAccessing, setIsAccessing] = useState(false);
  const navigate = useNavigate();

  // Socket.IO connection setup
  useEffect(() => {
    const socket = io('http://localhost:5000', {
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
      console.log('Socket connected:', socket.id);
    });

    socket.on('connect_error', (err) => {
      console.error('Socket connection error:', err.message);
      setError('Real-time updates unavailable. Please check your connection.');
    });

    socket.on('patient-record-updated', (data) => {
      if (accessedData && data.patient._id === accessedData._id) {
        setAccessedData(data.patient);
        setSuccessMessage("Patient record updated in real-time.");
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [accessedData]);

  // Token validation and profile fetching
  const checkTokenValidity = async (token) => {
    try {
      const res = await fetch("http://localhost:5000/api/insurance/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.ok;
    } catch (err) {
      console.error("Token validation error:", err);
      return false;
    }
  };

  const refreshToken = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/insurance/refresh-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: localStorage.getItem("insuranceToken") }),
      });
      const data = await res.json();
      if (data.success && data.token) {
        localStorage.setItem("insuranceToken", data.token);
        return true;
      }
      return false;
    } catch (err) {
      console.error("Token refresh error:", err);
      return false;
    }
  };

  useEffect(() => {
    const validateAndFetchProfile = async () => {
      const token = localStorage.getItem("insuranceToken");
      if (!token) {
        setError("Authentication required. Please log in.");
        setTokenStatus("invalid");
        setLoading(false);
        return;
      }

      setLoadingMessage("Validating session...");
      let isValidToken = await checkTokenValidity(token);
      if (!isValidToken) {
        isValidToken = await refreshToken();
        if (!isValidToken) {
          setError("Session expired. Please re-login.");
          setTokenStatus("invalid");
          localStorage.removeItem("insuranceToken");
          setLoading(false);
          return;
        }
      }

      setTokenStatus("valid");
      try {
        setLoadingMessage("Fetching profile...");
        const res = await fetch("http://localhost:5000/api/insurance/profile", {
          headers: { Authorization: `Bearer ${localStorage.getItem("insuranceToken")}` },
        });
        const data = await res.json();
        if (data.success) {
          setInsuranceStaff({
            name: data.insurance.companyName,
            email: data.insurance.contactEmail,
            licenseNumber: data.insurance.licenseNumber,
            insuranceId: data.insurance._id
          });
          setError("");
        } else {
          setError(data.message || "Failed to fetch profile.");
        }
      } catch (err) {
        setError(`Network error: ${err.message}`);
      } finally {
        setLoading(false);
        setLoadingMessage("");
      }
    };

    const fetchRecentClaims = async () => {
      const token = localStorage.getItem("insuranceToken");
      if (!token || tokenStatus !== "valid") return;
      try {
        const res = await fetch("http://localhost:5000/api/insurance/recent-claims", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success) {
          setRecentClaims(data.claims || []);
        } else {
          setError(data.message || "Failed to fetch recent claims.");
        }
      } catch (err) {
        setError(`Network error: ${err.message}`);
      }
    };

    const fetchClaimsStats = async () => {
      const token = localStorage.getItem("insuranceToken");
      if (!token || tokenStatus !== "valid") return;
      try {
        const res = await fetch("http://localhost:5000/api/insurance/claims-stats", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success) {
          setClaimsStats({
            totalProcessed: data.stats.totalProcessed || 0,
            pendingReview: data.stats.pendingReview || 0,
            claimsApproved: data.stats.claimsApproved || 0,
          });
        } else {
          setError(data.message || "Failed to fetch claims stats.");
        }
      } catch (err) {
        setError(`Network error: ${err.message}`);
      }
    };

    validateAndFetchProfile();
    if (tokenStatus === "valid") {
      fetchRecentClaims();
      fetchClaimsStats();
    }
  }, [tokenStatus]);

  useEffect(() => {
    if (editMode && accessedData) {
      setEditedData({
        ...accessedData,
        insuranceInfo: accessedData.insuranceInfo ? { ...accessedData.insuranceInfo } : {},
        claimHistory: accessedData.claimHistory ? [...accessedData.claimHistory] : [],
      });
    } else {
      setEditedData(null);
    }
  }, [editMode, accessedData]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setError("Please enter a valid search query (Blockchain ID, name, or policy number).");
      setSearchResults([]);
      return;
    }
    const token = localStorage.getItem("insuranceToken");
    if (!token || tokenStatus !== "valid") {
      setError("Authentication required. Please re-login.");
      setTokenStatus("invalid");
      return;
    }
    setLoading(true);
    setLoadingMessage("Searching for patients...");
    try {
      const res = await fetch(
        `http://localhost:5000/api/insurance/search?query=${encodeURIComponent(searchQuery)}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json();
      if (data.success) {
        setSearchResults(data.patients || []);
        setError("");
      } else {
        setSearchResults([]);
        setError(data.message || "No patients found.");
      }
    } catch (err) {
      setSearchResults([]);
      setError(`Network error: ${err.message}`);
    } finally {
      setLoading(false);
      setLoadingMessage("");
    }
  };

  const handleAccessRecord = async (patient) => {
    setSelectedPatient(patient);
    setShowAccessForm(true);
    setIsAccessing(true);
    setLoadingMessage("Sending OTP to patient...");
    setError("");
    setSuccessMessage("");
    setOtpSent(false);
    setOtp("");
    setPhone(patient.phone || "");

    const token = localStorage.getItem("insuranceToken");
    if (!token || tokenStatus !== "valid") {
      setError("Authentication required. Please re-login.");
      setTokenStatus("invalid");
      setIsAccessing(false);
      setShowAccessForm(false);
      return;
    }

    if (!patient.phone) {
      setError("Patient phone number is not available.");
      setIsAccessing(false);
      setShowAccessForm(false);
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/insurance/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ blockchainId: patient.blockchainId, phone: patient.phone }),
      });
      const data = await res.json();
      if (data.success) {
        setOtpSent(true);
        setSuccessMessage("OTP sent successfully! Please ask the patient for the code.");
      } else {
        setError(data.message || "Failed to send OTP.");
      }
    } catch (err) {
      setError(`Network error: ${err.message}`);
    } finally {
      setIsAccessing(false);
      setLoadingMessage("");
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp.trim() || !/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }
    const token = localStorage.getItem("insuranceToken");
    if (!token || tokenStatus !== "valid") {
      setError("Authentication required. Please re-login.");
      setTokenStatus("invalid");
      return;
    }
    setLoading(true);
    setLoadingMessage("Verifying OTP...");
    try {
      const res = await fetch("http://localhost:5000/api/insurance/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ blockchainId: selectedPatient.blockchainId, otp }),
      });
      const data = await res.json();
      if (data.success) {
        setAccessedData(data.patient);
        setShowAccessForm(false);
        setEditMode(false);
        setOtp("");
        setPhone("");
        setSuccessMessage("Record accessed successfully!");
      } else {
        setError(data.message || "Invalid OTP. Please try again.");
      }
    } catch (err) {
      setError(`Network error: ${err.message}`);
    } finally {
      setLoading(false);
      setLoadingMessage("");
    }
  };

  const handleSaveChanges = async () => {
    if (!editedData) {
      setError("No changes to save.");
      return;
    }
    const token = localStorage.getItem("insuranceToken");
    if (!token) {
      setError("Authentication required. Please re-login.");
      setTokenStatus("invalid");
      return;
    }
    // Validate edited data
    if (editedData.insuranceInfo) {
      const { policyNumber, claimStatus } = editedData.insuranceInfo;
      if (policyNumber && !/^[A-Z0-9-]{5,20}$/.test(policyNumber)) {
        setError("Policy number must be 5-20 alphanumeric characters.");
        return;
      }
      if (claimStatus && !["Pending", "Approved", "Rejected", "Settled"].includes(claimStatus)) {
        setError("Invalid claim status.");
        return;
      }
    }
    if (editedData.claimHistory) {
      for (const claim of editedData.claimHistory) {
        if (claim.date && !/^\d{4}-\d{2}-\d{2}$/.test(claim.date)) {
          setError("Invalid date format in claim history.");
          return;
        }
      }
    }
    setLoading(true);
    setLoadingMessage("Saving changes...");
    try {
      const payload = {
        insuranceInfo: editedData.insuranceInfo || {},
        claimHistory: editedData.claimHistory || [],
        insuranceUpdateBy: insuranceStaff.insuranceId
      };
      const res = await fetch(`http://localhost:5000/api/insurance/update-patient/${selectedPatient._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        setAccessedData(data.patient);
        setEditMode(false);
        setSuccessMessage("Changes saved successfully!");
      } else {
        setError(data.message || "Failed to save changes.");
      }
    } catch (err) {
      setError(`Network error: ${err.message}`);
    } finally {
      setLoading(false);
      setLoadingMessage("");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (!editedData) return;
    if (name.startsWith("insuranceInfo.")) {
      const field = name.split(".")[1];
      setEditedData(prev => ({
        ...prev,
        insuranceInfo: {
          ...prev.insuranceInfo,
          [field]: value
        }
      }));
    } else if (name.startsWith("claimHistory-")) {
      const [_, indexStr, field] = name.split("-");
      const index = parseInt(indexStr);
      const updatedArray = [...editedData.claimHistory];
      updatedArray[index] = { ...updatedArray[index], [field]: value };
      setEditedData(prev => ({ ...prev, claimHistory: updatedArray }));
    }
  };

  const handleAddClaim = () => {
    setEditedData(prev => ({
      ...prev,
      claimHistory: [...(prev.claimHistory || []), { date: "", type: "", provider: "", doctor: "", status: "", amount: "" }],
    }));
  };

  const handleRemoveClaim = (indexToRemove) => {
    setEditedData(prev => ({
      ...prev,
      claimHistory: prev.claimHistory.filter((_, index) => index !== indexToRemove),
    }));
  };

  const handleLogout = () => {
    localStorage.removeItem("insuranceToken");
    setTokenStatus("invalid");
    navigate("/insurance/login");
  };

  const renderClaimHistoryTable = (data) => (
    <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "1rem" }}>
      <thead>
        <tr>
          <th style={{ border: "1px solid #dbeafe", padding: "0.5rem", backgroundColor: "#f9fafb", textAlign: "left" }}>Date</th>
          <th style={{ border: "1px solid #dbeafe", padding: "0.5rem", backgroundColor: "#f9fafb", textAlign: "left" }}>Type</th>
          <th style={{ border: "1px solid #dbeafe", padding: "0.5rem", backgroundColor: "#f9fafb", textAlign: "left" }}>Provider</th>
          <th style={{ border: "1px solid #dbeafe", padding: "0.5rem", backgroundColor: "#f9fafb", textAlign: "left" }}>Doctor</th>
          <th style={{ border: "1px solid #dbeafe", padding: "0.5rem", backgroundColor: "#f9fafb", textAlign: "left" }}>Status</th>
          <th style={{ border: "1px solid #dbeafe", padding: "0.5rem", backgroundColor: "#f9fafb", textAlign: "left" }}>Amount</th>
        </tr>
      </thead>
      <tbody>
        {data.map((history, idx) => (
          <tr key={idx}>
            <td style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>{history.date || "N/A"}</td>
            <td style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>{history.type || "N/A"}</td>
            <td style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>{history.provider || "N/A"}</td>
            <td style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>{history.doctor || "N/A"}</td>
            <td style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>{history.status || "N/A"}</td>
            <td style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>{history.amount || "N/A"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  const renderEditClaimHistory = (data) => {
    if (!data || data.length === 0) {
      return <p style={{ color: "#6b7280" }}>No claim history available. Click "Add Claim" to create one.</p>;
    }
    return data.map((record, index) => (
      <div key={index} style={{ marginBottom: "1rem", padding: "0.75rem", border: "1px solid #dbeafe", borderRadius: "0.375rem", position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
          <p style={{ fontWeight: "600", color: "#1e293b" }}>Claim #{index + 1}</p>
          <button
            onClick={() => handleRemoveClaim(index)}
            style={{ border: "none", background: "transparent", color: "#ef4444", cursor: "pointer" }}
          >
            <Trash2 size={16} />
          </button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          {Object.keys(record || {}).map(key => (
            <div key={key}>
              <label style={{ display: "block", fontSize: "0.875rem", color: "#4b5563", marginBottom: "0.25rem" }}>
                {key.charAt(0).toUpperCase() + key.slice(1)}
              </label>
              <input
                type={key.includes("date") ? "date" : key.includes("amount") ? "number" : "text"}
                name={`claimHistory-${index}-${key}`}
                value={record[key] || ""}
                onChange={handleInputChange}
                style={{ width: "100%", padding: "0.5rem", border: "1px solid #dbeafe", borderRadius: "0.375rem" }}
              />
            </div>
          ))}
        </div>
      </div>
    ));
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #e6f3ff, #ffffff, #cffafe)",
      fontFamily: '"Poppins", sans-serif',
      color: "#1e293b",
      padding: "1rem",
    }}>
      {/* Header */}
      <header style={{
        backgroundColor: "#ffffff",
        borderBottom: "1px solid #dbeafe",
        position: "sticky",
        top: 0,
        zIndex: 50,
        boxShadow: "0 2px 6px rgba(0, 0, 0, 0.05)",
      }}>
        <div style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "1rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
        }}>
          <Link to="/" style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            textDecoration: "none",
            color: "#1e293b",
          }}>
            <Shield style={{ width: "2rem", height: "2rem", color: "#3b82f6" }} />
            <span style={{ fontSize: "1.5rem", fontWeight: "700" }}>MediChain</span>
          </Link>
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            flexWrap: "wrap",
          }}>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}>
              <div style={{
                width: "2rem",
                height: "2rem",
                backgroundColor: "#dbeafe",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}>
                <span style={{ fontSize: "1rem", fontWeight: "500", color: "#3b82f6" }}>
                  {insuranceStaff.name ? insuranceStaff.name[0] : "I"}
                </span>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ fontSize: "0.875rem", fontWeight: "500", color: "#374151" }}>
                  {insuranceStaff.name || "Loading..."}
                </p>
                <p style={{ fontSize: "0.75rem", color: "#6b7280" }}>{insuranceStaff.email || "Loading..."}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.5rem 1rem",
                border: "1px solid #dbeafe",
                borderRadius: "0.375rem",
                backgroundColor: "#ffffff",
                color: "#6b7280",
                cursor: "pointer",
                transition: "all 0.3s",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = "#f3f4f6";
                e.currentTarget.style.color = "#1e293b";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = "#ffffff";
                e.currentTarget.style.color = "#6b7280";
              }}
            >
              <LogOut style={{ width: "1rem", height: "1rem" }} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div style={{
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "2rem 1rem",
      }}>
        {loading && (
          <div style={{
            textAlign: "center",
            padding: "2rem",
            color: "#6b7280",
            backgroundColor: "#ffffff",
            borderRadius: "0.75rem",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
          }}>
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
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p style={{ marginTop: "0.5rem" }}>{loadingMessage || "Loading..."}</p>
          </div>
        )}

        {!loading && tokenStatus === "invalid" && (
          <div style={{
            backgroundColor: "#fee2e2",
            color: "#991b1b",
            padding: "1.5rem",
            borderRadius: "0.75rem",
            marginBottom: "1rem",
            textAlign: "center",
          }}>
            <p style={{ fontSize: "1rem", marginBottom: "1rem" }}>{error}</p>
            <button
              onClick={() => navigate("/insurance/login")}
              style={{
                padding: "0.75rem 1.5rem",
                backgroundColor: "#3b82f6",
                color: "#ffffff",
                border: "none",
                borderRadius: "0.375rem",
                cursor: "pointer",
                transition: "background-color 0.3s",
              }}
              onMouseOver={(e) => e.target.style.backgroundColor = "#2563eb"}
              onMouseOut={(e) => e.target.style.backgroundColor = "#3b82f6"}
            >
              Re-login
            </button>
          </div>
        )}

        {!loading && tokenStatus === "valid" && (
          <>
            <div style={{ marginBottom: "2rem" }}>
              <h1 style={{ fontSize: "1.875rem", fontWeight: "700", color: "#1e293b" }}>
                Insurance Dashboard
              </h1>
              <p style={{ fontSize: "1rem", color: "#6b7280", marginTop: "0.5rem" }}>
                Welcome, {insuranceStaff.name || "User"}. Manage claims and patient records securely.
              </p>
            </div>

            {error && (
              <div style={{
                backgroundColor: "#fee2e2",
                color: "#991b1b",
                padding: "1rem",
                borderRadius: "0.375rem",
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}>
                <X style={{ width: "1.25rem", height: "1.25rem" }} />
                {error}
              </div>
            )}
            {successMessage && (
              <div style={{
                backgroundColor: "#d1fae5",
                color: "#065f46",
                padding: "1rem",
                borderRadius: "0.375rem",
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}>
                <CheckCircle style={{ width: "1.25rem", height: "1.25rem" }} />
                {successMessage}
              </div>
            )}

            <div style={{
              display: "grid",
              gridTemplateColumns: "3fr 1fr",
              gap: "2rem",
              "@media (max-width: 768px)": {
                gridTemplateColumns: "1fr",
              },
            }}>
              {/* Main Content */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                {/* Patient Search */}
                <div style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #dbeafe",
                  borderRadius: "0.75rem",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                  padding: "1.5rem",
                }}>
                  <div style={{ marginBottom: "1rem" }}>
                    <h2 style={{
                      display: "flex",
                      alignItems: "center",
                      fontSize: "1.25rem",
                      fontWeight: "600",
                      color: "#1e293b",
                    }}>
                      <Search style={{ width: "1.25rem", height: "1.25rem", color: "#3b82f6", marginRight: "0.5rem" }} />
                      Patient Search
                    </h2>
                    <p style={{ fontSize: "0.875rem", color: "#6b7280" }}>
                      Search patients by Blockchain ID, name, or policy number
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem", flexWrap: "wrap" }}>
                    <input
                      type="text"
                      placeholder="Enter Blockchain ID, name, or policy number..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{
                        flex: 1,
                        minWidth: "200px",
                        padding: "0.75rem",
                        border: "1px solid #dbeafe",
                        borderRadius: "0.375rem",
                        fontSize: "1rem",
                        transition: "all 0.3s",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "#3b82f6";
                        e.target.style.boxShadow = "0 0 5px rgba(59, 130, 246, 0.3)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "#dbeafe";
                        e.target.style.boxShadow = "none";
                      }}
                      onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                      disabled={loading}
                    />
                    <button
                      onClick={handleSearch}
                      disabled={loading}
                      style={{
                        padding: "0.75rem 1.5rem",
                        backgroundColor: loading ? "#6b7280" : "#3b82f6",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "0.375rem",
                        fontSize: "1rem",
                        cursor: loading ? "not-allowed" : "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        transition: "all 0.3s",
                      }}
                      onMouseOver={(e) => !loading && (e.currentTarget.style.backgroundColor = "#2563eb")}
                      onMouseOut={(e) => !loading && (e.currentTarget.style.backgroundColor = "#3b82f6")}
                    >
                      <Search style={{ width: "1rem", height: "1rem" }} />
                      Search
                    </button>
                  </div>

                  {searchResults.length > 0 && (
                    <div style={{ marginTop: "1rem" }}>
                      <h3 style={{ fontSize: "1rem", fontWeight: "500", color: "#1e293b", marginBottom: "1rem" }}>
                        Search Results ({searchResults.length})
                      </h3>
                      {searchResults.map((patient, index) => (
                        <div
                          key={index}
                          style={{
                            border: "1px solid #dbeafe",
                            borderRadius: "0.5rem",
                            padding: "1rem",
                            marginBottom: "0.75rem",
                            backgroundColor: "#ffffff",
                            transition: "all 0.3s",
                          }}
                          onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#f1f5f9"}
                          onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#ffffff"}
                        >
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
                            <div style={{ flex: 1, minWidth: "200px" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
                                <h4 style={{ fontSize: "1rem", fontWeight: "500", color: "#1e293b" }}>
                                  {patient.name || "Unknown"}
                                </h4>
                                <div style={{
                                  padding: "0.25rem 0.5rem",
                                  borderRadius: "0.375rem",
                                  fontSize: "0.75rem",
                                  backgroundColor:
                                    patient.claimStatus === "Approved" ? "#d1fae5" :
                                    patient.claimStatus === "Pending" ? "#fefcbf" :
                                    patient.claimStatus === "Rejected" ? "#fee2e2" : "#e5e7eb",
                                  color:
                                    patient.claimStatus === "Approved" ? "#065f46" :
                                    patient.claimStatus === "Pending" ? "#854d0e" :
                                    patient.claimStatus === "Rejected" ? "#991b1b" : "#6b7280",
                                }}>
                                  {patient.claimStatus || "Unknown"}
                                </div>
                              </div>
                              <div style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: "0.5rem",
                                fontSize: "0.875rem",
                                color: "#6b7280",
                              }}>
                                <div>Policy: {patient.policyNumber || "N/A"}</div>
                                <div>Last Claim: {patient.lastClaim || "N/A"}</div>
                                <div>Claim Amount: {patient.claimAmount || "N/A"}</div>
                                <div style={{ fontFamily: "monospace", fontSize: "0.75rem" }}>
                                  ID: {patient.blockchainId?.substring(0, 20) || "N/A"}...
                                </div>
                              </div>
                            </div>
                            <button
                              onClick={() => handleAccessRecord(patient)}
                              disabled={isAccessing}
                              style={{
                                padding: "0.5rem 1rem",
                                backgroundColor: isAccessing ? "#6b7280" : "#3b82f6",
                                color: "#ffffff",
                                border: "none",
                                borderRadius: "0.375rem",
                                fontSize: "0.875rem",
                                cursor: isAccessing ? "not-allowed" : "pointer",
                                display: "flex",
                                alignItems: "center",
                                gap: "0.5rem",
                                transition: "all 0.3s",
                              }}
                              onMouseOver={(e) => !isAccessing && (e.currentTarget.style.backgroundColor = "#2563eb")}
                              onMouseOut={(e) => !isAccessing && (e.currentTarget.style.backgroundColor = "#3b82f6")}
                            >
                              <Eye style={{ width: "1rem", height: "1rem" }} />
                              Access Record
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {searchQuery && searchResults.length === 0 && !loading && (
                    <div style={{ textAlign: "center", padding: "2rem", color: "#6b7280" }}>
                      <Search style={{ width: "3rem", height: "3rem", color: "#d1d5db", marginBottom: "0.5rem" }} />
                      <p>No patients found matching your search.</p>
                    </div>
                  )}
                </div>

                {/* Accessed Patient Data */}
                {accessedData && (
                  <div style={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #dbeafe",
                    borderRadius: "0.75rem",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                    padding: "1.5rem",
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap" }}>
                      <h2 style={{ fontSize: "1.25rem", fontWeight: "600", color: "#1e293b" }}>
                        Record for {accessedData.name || "Unknown"}
                      </h2>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        {!editMode && (
                          <button
                            onClick={() => setEditMode(true)}
                            style={{
                              padding: "0.5rem 1rem",
                              backgroundColor: "#3b82f6",
                              color: "#ffffff",
                              border: "none",
                              borderRadius: "0.375rem",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                              transition: "all 0.3s",
                            }}
                            onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#2563eb"}
                            onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#3b82f6"}
                          >
                            <Edit style={{ width: "1rem", height: "1rem" }} />
                            Edit
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setAccessedData(null);
                            setEditMode(false);
                          }}
                          style={{
                            padding: "0.5rem 1rem",
                            backgroundColor: "#6b7280",
                            color: "#ffffff",
                            border: "none",
                            borderRadius: "0.375rem",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem",
                            transition: "all 0.3s",
                          }}
                          onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#4b5563"}
                          onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#6b7280"}
                        >
                          <X style={{ width: "1rem", height: "1rem" }} />
                          Close
                        </button>
                      </div>
                    </div>

                    <h3 style={{ fontSize: "1rem", fontWeight: "500", color: "#1e293b", marginBottom: "0.5rem" }}>
                      Insurance Details
                    </h3>
                    {editMode && editedData ? (
                      <div style={{ marginBottom: "1rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                        <div>
                          <label style={{ display: "block", fontSize: "0.875rem", color: "#4b5563", marginBottom: "0.25rem" }}>
                            Policy Number
                          </label>
                          <input
                            type="text"
                            name="insuranceInfo.policyNumber"
                            value={editedData?.insuranceInfo?.policyNumber || ""}
                            onChange={handleInputChange}
                            style={{ width: "100%", padding: "0.5rem", border: "1px solid #dbeafe", borderRadius: "0.375rem" }}
                          />
                        </div>
                        <div>
                          <label style={{ display: "block", fontSize: "0.875rem", color: "#4b5563", marginBottom: "0.25rem" }}>
                            Coverage Details
                          </label>
                          <input
                            type="text"
                            name="insuranceInfo.coverageDetails"
                            value={editedData?.insuranceInfo?.coverageDetails || ""}
                            onChange={handleInputChange}
                            style={{ width: "100%", padding: "0.5rem", border: "1px solid #dbeafe", borderRadius: "0.375rem" }}
                          />
                        </div>
                        <div>
                          <label style={{ display: "block", fontSize: "0.875rem", color: "#4b5563", marginBottom: "0.25rem" }}>
                            Effective Date
                          </label>
                          <input
                            type="date"
                            name="insuranceInfo.effectiveDate"
                            value={editedData?.insuranceInfo?.effectiveDate || ""}
                            onChange={handleInputChange}
                            style={{ width: "100%", padding: "0.5rem", border: "1px solid #dbeafe", borderRadius: "0.375rem" }}
                          />
                        </div>
                        <div>
                          <label style={{ display: "block", fontSize: "0.875rem", color: "#4b5563", marginBottom: "0.25rem" }}>
                            Expiration Date
                          </label>
                          <input
                            type="date"
                            name="insuranceInfo.expirationDate"
                            value={editedData?.insuranceInfo?.expirationDate || ""}
                            onChange={handleInputChange}
                            style={{ width: "100%", padding: "0.5rem", border: "1px solid #dbeafe", borderRadius: "0.375rem" }}
                          />
                        </div>
                        <div>
                          <label style={{ display: "block", fontSize: "0.875rem", color: "#4b5563", marginBottom: "0.25rem" }}>
                            Claim Status
                          </label>
                          <select
                            name="insuranceInfo.claimStatus"
                            value={editedData?.insuranceInfo?.claimStatus || ""}
                            onChange={handleInputChange}
                            style={{ width: "100%", padding: "0.5rem", border: "1px solid #dbeafe", borderRadius: "0.375rem" }}
                          >
                            <option value="">Select Status</option>
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Settled">Settled</option>
                          </select>
                        </div>
                      </div>
                    ) : (
                      <div style={{ marginBottom: "1rem", fontSize: "0.875rem", color: "#4b5563" }}>
                        <p><strong>Policy Number:</strong> {accessedData?.insuranceInfo?.policyNumber || "N/A"}</p>
                        <p><strong>Coverage:</strong> {accessedData?.insuranceInfo?.coverageDetails || "N/A"}</p>
                        <p><strong>Effective Date:</strong> {accessedData?.insuranceInfo?.effectiveDate || "N/A"}</p>
                        <p><strong>Expiration Date:</strong> {accessedData?.insuranceInfo?.expirationDate || "N/A"}</p>
                        <p><strong>Claim Status:</strong> {accessedData?.insuranceInfo?.claimStatus || "N/A"}</p>
                      </div>
                    )}

                    <h3 style={{ fontSize: "1rem", fontWeight: "500", color: "#1e293b", marginBottom: "0.5rem" }}>
                      Claim History
                    </h3>
                    {editMode && editedData ? renderEditClaimHistory(editedData.claimHistory) : renderClaimHistoryTable(accessedData.claimHistory || [])}
                    {editMode && editedData && (
                      <button
                        onClick={handleAddClaim}
                        style={{
                          marginTop: "0.5rem",
                          padding: "0.5rem 1rem",
                          backgroundColor: "#3b82f6",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: "0.375rem",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          transition: "all 0.3s",
                        }}
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#2563eb"}
                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#3b82f6"}
                      >
                        <PlusCircle style={{ width: "1rem", height: "1rem" }} />
                        Add Claim
                      </button>
                    )}
                    {editMode && editedData && (
                      <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem" }}>
                        <button
                          onClick={handleSaveChanges}
                          disabled={loading}
                          style={{
                            flex: 1,
                            padding: "0.75rem",
                            backgroundColor: loading ? "#6b7280" : "#3b82f6",
                            color: "#ffffff",
                            border: "none",
                            borderRadius: "0.375rem",
                            cursor: loading ? "not-allowed" : "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem",
                            transition: "all 0.3s",
                          }}
                          onMouseOver={(e) => !loading && (e.currentTarget.style.backgroundColor = "#2563eb")}
                          onMouseOut={(e) => !loading && (e.currentTarget.style.backgroundColor = "#3b82f6")}
                        >
                          <Save style={{ width: "1rem", height: "1rem" }} />
                          Save Changes
                        </button>
                        <button
                          onClick={() => setEditMode(false)}
                          style={{
                            flex: 1,
                            padding: "0.75rem",
                            backgroundColor: "#6b7280",
                            color: "#ffffff",
                            border: "none",
                            borderRadius: "0.375rem",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem",
                            transition: "all 0.3s",
                          }}
                          onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#4b5563"}
                          onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#6b7280"}
                        >
                          <X style={{ width: "1rem", height: "1rem" }} />
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                {/* Company Info */}
                {insuranceStaff.name && (
                  <div style={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #dbeafe",
                    borderRadius: "0.75rem",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                    padding: "1.5rem",
                  }}>
                    <h2 style={{
                      display: "flex",
                      alignItems: "center",
                      fontSize: "1.125rem",
                      fontWeight: "600",
                      color: "#1e293b",
                      marginBottom: "1rem",
                    }}>
                      <CreditCard style={{ width: "1.25rem", height: "1.25rem", color: "#3b82f6", marginRight: "0.5rem" }} />
                      Company Information
                    </h2>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.875rem" }}>
                      <div>
                        <label style={{ fontWeight: "500", color: "#6b7280" }}>Company</label>
                        <p style={{ color: "#1e293b" }}>{insuranceStaff.name}</p>
                      </div>
                      <div>
                        <label style={{ fontWeight: "500", color: "#6b7280" }}>Email</label>
                        <p style={{ color: "#1e293b" }}>{insuranceStaff.email}</p>
                      </div>
                      <div>
                        <label style={{ fontWeight: "500", color: "#6b7280" }}>License Number</label>
                        <p style={{ fontFamily: "monospace", color: "#1e293b" }}>{insuranceStaff.licenseNumber}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Recent Claims */}
                {recentClaims.length > 0 && (
                  <div style={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #dbeafe",
                    borderRadius: "0.75rem",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                    padding: "1.5rem",
                  }}>
                    <h2 style={{
                      display: "flex",
                      alignItems: "center",
                      fontSize: "1.125rem",
                      fontWeight: "600",
                      color: "#1e293b",
                      marginBottom: "1rem",
                    }}>
                      <FileText style={{ width: "1.25rem", height: "1.25rem", color: "#3b82f6", marginRight: "0.5rem" }} />
                      Recent Claims
                    </h2>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      {recentClaims.slice(0, 5).map((claim, index) => (
                        <div key={index} style={{
                          padding: "0.5rem",
                          border: "1px solid #e5e7eb",
                          borderRadius: "0.375rem",
                          fontSize: "0.875rem",
                        }}>
                          <p><strong>Patient:</strong> {claim.patientName || "N/A"}</p>
                          <p><strong>Amount:</strong> {claim.amount || "N/A"}</p>
                          <p><strong>Status:</strong> {claim.status || "N/A"}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Claims Stats */}
                {claimsStats.totalProcessed > 0 && (
                  <div style={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #dbeafe",
                    borderRadius: "0.75rem",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                    padding: "1.5rem",
                  }}>
                    <h2 style={{
                      display: "flex",
                      alignItems: "center",
                      fontSize: "1.125rem",
                      fontWeight: "600",
                      color: "#1e293b",
                      marginBottom: "1rem",
                    }}>
                      <Activity style={{ width: "1.25rem", height: "1.25rem", color: "#3b82f6", marginRight: "0.5rem" }} />
                      Claims Stats
                    </h2>
                    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                      <div style={{
                        padding: "1rem",
                        backgroundColor: "#f0fdf4",
                        borderRadius: "0.5rem",
                        textAlign: "center",
                      }}>
                        <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#16a34a" }}>
                          {claimsStats.totalProcessed}
                        </p>
                        <p style={{ fontSize: "0.875rem", color: "#6b7280" }}>Total Processed</p>
                      </div>
                      <div style={{
                        padding: "1rem",
                        backgroundColor: "#fefcbf",
                        borderRadius: "0.5rem",
                        textAlign: "center",
                      }}>
                        <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#f59e0b" }}>
                          {claimsStats.pendingReview}
                        </p>
                        <p style={{ fontSize: "0.875rem", color: "#6b7280" }}>Pending Review</p>
                      </div>
                      <div style={{
                        padding: "1rem",
                        backgroundColor: "#dbeafe",
                        borderRadius: "0.5rem",
                        textAlign: "center",
                      }}>
                        <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#3b82f6" }}>
                          {claimsStats.claimsApproved}
                        </p>
                        <p style={{ fontSize: "0.875rem", color: "#6b7280" }}>Claims Approved</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* OTP Modal */}
      {showAccessForm && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 1000,
        }}>
          <div style={{
            backgroundColor: "#ffffff",
            border: "1px solid #dbeafe",
            borderRadius: "0.75rem",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
            padding: "2rem",
            maxWidth: "400px",
            width: "90%",
          }}>
            <h2 style={{
              fontSize: "1.25rem",
              fontWeight: "600",
              color: "#1e293b",
              marginBottom: "1rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}>
              <Shield style={{ width: "1.5rem", height: "1.5rem", color: "#3b82f6" }} />
              Access Record: {selectedPatient?.name || "Unknown"}
            </h2>
            <p style={{ fontSize: "0.875rem", color: "#6b7280", marginBottom: "1rem" }}>
              {otpSent ? "Enter the OTP sent to the patient's phone." : "Verify the patient's phone number to send an OTP."}
            </p>
            {error && (
              <div style={{
                backgroundColor: "#fee2e2",
                color: "#991b1b",
                padding: "0.75rem",
                borderRadius: "0.375rem",
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}>
                <X style={{ width: "1.25rem", height: "1.25rem" }} />
                {error}
              </div>
            )}
            {successMessage && (
              <div style={{
                backgroundColor: "#d1fae5",
                color: "#065f46",
                padding: "0.75rem",
                borderRadius: "0.375rem",
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}>
                <CheckCircle style={{ width: "1.25rem", height: "1.25rem" }} />
                {successMessage}
              </div>
            )}
            {!otpSent ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <input
                  type="tel"
                  placeholder="Patient's phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/[^0-9+]/g, ""))}
                  style={{
                    padding: "0.75rem",
                    border: "1px solid #dbeafe",
                    borderRadius: "0.375rem",
                    fontSize: "1rem",
                    transition: "all 0.3s",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#3b82f6";
                    e.target.style.boxShadow = "0 0 5px rgba(59, 130, 246, 0.3)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#dbeafe";
                    e.target.style.boxShadow = "none";
                  }}
                  disabled={isAccessing}
                />
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    onClick={() => handleAccessRecord(selectedPatient)}
                    disabled={isAccessing || !phone.match(/^\+?\d{10,14}$/)}
                    style={{
                      flex: 1,
                      padding: "0.75rem",
                      backgroundColor: (isAccessing || !phone.match(/^\+?\d{10,14}$/)) ? "#6b7280" : "#3b82f6",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "0.375rem",
                      cursor: (isAccessing || !phone.match(/^\+?\d{10,14}$/)) ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.5rem",
                      transition: "all 0.3s",
                    }}
                    onMouseOver={(e) => !(isAccessing || !phone.match(/^\+?\d{10,14}$/)) && (e.currentTarget.style.backgroundColor = "#2563eb")}
                    onMouseOut={(e) => !(isAccessing || !phone.match(/^\+?\d{10,14}$/)) && (e.currentTarget.style.backgroundColor = "#3b82f6")}
                  >
                    <FileText style={{ width: "1rem", height: "1rem" }} />
                    Send OTP
                  </button>
                  <button
                    onClick={() => {
                      setShowAccessForm(false);
                      setOtp("");
                      setPhone("");
                      setOtpSent(false);
                    }}
                    style={{
                      flex: 1,
                      padding: "0.75rem",
                      backgroundColor: "#6b7280",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "0.375rem",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.5rem",
                      transition: "all 0.3s",
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#4b5563"}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#6b7280"}
                  >
                    <X style={{ width: "1rem", height: "1rem" }} />
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <input
                  type="tel"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))}
                  maxLength={6}
                  style={{
                    padding: "0.75rem",
                    border: "1px solid #dbeafe",
                    borderRadius: "0.375rem",
                    fontSize: "1rem",
                    transition: "all 0.3s",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#3b82f6";
                    e.target.style.boxShadow = "0 0 5px rgba(59, 130, 246, 0.3)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#dbeafe";
                    e.target.style.boxShadow = "none";
                  }}
                  disabled={loading}
                />
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    onClick={handleVerifyOTP}
                    disabled={loading || otp.length !== 6}
                    style={{
                      flex: 1,
                      padding: "0.75rem",
                      backgroundColor: (loading || otp.length !== 6) ? "#6b7280" : "#3b82f6",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "0.375rem",
                      cursor: (loading || otp.length !== 6) ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.5rem",
                      transition: "all 0.3s",
                    }}
                    onMouseOver={(e) => !(loading || otp.length !== 6) && (e.currentTarget.style.backgroundColor = "#2563eb")}
                    onMouseOut={(e) => !(loading || otp.length !== 6) && (e.currentTarget.style.backgroundColor = "#3b82f6")}
                  >
                    <CheckCircle style={{ width: "1rem", height: "1rem" }} />
                    Verify OTP
                  </button>
                  <button
                    onClick={() => {
                      setShowAccessForm(false);
                      setOtp("");
                      setPhone("");
                      setOtpSent(false);
                    }}
                    style={{
                      flex: 1,
                      padding: "0.75rem",
                      backgroundColor: "#6b7280",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "0.375rem",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.5rem",
                      transition: "all 0.3s",
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#4b5563"}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#6b7280"}
                  >
                    <X style={{ width: "1rem", height: "1rem" }} />
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @media (max-width: 768px) {
          div[style*="gridTemplateColumns: 3fr 1fr"] {
            grid-template-columns: 1fr;
          }
          div[style*="gridTemplateColumns: 1fr 1fr"] {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
