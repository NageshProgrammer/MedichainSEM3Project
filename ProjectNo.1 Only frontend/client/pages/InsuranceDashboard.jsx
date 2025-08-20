import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Shield, CreditCard, Search, Users, FileText, Activity, LogOut, Eye } from "lucide-react";

export default function InsuranceDashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [insuranceStaff, setInsuranceStaff] = useState({
    name: "",
    email: "",
    licenseNumber: "",
  });
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showAccessForm, setShowAccessForm] = useState(false);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [accessedData, setAccessedData] = useState(null);
  const [recentClaims, setRecentClaims] = useState([]);
  const [claimsStats, setClaimsStats] = useState({
    totalProcessed: 0,
    pendingReview: 0,
    claimsApproved: 0,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [tokenStatus, setTokenStatus] = useState("checking"); // 'checking', 'valid', 'invalid'
  const navigate = useNavigate();

  const checkTokenValidity = async (token) => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/insurance/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const text = await res.text();
      console.log("Token validation status:", res.status, "Response:", text.slice(0, 100));
      return res.status === 200 && JSON.parse(text).success;
    } catch (err) {
      console.error("Token validation error:", err);
      return false;
    }
  };

  const refreshToken = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/insurance/refresh-token", {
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
        console.log("No token found in localStorage");
        setError("Authentication required. Please log in to access the dashboard.");
        setTokenStatus("invalid");
        setLoading(false);
        return;
      }

      setLoading(true);
      let isValidToken = await checkTokenValidity(token);
      if (!isValidToken) {
        console.log("Attempting token refresh");
        isValidToken = await refreshToken();
        if (!isValidToken) {
          console.log("Invalid or expired token after refresh attempt");
          setError("Session expired or invalid. Please re-login to continue.");
          setTokenStatus("invalid");
          localStorage.removeItem("insuranceToken");
          setLoading(false);
          return;
        }
      }

      setTokenStatus("valid");
      try {
        const res = await fetch("http://localhost:5000/api/auth/insurance/profile", {
          headers: { Authorization: `Bearer ${localStorage.getItem("insuranceToken")}` },
        });
        const text = await res.text();
        console.log("Profile fetch status:", res.status, "Response:", text.slice(0, 100));
        const data = JSON.parse(text);
        if (data.success) {
          setInsuranceStaff({
            name: data.insurance.companyName,
            email: data.insurance.contactEmail,
            licenseNumber: data.insurance.licenseNumber,
          });
          setError("");
        } else {
          setError(data.message || "Failed to fetch profile. Please try again.");
        }
      } catch (err) {
        console.error("Fetch profile error:", err);
        setError(`Failed to connect to the server: ${err.message}. Please check your network or re-login.`);
      } finally {
        setLoading(false);
      }
    };

    const fetchRecentClaims = async () => {
      const token = localStorage.getItem("insuranceToken");
      if (!token || tokenStatus !== "valid") return;
      try {
        const res = await fetch("http://localhost:5000/api/auth/insurance/recent-claims", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const text = await res.text();
        console.log("Recent claims fetch status:", res.status, "Response:", text.slice(0, 100));
        const data = JSON.parse(text);
        if (data.success) {
          setRecentClaims(data.claims || []);
        } else {
          setError(data.message || "Failed to fetch recent claims");
        }
      } catch (err) {
        console.error("Fetch recent claims error:", err);
        setError(`Failed to fetch recent claims: ${err.message}`);
      }
    };

    const fetchClaimsStats = async () => {
      const token = localStorage.getItem("insuranceToken");
      if (!token || tokenStatus !== "valid") return;
      try {
        const res = await fetch("http://localhost:5000/api/auth/insurance/claims-stats", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const text = await res.text();
        console.log("Claims stats fetch status:", res.status, "Response:", text.slice(0, 100));
        const data = JSON.parse(text);
        if (data.success) {
          setClaimsStats({
            totalProcessed: data.stats.totalProcessed || 0,
            pendingReview: data.stats.pendingReview || 0,
            claimsApproved: data.stats.claimsApproved || 0,
          });
        } else {
          setError(data.message || "Failed to fetch claims stats");
        }
      } catch (err) {
        console.error("Fetch claims stats error:", err);
        setError(`Failed to fetch claims stats: ${err.message}`);
      }
    };

    validateAndFetchProfile();
    if (tokenStatus === "valid") {
      fetchRecentClaims();
      fetchClaimsStats();
    }
  }, [tokenStatus]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setError("Please enter a search query");
      return;
    }
    const token = localStorage.getItem("insuranceToken");
    if (!token || tokenStatus !== "valid") {
      setError("Authentication required. Please re-login to search patients.");
      setTokenStatus("invalid");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `http://localhost:5000/api/auth/insurance/search?query=${encodeURIComponent(searchQuery)}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const text = await res.text();
      console.log("Search fetch status:", res.status, "Response:", text.slice(0, 100));
      const data = JSON.parse(text);
      if (data.success) {
        setSearchResults(data.patients || []);
        setError("");
      } else {
        setSearchResults([]);
        setError(data.message || "No patients found");
      }
    } catch (err) {
      console.error("Search error:", err);
      setSearchResults([]);
      setError(`Failed to search patients: ${err.message}. Please check your network or re-login.`);
    } finally {
      setLoading(false);
    }
  };

  const handleAccessRecord = (patient) => {
    setSelectedPatient(patient);
    setShowAccessForm(true);
    setPhone("");
    setOtp("");
    setOtpSent(false);
    setError("");
  };

  const handleSendOTP = async () => {
    const normalizedPhone = phone.replace(/\D/g, "").slice(-10);
    if (!normalizedPhone || !/^\d{10}$/.test(normalizedPhone)) {
      setError("Please enter a valid 10-digit phone number");
      return;
    }
    const token = localStorage.getItem("insuranceToken");
    if (!token || tokenStatus !== "valid") {
      setError("Authentication required. Please re-login to send OTP.");
      setTokenStatus("invalid");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/insurance/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ blockchainId: selectedPatient.blockchainId, phone: normalizedPhone }),
      });
      const text = await res.text();
      console.log("Send OTP fetch status:", res.status, "Response:", text);
      const data = JSON.parse(text);
      if (data.success) {
        setOtpSent(true);
        setError("");
      } else {
        setError(data.message || "Failed to send OTP (e.g., patient not found or phone mismatch)");
      }
    } catch (err) {
      console.error("Send OTP error:", err);
      setError(`Failed to send OTP: ${err.message}. Please try again or re-login.`);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp.trim() || !/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP");
      return;
    }
    const token = localStorage.getItem("insuranceToken");
    if (!token || tokenStatus !== "valid") {
      setError("Authentication required. Please re-login to verify OTP.");
      setTokenStatus("invalid");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/insurance/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ blockchainId: selectedPatient.blockchainId, otp }),
      });
      const text = await res.text();
      console.log("Verify OTP fetch status:", res.status, "Response:", text.slice(0, 100));
      const data = JSON.parse(text);
      if (data.success) {
        setAccessedData(data.patient);
        setShowAccessForm(false);
        setError("");
      } else {
        setError(data.message || "Invalid OTP or authentication failed. Please try again.");
      }
    } catch (err) {
      console.error("Verify OTP error:", err);
      setError(`Failed to verify OTP: ${err.message}. Please check your network or re-login.`);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("insuranceToken");
    setTokenStatus("invalid");
    navigate("/insurance/login");
  };

  const handleRelogin = () => {
    localStorage.removeItem("insuranceToken");
    setTokenStatus("invalid");
    navigate("/insurance/login");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #e6f3ff, #ffffff, #cffafe)",
        fontFamily: '"Poppins", sans-serif',
        color: "#1e293b",
      }}
    >
      {/* Header */}
      <header
        style={{
          backgroundColor: "#ffffff",
          borderBottom: "1px solid #dbeafe",
          position: "sticky",
          top: 0,
          zIndex: 50,
          boxShadow: "0 2px 6px rgba(0, 0, 0, 0.05)",
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            padding: "1rem 1.5rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Link
            to="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              textDecoration: "none",
              color: "#1e293b",
            }}
          >
            <Shield style={{ width: "2rem", height: "2rem", color: "#6b46c1" }} />
            <span style={{ fontSize: "1.5rem", fontWeight: "700" }}>MediChain</span>
          </Link>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1rem",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <div
                style={{
                  width: "2rem",
                  height: "2rem",
                  backgroundColor: "#dbeafe",
                  borderRadius: "9999px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span style={{ fontSize: "1rem", fontWeight: "500", color: "#6b46c1" }}>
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
                transition: "background-color 0.3s, color 0.3s",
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
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "2rem 1rem",
        }}
      >
        {loading && (
          <div
            style={{
              textAlign: "center",
              padding: "2rem",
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

        {!loading && tokenStatus === "invalid" && (
          <div
            style={{
              backgroundColor: "#fee2e2",
              color: "#991b1b",
              padding: "1.5rem",
              borderRadius: "0.75rem",
              marginBottom: "1rem",
              textAlign: "center",
            }}
          >
            <p style={{ fontSize: "1rem", marginBottom: "1rem" }}>{error}</p>
            <button
              onClick={handleRelogin}
              style={{
                padding: "0.75rem 1.5rem",
                backgroundColor: "#6b46c1",
                color: "#ffffff",
                border: "none",
                borderRadius: "0.375rem",
                cursor: "pointer",
                transition: "background-color 0.3s",
              }}
              onMouseOver={(e) => {
                e.target.style.backgroundColor = "#5b21b6";
              }}
              onMouseOut={(e) => {
                e.target.style.backgroundColor = "#6b46c1";
              }}
            >
              Re-login
            </button>
          </div>
        )}

        {!loading && tokenStatus === "valid" && (
          <>
            <div style={{ marginBottom: "2rem" }}>
              <h1
                style={{
                  fontSize: "1.875rem",
                  fontWeight: "700",
                  color: "#1e293b",
                  marginBottom: "0.5rem",
                }}
              >
                Insurance Dashboard
              </h1>
              <p style={{ fontSize: "1rem", color: "#6b7280" }}>
                Welcome, {insuranceStaff.name || "User"}. Search and manage insurance claims securely.
              </p>
            </div>

            {error && (
              <div
                style={{
                  backgroundColor: "#fee2e2",
                  color: "#991b1b",
                  padding: "1rem",
                  borderRadius: "0.375rem",
                  marginBottom: "1rem",
                }}
              >
                {error}
              </div>
            )}

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "3fr 1fr",
                gap: "2rem",
              }}
            >
              {/* Main Content */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                {/* Patient Search */}
                <div
                  style={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #dbeafe",
                    borderRadius: "0.75rem",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                    padding: "1.5rem",
                  }}
                >
                  <div style={{ marginBottom: "1rem" }}>
                    <h2
                      style={{
                        display: "flex",
                        alignItems: "center",
                        fontSize: "1.25rem",
                        fontWeight: "600",
                        color: "#1e293b",
                      }}
                    >
                      <Search
                        style={{ width: "1.25rem", height: "1.25rem", color: "#6b46c1", marginRight: "0.5rem" }}
                      />
                      Patient Search
                    </h2>
                    <p style={{ fontSize: "0.875rem", color: "#6b7280" }}>
                      Search for patients using Blockchain ID, name, or policy number
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
                    <input
                      type="text"
                      placeholder="Enter Blockchain ID, name, or policy number..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{
                        flex: 1,
                        padding: "0.75rem",
                        border: "1px solid #dbeafe",
                        borderRadius: "0.375rem",
                        fontSize: "1rem",
                        transition: "border-color 0.3s, box-shadow 0.3s",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "#6b46c1";
                        e.target.style.boxShadow = "0 0 5px rgba(107, 70, 193, 0.3)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "#dbeafe";
                        e.target.style.boxShadow = "none";
                      }}
                      onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                      disabled={loading || tokenStatus !== "valid"}
                    />
                    <button
                      onClick={handleSearch}
                      disabled={loading || tokenStatus !== "valid"}
                      style={{
                        padding: "0.75rem 1.5rem",
                        backgroundColor: loading || tokenStatus !== "valid" ? "#6b7280" : "#6b46c1",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "0.375rem",
                        fontSize: "1rem",
                        cursor: loading || tokenStatus !== "valid" ? "not-allowed" : "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        transition: "background-color 0.3s",
                      }}
                      onMouseOver={(e) => {
                        if (!loading && tokenStatus === "valid") e.target.style.backgroundColor = "#5b21b6";
                      }}
                      onMouseOut={(e) => {
                        if (!loading && tokenStatus === "valid") e.target.style.backgroundColor = "#6b46c1";
                      }}
                    >
                      <Search style={{ width: "1rem", height: "1rem" }} />
                      <span>Search</span>
                    </button>
                  </div>

                  {/* Search Results */}
                  {searchResults.length > 0 && (
                    <div style={{ marginTop: "1rem" }}>
                      <div style={{ height: "1px", backgroundColor: "#dbeafe", margin: "1rem 0" }} />
                      <h3
                        style={{
                          fontSize: "1rem",
                          fontWeight: "500",
                          color: "#1e293b",
                          marginBottom: "1rem",
                        }}
                      >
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
                            transition: "background-color 0.3s",
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.backgroundColor = "#f1f5f9";
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.backgroundColor = "#ffffff";
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <div style={{ flex: 1 }}>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.75rem",
                                  marginBottom: "0.5rem",
                                }}
                              >
                                <h4 style={{ fontSize: "1rem", fontWeight: "500", color: "#1e293b" }}>
                                  {patient.name || "Unknown"}
                                </h4>
                                <div
                                  style={{
                                    padding: "0.25rem 0.5rem",
                                    borderRadius: "0.375rem",
                                    fontSize: "0.75rem",
                                    backgroundColor:
                                      patient.claimStatus === "approved"
                                        ? "#d1fae5"
                                        : patient.claimStatus === "pending"
                                        ? "#fefcbf"
                                        : "#fee2e2",
                                    color:
                                      patient.claimStatus === "approved"
                                        ? "#065f46"
                                        : patient.claimStatus === "pending"
                                        ? "#854d0e"
                                        : "#991b1b",
                                  }}
                                >
                                  {patient.claimStatus || "Unknown"}
                                </div>
                              </div>
                              <div
                                style={{
                                  display: "grid",
                                  gridTemplateColumns: "1fr 1fr",
                                  gap: "0.5rem",
                                  fontSize: "0.875rem",
                                  color: "#6b7280",
                                }}
                              >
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
                              disabled={loading || tokenStatus !== "valid"}
                              style={{
                                padding: "0.5rem 1rem",
                                backgroundColor: loading || tokenStatus !== "valid" ? "#6b7280" : "#6b46c1",
                                color: "#ffffff",
                                border: "none",
                                borderRadius: "0.375rem",
                                fontSize: "0.875rem",
                                cursor: loading || tokenStatus !== "valid" ? "not-allowed" : "pointer",
                                display: "flex",
                                alignItems: "center",
                                gap: "0.5rem",
                                transition: "background-color 0.3s",
                              }}
                              onMouseOver={(e) => {
                                if (!loading && tokenStatus === "valid") e.target.style.backgroundColor = "#5b21b6";
                              }}
                              onMouseOut={(e) => {
                                if (!loading && tokenStatus === "valid") e.target.style.backgroundColor = "#6b46c1";
                              }}
                            >
                              <Eye style={{ width: "1rem", height: "1rem" }} />
                              <span>Access Record</span>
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

                {/* Access Form */}
                {showAccessForm && tokenStatus === "valid" && (
                  <div
                    style={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #dbeafe",
                      borderRadius: "0.75rem",
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                      padding: "1.5rem",
                      position: "fixed",
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                      zIndex: 100,
                      maxWidth: "500px",
                      width: "90%",
                    }}
                  >
                    <h2
                      style={{
                        fontSize: "1.25rem",
                        fontWeight: "600",
                        color: "#1e293b",
                        marginBottom: "1rem",
                      }}
                    >
                      Access Patient Record: {selectedPatient?.name || "Unknown"}
                    </h2>
                    <p style={{ fontSize: "0.875rem", color: "#6b7280", marginBottom: "1rem" }}>
                      Enter the patient's phone number to receive an OTP, then verify to access their record.
                    </p>
                    {error && (
                      <div
                        style={{
                          backgroundColor: "#fee2e2",
                          color: "#991b1b",
                          padding: "0.5rem",
                          borderRadius: "0.375rem",
                          marginBottom: "1rem",
                        }}
                      >
                        {error}
                      </div>
                    )}
                    {!otpSent ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                        <input
                          type="text"
                          placeholder="Enter phone number (10 digits)"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(-10))}
                          maxLength={10}
                          style={{
                            padding: "0.75rem",
                            border: "1px solid #dbeafe",
                            borderRadius: "0.375rem",
                            fontSize: "1rem",
                          }}
                          disabled={loading}
                        />
                        <div style={{ display: "flex", gap: "0.5rem" }}>
                          <button
                            onClick={handleSendOTP}
                            disabled={loading}
                            style={{
                              flex: 1,
                              padding: "0.75rem",
                              backgroundColor: loading ? "#6b7280" : "#6b46c1",
                              color: "#ffffff",
                              border: "none",
                              borderRadius: "0.375rem",
                              cursor: loading ? "not-allowed" : "pointer",
                              transition: "background-color 0.3s",
                            }}
                            onMouseOver={(e) => {
                              if (!loading) e.target.style.backgroundColor = "#5b21b6";
                            }}
                            onMouseOut={(e) => {
                              if (!loading) e.target.style.backgroundColor = "#6b46c1";
                            }}
                          >
                            Send OTP
                          </button>
                          <button
                            onClick={() => setShowAccessForm(false)}
                            disabled={loading}
                            style={{
                              flex: 1,
                              padding: "0.75rem",
                              backgroundColor: loading ? "#9ca3af" : "#6b7280",
                              color: "#ffffff",
                              border: "none",
                              borderRadius: "0.375rem",
                              cursor: loading ? "not-allowed" : "pointer",
                              transition: "background-color 0.3s",
                            }}
                            onMouseOver={(e) => {
                              if (!loading) e.target.style.backgroundColor = "#4b5563";
                            }}
                            onMouseOut={(e) => {
                              if (!loading) e.target.style.backgroundColor = "#6b7280";
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                        <input
                          type="text"
                          placeholder="Enter 6-digit OTP"
                          value={otp}
                          onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                          maxLength={6}
                          style={{
                            padding: "0.75rem",
                            border: "1px solid #dbeafe",
                            borderRadius: "0.375rem",
                            fontSize: "1rem",
                          }}
                          disabled={loading}
                        />
                        <div style={{ display: "flex", gap: "0.5rem" }}>
                          <button
                            onClick={handleVerifyOTP}
                            disabled={loading}
                            style={{
                              flex: 1,
                              padding: "0.75rem",
                              backgroundColor: loading ? "#6b7280" : "#6b46c1",
                              color: "#ffffff",
                              border: "none",
                              borderRadius: "0.375rem",
                              cursor: loading ? "not-allowed" : "pointer",
                              transition: "background-color 0.3s",
                            }}
                            onMouseOver={(e) => {
                              if (!loading) e.target.style.backgroundColor = "#5b21b6";
                            }}
                            onMouseOut={(e) => {
                              if (!loading) e.target.style.backgroundColor = "#6b46c1";
                            }}
                          >
                            Verify OTP
                          </button>
                          <button
                            onClick={() => setShowAccessForm(false)}
                            disabled={loading}
                            style={{
                              flex: 1,
                              padding: "0.75rem",
                              backgroundColor: loading ? "#9ca3af" : "#6b7280",
                              color: "#ffffff",
                              border: "none",
                              borderRadius: "0.375rem",
                              cursor: loading ? "not-allowed" : "pointer",
                              transition: "background-color 0.3s",
                            }}
                            onMouseOver={(e) => {
                              if (!loading) e.target.style.backgroundColor = "#4b5563";
                            }}
                            onMouseOut={(e) => {
                              if (!loading) e.target.style.backgroundColor = "#6b7280";
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Accessed Patient Data */}
                {accessedData && tokenStatus === "valid" && (
                  <div
                    style={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #dbeafe",
                      borderRadius: "0.75rem",
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                      padding: "1.5rem",
                    }}
                  >
                    <h2
                      style={{
                        fontSize: "1.25rem",
                        fontWeight: "600",
                        color: "#1e293b",
                        marginBottom: "1rem",
                      }}
                    >
                      Accessed Record for {accessedData.name || "Unknown"}
                    </h2>
                    <div style={{ marginBottom: "1rem" }}>
                      <p><strong>Blockchain ID:</strong> {accessedData.blockchainId || "N/A"}</p>
                      <p><strong>Policy Number:</strong> {accessedData.policyNumber || "N/A"}</p>
                      <p><strong>Insurance Provider:</strong> {accessedData.provider || "N/A"}</p>
                      <p><strong>Group Number:</strong> {accessedData.groupNumber || "N/A"}</p>
                      <p><strong>Effective Date:</strong> {accessedData.effectiveDate || "N/A"}</p>
                      <p><strong>Expiration Date:</strong> {accessedData.expirationDate || "N/A"}</p>
                      <p><strong>Status:</strong> {accessedData.status || "N/A"}</p>
                    </div>
                    <h3
                      style={{
                        fontSize: "1rem",
                        fontWeight: "500",
                        color: "#1e293b",
                        marginBottom: "0.5rem",
                      }}
                    >
                      Claim History
                    </h3>
                    {accessedData.claimHistory && accessedData.claimHistory.length > 0 ? (
                      <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                          <tr>
                            <th style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>Date</th>
                            <th style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>Type</th>
                            <th style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>Provider</th>
                            <th style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>Doctor</th>
                            <th style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {accessedData.claimHistory.map((history, idx) => (
                            <tr key={idx}>
                              <td style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>{history.date || "N/A"}</td>
                              <td style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>{history.type || "N/A"}</td>
                              <td style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>{history.provider || "N/A"}</td>
                              <td style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>{history.doctor || "N/A"}</td>
                              <td style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>{history.status || "N/A"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <p>No claim history available.</p>
                    )}
                    <button
                      onClick={() => setAccessedData(null)}
                      style={{
                        marginTop: "1rem",
                        padding: "0.75rem 1.5rem",
                        backgroundColor: "#6b7280",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "0.375rem",
                        cursor: "pointer",
                        transition: "background-color 0.3s",
                      }}
                      onMouseOver={(e) => {
                        e.target.style.backgroundColor = "#4b5563";
                      }}
                      onMouseOut={(e) => {
                        e.target.style.backgroundColor = "#6b7280";
                      }}
                    >
                      Close Record
                    </button>
                  </div>
                )}

                {/* Recent Claims */}
                {tokenStatus === "valid" && (
                  <div
                    style={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #dbeafe",
                      borderRadius: "0.75rem",
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                      padding: "1.5rem",
                    }}
                  >
                    <div style={{ marginBottom: "1rem" }}>
                      <h2
                        style={{
                          display: "flex",
                          alignItems: "center",
                          fontSize: "1.25rem",
                          fontWeight: "600",
                          color: "#1e293b",
                        }}
                      >
                        <Activity
                          style={{ width: "1.25rem", height: "1.25rem", color: "#6b7280", marginRight: "0.5rem" }}
                        />
                        Recent Claims Activity
                      </h2>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                      {loading ? (
                        <p>Loading recent claims...</p>
                      ) : recentClaims.length > 0 ? (
                        recentClaims.map((claim, index) => (
                          <div
                            key={index}
                            style={{
                              border: "1px solid #dbeafe",
                              borderRadius: "0.5rem",
                              padding: "0.75rem",
                              backgroundColor: "#ffffff",
                            }}
                          >
                            <p><strong>Patient:</strong> {claim.patientName || "N/A"}</p>
                            <p><strong>Policy:</strong> {claim.policyNumber || "N/A"}</p>
                            <p><strong>Amount:</strong> {claim.amount || "N/A"}</p>
                            <p><strong>Date:</strong> {claim.date || "N/A"}</p>
                            <p><strong>Status:</strong> {claim.status || "N/A"}</p>
                          </div>
                        ))
                      ) : (
                        <p>No recent claims available. Please check back later.</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                {/* Company Info */}
                <div
                  style={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #e0e7ff",
                    borderRadius: "0.75rem",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                    padding: "1.5rem",
                  }}
                >
                  <div style={{ marginBottom: "1rem" }}>
                    <h2
                      style={{
                        display: "flex",
                        alignItems: "center",
                        fontSize: "1.125rem",
                        fontWeight: "600",
                        color: "#1e293b",
                      }}
                    >
                      <CreditCard
                        style={{ width: "1.25rem", height: "1.25rem", color: "#6b46c1", marginRight: "0.5rem" }}
                      />
                      Company Information
                    </h2>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    <div>
                      <label style={{ fontSize: "0.875rem", fontWeight: "500", color: "#6b7280" }}>
                        Company
                      </label>
                      <p style={{ fontSize: "1rem", fontWeight: "500", color: "#1e293b" }}>
                        {insuranceStaff.name || "Loading..."}
                      </p>
                    </div>
                    <div>
                      <label style={{ fontSize: "0.875rem", fontWeight: "500", color: "#6b7280" }}>
                        Email
                      </label>
                      <p style={{ fontSize: "1rem", fontWeight: "500", color: "#1e293b" }}>
                        {insuranceStaff.email || "Loading..."}
                      </p>
                    </div>
                    <div>
                      <label style={{ fontSize: "0.875rem", fontWeight: "500", color: "#6b7280" }}>
                        License Number
                      </label>
                      <p style={{ fontSize: "0.875rem", fontFamily: "monospace", color: "#1e293b" }}>
                        {insuranceStaff.licenseNumber || "Loading..."}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Claims Stats */}
                {tokenStatus === "valid" && (
                  <div
                    style={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #d1fae5",
                      borderRadius: "0.75rem",
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                      padding: "1.5rem",
                    }}
                  >
                    <div style={{ marginBottom: "1rem" }}>
                      <h2
                        style={{
                          display: "flex",
                          alignItems: "center",
                          fontSize: "1.125rem",
                          fontWeight: "600",
                          color: "#1e293b",
                        }}
                      >
                        <Activity
                          style={{ width: "1.25rem", height: "1.25rem", color: "#16a34a", marginRight: "0.5rem" }}
                        />
                        Today's Claims (as of 12:05 AM IST, Aug 20, 2025)
                      </h2>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                      <div
                        style={{
                          padding: "1rem",
                          backgroundColor: "#f0fdf4",
                          borderRadius: "0.5rem",
                          textAlign: "center",
                        }}
                      >
                        <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#16a34a" }}>
                          {claimsStats.totalProcessed}
                        </p>
                        <p style={{ fontSize: "0.875rem", color: "#6b7280" }}>Total Processed</p>
                      </div>
                      <div
                        style={{
                          padding: "1rem",
                          backgroundColor: "#fefcbf",
                          borderRadius: "0.5rem",
                          textAlign: "center",
                        }}
                      >
                        <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#f59e0b" }}>
                          {claimsStats.pendingReview}
                        </p>
                        <p style={{ fontSize: "0.875rem", color: "#6b7280" }}>Pending Review</p>
                      </div>
                      <div
                        style={{
                          padding: "1rem",
                          backgroundColor: "#dbeafe",
                          borderRadius: "0.5rem",
                          textAlign: "center",
                        }}
                      >
                        <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#3b82f6" }}>
                          {claimsStats.claimsApproved}
                        </p>
                        <p style={{ fontSize: "0.875rem", color: "#6b7280" }}>Claims Approved</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Quick Actions */}
                {tokenStatus === "valid" && (
                  <div
                    style={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "0.75rem",
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                      padding: "1.5rem",
                    }}
                  >
                    <div style={{ marginBottom: "1rem" }}>
                      <h2 style={{ fontSize: "1.125rem", fontWeight: "600", color: "#1e293b" }}>
                        Quick Actions
                      </h2>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      <button
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          padding: "0.75rem",
                          backgroundColor: "#ffffff",
                          border: "1px solid #e0e7ff",
                          borderRadius: "0.375rem",
                          fontSize: "0.875rem",
                          color: "#1e293b",
                          cursor: "pointer",
                          transition: "background-color 0.3s, color 0.3s",
                        }}
                        onMouseOver={(e) => {
                          e.target.style.backgroundColor = "#f3f4f6";
                          e.target.style.color = "#6b46c1";
                        }}
                        onMouseOut={(e) => {
                          e.target.style.backgroundColor = "#ffffff";
                          e.target.style.color = "#1e293b";
                        }}
                      >
                        <FileText style={{ width: "1rem", height: "1rem" }} />
                        <span>Review Claims</span>
                      </button>
                      <button
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          padding: "0.75rem",
                          backgroundColor: "#ffffff",
                          border: "1px solid #e0e7ff",
                          borderRadius: "0.375rem",
                          fontSize: "0.875rem",
                          color: "#1e293b",
                          cursor: "pointer",
                          transition: "background-color 0.3s, color 0.3s",
                        }}
                        onMouseOver={(e) => {
                          e.target.style.backgroundColor = "#f3f4f6";
                          e.target.style.color = "#6b46c1";
                        }}
                        onMouseOut={(e) => {
                          e.target.style.backgroundColor = "#ffffff";
                          e.target.style.color = "#1e293b";
                        }}
                      >
                        <Users style={{ width: "1rem", height: "1rem" }} />
                        <span>Policy Verification</span>
                      </button>
                      <button
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          padding: "0.75rem",
                          backgroundColor: "#ffffff",
                          border: "1px solid #e0e7ff",
                          borderRadius: "0.375rem",
                          fontSize: "0.875rem",
                          color: "#1e293b",
                          cursor: "pointer",
                          transition: "background-color 0.3s, color 0.3s",
                        }}
                        onMouseOver={(e) => {
                          e.target.style.backgroundColor = "#f3f4f6";
                          e.target.style.color = "#6b46c1";
                        }}
                        onMouseOut={(e) => {
                          e.target.style.backgroundColor = "#ffffff";
                          e.target.style.color = "#1e293b";
                        }}
                      >
                        <Activity style={{ width: "1rem", height: "1rem" }} />
                        <span>Claims Report</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}