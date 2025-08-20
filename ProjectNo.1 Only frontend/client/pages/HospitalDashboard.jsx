import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Shield, Building2, Search, Users, FileText, Calendar, Activity, LogOut, Eye } from "lucide-react";

export default function HospitalDashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [hospitalStaff, setHospitalStaff] = useState({
    name: "",
    email: "",
    role: "Hospital Admin",
    hospital: "",
    department: "All Departments",
  });
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showAccessForm, setShowAccessForm] = useState(false);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [accessedData, setAccessedData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("hospitalToken");
      if (!token) {
        console.log("No token found in localStorage");
        setError("Please log in to access the dashboard");
        navigate("/hospital/dashboard");
        return;
      }
      setLoading(true);
      try {
        const res = await fetch("http://localhost:5000/api/auth/hospital/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log("Profile fetch status:", res.status);
        console.log("Profile fetch headers:", Object.fromEntries(res.headers));
        const text = await res.text();
        console.log("Profile raw response:", text.slice(0, 100));
        const data = JSON.parse(text);
        if (data.success) {
          setHospitalStaff({
            name: data.hospital.hospitalName,
            email: data.hospital.contactEmail,
            role: "Hospital Admin",
            hospital: data.hospital.hospitalName,
            department: "All Departments",
          });
        } else {
          setError(data.message || "Failed to fetch profile");
          navigate("/hospital/dashboard");
        }
      } catch (err) {
        console.error("Fetch profile error:", err);
        setError(`Failed to connect to the server: ${err.message}`);
        navigate("/hospital/dashboard");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [navigate]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setError("Please enter a search query");
      return;
    }
    const token = localStorage.getItem("hospitalToken");
    if (!token) {
      setError("Please log in to search patients");
      navigate("/hospital/dashboard");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `http://localhost:5000/api/auth/patient/search?query=${encodeURIComponent(searchQuery)}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      console.log("Search fetch status:", res.status);
      console.log("Search fetch headers:", Object.fromEntries(res.headers));
      const text = await res.text();
      console.log("Search raw response:", text.slice(0, 100));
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
      setError(`Failed to search patients: ${err.message}`);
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
    if (!phone.trim() || !/^\d{10}$/.test(phone)) {
      setError("Please enter a valid 10-digit phone number");
      return;
    }
    const token = localStorage.getItem("hospitalToken");
    if (!token) {
      setError("Please log in to send OTP");
      navigate("/hospital/dashboard");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/patient/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ blockchainId: selectedPatient.blockchainId, phone }),
      });
      console.log("Send OTP fetch status:", res.status);
      console.log("Send OTP fetch headers:", Object.fromEntries(res.headers));
      const text = await res.text();
      console.log("Send OTP raw response:", text);
      const data = JSON.parse(text);
      if (data.success) {
        setOtpSent(true);
        setError("");
      } else {
        setError(data.message || "Failed to send OTP (e.g., patient not found or phone mismatch)");
      }
    } catch (err) {
      console.error("Send OTP error:", err);
      setError(`Failed to send OTP: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp.trim() || !/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP");
      return;
    }
    const token = localStorage.getItem("hospitalToken");
    if (!token) {
      setError("Please log in to verify OTP");
      navigate("/hospital/dashboard");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/patient/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ blockchainId: selectedPatient.blockchainId, otp }),
      });
      console.log("Verify OTP fetch status:", res.status);
      console.log("Verify OTP fetch headers:", Object.fromEntries(res.headers));
      const text = await res.text();
      console.log("Verify OTP raw response:", text.slice(0, 100));
      const data = JSON.parse(text);
      if (data.success) {
        setAccessedData(data.patient);
        setShowAccessForm(false);
        setError("");
      } else {
        setError(data.message || "Invalid OTP or authentication failed");
      }
    } catch (err) {
      console.error("Verify OTP error:", err);
      setError(`Failed to verify OTP: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("hospitalToken");
    navigate("/hospital/login");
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
            <Shield style={{ width: "2rem", height: "2rem", color: "#3b82f6" }} />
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
                <span style={{ fontSize: "1rem", fontWeight: "500", color: "#3b82f6" }}>
                  {hospitalStaff.name ? hospitalStaff.name[0] : "H"}
                </span>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ fontSize: "0.875rem", fontWeight: "500", color: "#374151" }}>
                  {hospitalStaff.name || "Loading..."}
                </p>
                <p style={{ fontSize: "0.75rem", color: "#6b7280" }}>{hospitalStaff.role}</p>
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

        {!loading && (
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
                Hospital Dashboard
              </h1>
              <p style={{ fontSize: "1rem", color: "#6b7280" }}>
                Welcome, {hospitalStaff.name || "Admin"}. Search and access patient records securely.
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
                gridTemplateColumns: "3fr 1fr", // Adjusted for better sidebar balance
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
                        style={{ width: "1.25rem", height: "1.25rem", color: "#3b82f6", marginRight: "0.5rem" }}
                      />
                      Patient Search
                    </h2>
                    <p style={{ fontSize: "0.875rem", color: "#6b7280" }}>
                      Search for patients using their Blockchain ID or name
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
                    <input
                      type="text"
                      placeholder="Enter Blockchain ID or patient name..."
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
                        transition: "background-color 0.3s",
                      }}
                      onMouseOver={(e) => {
                        if (!loading) e.target.style.backgroundColor = "#2563eb";
                      }}
                      onMouseOut={(e) => {
                        if (!loading) e.target.style.backgroundColor = "#3b82f6";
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
                                      patient.status === "stable"
                                        ? "#d1fae5"
                                        : patient.status === "monitoring"
                                        ? "#fefcbf"
                                        : "#fee2e2",
                                    color:
                                      patient.status === "stable"
                                        ? "#065f46"
                                        : patient.status === "monitoring"
                                        ? "#854d0e"
                                        : "#991b1b",
                                  }}
                                >
                                  {patient.status || "Unknown"}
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
                                <div>Age: {patient.age || "N/A"}</div>
                                <div>Last Visit: {patient.medicalHistory?.[0]?.date || "N/A"}</div>
                                <div>Condition: {patient.medicalHistory?.[0]?.type || "N/A"}</div>
                                <div style={{ fontFamily: "monospace", fontSize: "0.75rem" }}>
                                  ID: {patient.blockchainId?.substring(0, 20) || "N/A"}...
                                </div>
                              </div>
                            </div>
                            <button
                              onClick={() => handleAccessRecord(patient)}
                              disabled={loading}
                              style={{
                                padding: "0.5rem 1rem",
                                backgroundColor: loading ? "#6b7280" : "#3b82f6",
                                color: "#ffffff",
                                border: "none",
                                borderRadius: "0.375rem",
                                fontSize: "0.875rem",
                                cursor: loading ? "not-allowed" : "pointer",
                                display: "flex",
                                alignItems: "center",
                                gap: "0.5rem",
                                transition: "background-color 0.3s",
                              }}
                              onMouseOver={(e) => {
                                if (!loading) e.target.style.backgroundColor = "#2563eb";
                              }}
                              onMouseOut={(e) => {
                                if (!loading) e.target.style.backgroundColor = "#3b82f6";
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
                {showAccessForm && (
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
                          placeholder="Enter patient phone number (10 digits)"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, "").slice(0, 10))}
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
                              backgroundColor: loading ? "#6b7280" : "#3b82f6",
                              color: "#ffffff",
                              border: "none",
                              borderRadius: "0.375rem",
                              cursor: loading ? "not-allowed" : "pointer",
                              transition: "background-color 0.3s",
                            }}
                            onMouseOver={(e) => {
                              if (!loading) e.target.style.backgroundColor = "#2563eb";
                            }}
                            onMouseOut={(e) => {
                              if (!loading) e.target.style.backgroundColor = "#3b82f6";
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
                          onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))}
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
                              backgroundColor: loading ? "#6b7280" : "#3b82f6",
                              color: "#ffffff",
                              border: "none",
                              borderRadius: "0.375rem",
                              cursor: loading ? "not-allowed" : "pointer",
                              transition: "background-color 0.3s",
                            }}
                            onMouseOver={(e) => {
                              if (!loading) e.target.style.backgroundColor = "#2563eb";
                            }}
                            onMouseOut={(e) => {
                              if (!loading) e.target.style.backgroundColor = "#3b82f6";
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
                {accessedData && (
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
                      <p>
                        <strong>Age:</strong> {accessedData.age || "N/A"}
                      </p>
                      <p>
                        <strong>Date of Birth:</strong> {accessedData.dateOfBirth || "N/A"}
                      </p>
                      <p>
                        <strong>Phone:</strong> {accessedData.phone || "N/A"}
                      </p>
                      <p>
                        <strong>Email:</strong> {accessedData.email || "N/A"}
                      </p>
                      <p>
                        <strong>Blood Type:</strong> {accessedData.bloodType || "N/A"}
                      </p>
                      <p>
                        <strong>Emergency Contact:</strong> {accessedData.emergencyContact || "N/A"}
                      </p>
                      <p>
                        <strong>Address:</strong> {accessedData.address || "N/A"}
                      </p>
                    </div>
                    <h3
                      style={{
                        fontSize: "1rem",
                        fontWeight: "500",
                        color: "#1e293b",
                        marginBottom: "0.5rem",
                      }}
                    >
                      Medical History
                    </h3>
                    {accessedData.medicalHistory?.length > 0 ? (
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
                          {accessedData.medicalHistory.map((record, idx) => (
                            <tr key={idx}>
                              <td style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>{record.date || "N/A"}</td>
                              <td style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>{record.type || "N/A"}</td>
                              <td style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>{record.provider || "N/A"}</td>
                              <td style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>{record.doctor || "N/A"}</td>
                              <td style={{ border: "1px solid #dbeafe", padding: "0.5rem" }}>{record.status || "N/A"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <p>No medical history available.</p>
                    )}
                    <h3
                      style={{
                        fontSize: "1rem",
                        fontWeight: "500",
                        color: "#1e293b",
                        marginTop: "1rem",
                        marginBottom: "0.5rem",
                      }}
                    >
                      Insurance Info
                    </h3>
                    <p>
                      <strong>Provider:</strong> {accessedData.insuranceInfo?.provider || "N/A"}
                    </p>
                    <p>
                      <strong>Policy Number:</strong> {accessedData.insuranceInfo?.policyNumber || "N/A"}
                    </p>
                    <p>
                      <strong>Group Number:</strong> {accessedData.insuranceInfo?.groupNumber || "N/A"}
                    </p>
                    <p>
                      <strong>Effective Date:</strong> {accessedData.insuranceInfo?.effectiveDate || "N/A"}
                    </p>
                    <p>
                      <strong>Expiration Date:</strong> {accessedData.insuranceInfo?.expirationDate || "N/A"}
                    </p>
                    <p>
                      <strong>Status:</strong> {accessedData.insuranceInfo?.status || "N/A"}
                    </p>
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

                {/* Recent Activity */}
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
                      Recent Activity
                    </h2>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    <p style={{ color: "#6b7280" }}>No recent activity.</p>
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                {/* Hospital Info */}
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
                        fontSize: "1.125rem",
                        fontWeight: "600",
                        color: "#1e293b",
                      }}
                    >
                      <Building2
                        style={{ width: "1.25rem", height: "1.25rem", color: "#3b82f6", marginRight: "0.5rem" }}
                      />
                      Hospital Information
                    </h2>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    <div>
                      <label style={{ fontSize: "0.875rem", fontWeight: "500", color: "#6b7280" }}>
                        Hospital
                      </label>
                      <p style={{ fontSize: "1rem", fontWeight: "500", color: "#1e293b" }}>
                        {hospitalStaff.hospital || "N/A"}
                      </p>
                    </div>
                    <div>
                      <label style={{ fontSize: "0.875rem", fontWeight: "500", color: "#6b7280" }}>
                        Department
                      </label>
                      <p style={{ fontSize: "1rem", fontWeight: "500", color: "#1e293b" }}>
                        {hospitalStaff.department}
                      </p>
                    </div>
                    <div>
                      <label style={{ fontSize: "0.875rem", fontWeight: "500", color: "#6b7280" }}>
                        Staff ID
                      </label>
                      <p style={{ fontSize: "0.875rem", fontFamily: "monospace", color: "#1e293b" }}>
                        HSP-{hospitalStaff.email ? hospitalStaff.email.split("@")[0] : "2024-001"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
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
                        border: "1px solid #dbeafe",
                        borderRadius: "0.375rem",
                        fontSize: "0.875rem",
                        color: "#1e293b",
                        cursor: "pointer",
                        transition: "background-color 0.3s, color 0.3s",
                      }}
                      onMouseOver={(e) => {
                        e.target.style.backgroundColor = "#f3f4f6";
                        e.target.style.color = "#3b82f6";
                      }}
                      onMouseOut={(e) => {
                        e.target.style.backgroundColor = "#ffffff";
                        e.target.style.color = "#1e293b";
                      }}
                    >
                      <FileText style={{ width: "1rem", height: "1rem" }} />
                      <span>Create New Record</span>
                    </button>
                    <button
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        padding: "0.75rem",
                        backgroundColor: "#ffffff",
                        border: "1px solid #dbeafe",
                        borderRadius: "0.375rem",
                        fontSize: "0.875rem",
                        color: "#1e293b",
                        cursor: "pointer",
                        transition: "background-color 0.3s, color 0.3s",
                      }}
                      onMouseOver={(e) => {
                        e.target.style.backgroundColor = "#f3f4f6";
                        e.target.style.color = "#3b82f6";
                      }}
                      onMouseOut={(e) => {
                        e.target.style.backgroundColor = "#ffffff";
                        e.target.style.color = "#1e293b";
                      }}
                    >
                      <Calendar style={{ width: "1rem", height: "1rem" }} />
                      <span>Schedule Appointment</span>
                    </button>
                    <button
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        padding: "0.75rem",
                        backgroundColor: "#ffffff",
                        border: "1px solid #dbeafe",
                        borderRadius: "0.375rem",
                        fontSize: "0.875rem",
                        color: "#1e293b",
                        cursor: "pointer",
                        transition: "background-color 0.3s, color 0.3s",
                      }}
                      onMouseOver={(e) => {
                        e.target.style.backgroundColor = "#f3f4f6";
                        e.target.style.color = "#3b82f6";
                      }}
                      onMouseOut={(e) => {
                        e.target.style.backgroundColor = "#ffffff";
                        e.target.style.color = "#1e293b";
                      }}
                    >
                      <Users style={{ width: "1rem", height: "1rem" }} />
                      <span>Patient List</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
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