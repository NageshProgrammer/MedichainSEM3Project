import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Shield, Building2, Search, Users, FileText, Calendar, Activity, LogOut, Eye, Edit, Save, CheckCircle, PlusCircle, ArrowLeft, Trash2 } from "lucide-react";

export default function HospitalDashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [hospitalStaff, setHospitalStaff] = useState({
    hospitalName: "",
    contactEmail: "",
    role: "Hospital Admin",
    hospital: "",
    department: "All Departments",
    hospitalId: "",
    doctorId: "",
  });
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [accessedPatients, setAccessedPatients] = useState([]); // New state to hold multiple accessed records
  const [editedPatientIndex, setEditedPatientIndex] = useState(null); // New state for tracking the record being edited
  const [showAccessForm, setShowAccessForm] = useState(false);
  const [otp, setOtp] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [editedData, setEditedData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("hospitalToken");
      if (!token) {
        setError("Please log in to access the dashboard");
        navigate("/hospital/login");
        return;
      }
      setLoading(true);
      setLoadingMessage("Loading profile...");
      try {
        const res = await fetch("http://localhost:5000/api/hospital/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success) {
          setHospitalStaff({
            hospitalName: data.hospital.hospitalName,
            contactEmail: data.hospital.contactEmail,
            role: "Hospital Admin",
            hospital: data.hospital.hospitalName,
            department: data.hospital.department,
            hospitalId: data.hospital._id,
            doctorId: data.hospital.doctorId || null,
          });
        } else {
          setError(data.message || "Failed to fetch profile");
          navigate("/hospital/login");
        }
      } catch (err) {
        console.error("Failed to fetch profile:", err);
        setError("Failed to connect to the server");
        navigate("/hospital/login");
      } finally {
        setLoading(false);
        setLoadingMessage("");
      }
    };
    fetchProfile();
  }, [navigate]);

  useEffect(() => {
    if (editMode && editedPatientIndex !== null) {
      setEditedData({
        ...accessedPatients[editedPatientIndex],
        diagnosis: accessedPatients[editedPatientIndex].diagnosis || "",
        medicalHistory: accessedPatients[editedPatientIndex].medicalHistory ? [...accessedPatients[editedPatientIndex].medicalHistory] : [],
        prescriptions: accessedPatients[editedPatientIndex].prescriptions ? [...accessedPatients[editedPatientIndex].prescriptions] : [],
        labReports: accessedPatients[editedPatientIndex].labReports ? [...accessedPatients[editedPatientIndex].labReports] : [],
        immunizations: accessedPatients[editedPatientIndex].immunizations ? [...accessedPatients[editedPatientIndex].immunizations] : [],
        treatmentPlan: accessedPatients[editedPatientIndex].treatmentPlan || "",
      });
    } else if (!editMode) {
      setEditedData(null);
    }
  }, [editMode, accessedPatients, editedPatientIndex]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setError("Please enter a search query");
      return;
    }
    const token = localStorage.getItem("hospitalToken");
    if (!token) {
      setError("Please log in to search patients");
      navigate("/hospital/login");
      return;
    }
    setLoading(true);
    setLoadingMessage("Searching for patients...");
    setSearchResults([]);
    setError("");
    setSuccessMessage("");
    try {
      const res = await fetch(`http://localhost:5000/api/hospital/search-patients?query=${encodeURIComponent(searchQuery)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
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
      setError("Failed to search patients");
    } finally {
      setLoading(false);
      setLoadingMessage("");
    }
  };

  const handleAccessRecord = async (patient) => {
    setSelectedPatient(patient);
    setLoading(true);
    setLoadingMessage("Sending OTP to patient...");
    setError("");
    setSuccessMessage("");

    const token = localStorage.getItem("hospitalToken");
    if (!token) {
      setError("Please log in to access records");
      navigate("/hospital/login");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/hospital/send-patient-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ patientPhone: patient.phone }),
      });
      const data = await res.json();
      if (data.success) {
        setShowAccessForm(true);
        setSuccessMessage("OTP sent successfully! Please ask the patient for the code.");
      } else {
        setError(data.message || "Failed to send OTP to patient.");
      }
    } catch (err) {
      console.error("OTP Send Error:", err);
      setError("Network error: Failed to send OTP.");
    } finally {
      setLoading(false);
      setLoadingMessage("");
    }
  };

  const handleVerifyOTPAndAccess = async () => {
    if (!otp.trim() || !/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP");
      return;
    }

    setLoading(true);
    setLoadingMessage("Verifying OTP...");
    setError("");
    setSuccessMessage("");

    try {
      const token = localStorage.getItem("hospitalToken");
      const res = await fetch("http://localhost:5000/api/hospital/patient-data", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          blockchainId: selectedPatient.blockchainId,
          otp,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setAccessedPatients(prevPatients => [...prevPatients, data.patient]);
        setShowAccessForm(false);
        setEditMode(false);
        setSelectedPatient(null);
        setSuccessMessage("Record accessed successfully!");
        setOtp("");
      } else {
        setError(data.message || "Failed to fetch patient data after OTP verification.");
      }
    } catch (err) {
      console.error("OTP Verification Error:", err);
      setError("Failed to verify OTP. Please try again.");
    } finally {
      setLoading(false);
      setLoadingMessage("");
    }
  };

  const handleSaveChanges = async () => {
    if (!editedData || editedPatientIndex === null) {
      setError("No changes to save");
      return;
    }
    const token = localStorage.getItem("hospitalToken");
    if (!token) {
      setError("Please log in to save changes");
      return;
    }
    setLoading(true);
    setLoadingMessage("Saving changes...");
    setError("");
    setSuccessMessage("");
    try {
      const payload = {
        diagnosis: editedData.diagnosis || "",
        medicalHistory: editedData.medicalHistory || [],
        prescriptions: editedData.prescriptions || [],
        labReports: editedData.labReports || [],
        immunizations: editedData.immunizations || [],
        treatmentPlan: editedData.treatmentPlan || "",
        doctorId: hospitalStaff.doctorId || null,
        hospitalId: hospitalStaff.hospitalId || null,
      };
      const patientId = accessedPatients[editedPatientIndex]._id;
      const res = await fetch(`http://localhost:5000/api/hospital/update-patient/${patientId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        setAccessedPatients(prevPatients => 
          prevPatients.map((patient, idx) => idx === editedPatientIndex ? data.patient : patient)
        );
        setEditMode(false);
        setEditedPatientIndex(null);
        setSuccessMessage("Changes saved successfully!");
      } else {
        setError(data.message || "Failed to save changes");
      }
    } catch (err) {
      console.error("Save Changes Error:", err);
      setError("Failed to save changes. Please try again.");
    } finally {
      setLoading(false);
      setLoadingMessage("");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("hospitalToken");
    navigate("/hospital/login");
  };

  const handleEdit = (index) => {
    setEditMode(true);
    setEditedPatientIndex(index);
    setEditedData({ ...accessedPatients[index] });
    setError("");
    setSuccessMessage("");
  };
  
  const handleCloseRecord = (index) => {
    setAccessedPatients(prevPatients => prevPatients.filter((_, idx) => idx !== index));
    setEditMode(false);
    setEditedPatientIndex(null);
    setError("");
    setSuccessMessage("Record closed successfully.");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (!editedData) return;

    const [parent, indexStr, field] = name.split("-");
    const index = parseInt(indexStr);

    if (['medicalHistory', 'prescriptions', 'labReports', 'immunizations'].includes(parent)) {
      const updatedArray = [...editedData[parent]];
      updatedArray[index] = { ...updatedArray[index], [field]: value };
      setEditedData({ ...editedData, [parent]: updatedArray });
    } else {
      setEditedData({ ...editedData, [name]: value });
    }
  };

  const handleAddNewRecord = (type) => {
    setEditedData(prevData => {
      const newData = prevData[type] ? [...prevData[type]] : [];
      
      switch(type) {
        case 'medicalHistory':
          newData.push({ date: "", type: "", provider: "", doctor: "", status: "" });
          break;
        case 'prescriptions':
          newData.push({ medicine: "", dosage: "", doctor: "", date: "" });
          break;
        case 'labReports':
          newData.push({ name: "", link: "", hash: "" });
          break;
        case 'immunizations':
          newData.push({ vaccine: "", date: "" });
          break;
        default:
          return prevData;
      }
        
      return { ...prevData, [type]: newData };
    });
  };

  const handleRemoveRecord = (type, indexToRemove) => {
    setEditedData(prevData => ({
      ...prevData,
      [type]: prevData[type].filter((_, index) => index !== indexToRemove),
    }));
  };

  const renderTable = (data, type, headers) => (
    <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "1rem" }}>
      <thead>
        <tr>
          {headers.map(header => (
            <th key={header} style={{ border: "1px solid #dbeafe", padding: "0.75rem", backgroundColor: "#f9fafb", textAlign: "left" }}>{header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((record, idx) => (
          <tr key={idx}>
            {Object.keys(record).map(key => (
              <td key={key} style={{ border: "1px solid #dbeafe", padding: "0.75rem" }}>{record[key] || "N/A"}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );

  const renderEditFields = (data, type) => {
    if (!data || data.length === 0) {
      return <p style={{ color: "#6b7280" }}>No {type} available. Click "Add" to create one.</p>;
    }

    return data.map((record, index) => (
      <div key={index} style={{ marginBottom: "1rem", padding: "0.5rem", border: "1px solid #dbeafe", borderRadius: "0.375rem", position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <p style={{ fontWeight: "600" }}>Record #{index + 1}</p>
          <button
            onClick={() => handleRemoveRecord(type, index)}
            style={{ border: "none", background: "transparent", color: "#ef4444", cursor: "pointer", position: "absolute", top: "0.5rem", right: "0.5rem" }}
          >
            <Trash2 size={16} />
          </button>
        </div>
        {Object.keys(record).map(key => (
          <div key={key} style={{ marginTop: "0.5rem" }}>
            <label style={{ display: "block", fontSize: "0.875rem", color: "#4b5563", marginBottom: "0.25rem" }}>{key.charAt(0).toUpperCase() + key.slice(1)}</label>
            <input
              type={key.includes("date") ? "date" : key.includes("link") ? "url" : "text"}
              name={`${type}-${index}-${key}`}
              value={record[key] || ""}
              onChange={handleInputChange}
              placeholder={key.charAt(0).toUpperCase() + key.slice(1)}
              style={{ width: "100%", padding: "0.5rem", border: "1px solid #dbeafe", borderRadius: "0.375rem" }}
            />
          </div>
        ))}
      </div>
    ));
  };

  return (
    <>
      <div
        style={{
          minHeight: "100vh",
          background: "linear-gradient(135deg, #e6f3ff, #ffffff, #cffafe)",
          fontFamily: '"Roboto", sans-serif',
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
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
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
                    {hospitalStaff.hospitalName ? hospitalStaff.hospitalName[0] : "H"}
                  </span>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ fontSize: "0.875rem", fontWeight: "500", color: "#374151" }}>
                    {hospitalStaff.hospitalName || "Loading..."}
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

        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "2rem 1rem" }}>
          {loading && (
            <div style={{ textAlign: "center", padding: "2rem", color: "#6b7280" }}>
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
              <p>{loadingMessage}</p>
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
                  Welcome, {hospitalStaff.hospitalName || "Admin"}. Search and access patient records securely.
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
              
              {successMessage && (
                <div
                  style={{
                    backgroundColor: "#d1fae5",
                    color: "#065f46",
                    padding: "1rem",
                    borderRadius: "0.375rem",
                    marginBottom: "1rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem"
                  }}
                >
                  <CheckCircle style={{ width: "1.25rem", height: "1.25rem" }} />
                  <p>{successMessage}</p>
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr", gap: "2rem" }}>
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
                          backgroundColor: loading ? "#9ca3af" : "#3b82f6",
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
                          if (!loading) e.currentTarget.style.backgroundColor = "#2563eb";
                        }}
                        onMouseOut={(e) => {
                          if (!loading) e.currentTarget.style.backgroundColor = "#3b82f6";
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
                                  backgroundColor: loading ? "#9ca3af" : "#3b82f6",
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
                                  if (!loading) e.currentTarget.style.backgroundColor = "#2563eb";
                                }}
                                onMouseOut={(e) => {
                                  if (!loading) e.currentTarget.style.backgroundColor = "#3b82f6";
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

                  {/* Accessed Patient Data */}
                  {accessedPatients.map((patient, index) => (
                    <div
                      key={patient._id}
                      style={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #dbeafe",
                        borderRadius: "0.75rem",
                        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                        padding: "1.5rem",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                        <h2
                          style={{
                            fontSize: "1.25rem",
                            fontWeight: "600",
                            color: "#1e293b",
                          }}
                        >
                          Accessed Record for {patient.name || "Unknown"}
                        </h2>
                        {editMode && editedPatientIndex === index ? (
                          <div style={{ display: "flex", gap: "0.5rem" }}>
                            <button
                              onClick={() => {
                                setEditMode(false);
                                setEditedPatientIndex(null);
                                setEditedData(null);
                                setError("");
                                setSuccessMessage("");
                              }}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "0.5rem",
                                padding: "0.5rem 1rem",
                                backgroundColor: "#ef4444",
                                color: "#ffffff",
                                border: "none",
                                borderRadius: "0.375rem",
                                cursor: "pointer",
                                transition: "background-color 0.3s",
                              }}
                              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#dc2626")}
                              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#ef4444")}
                            >
                              <ArrowLeft size={16} />
                              <span>Cancel</span>
                            </button>
                            <button
                              onClick={handleSaveChanges}
                              disabled={loading}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "0.5rem",
                                padding: "0.5rem 1rem",
                                backgroundColor: loading ? "#9ca3af" : "#3b82f6",
                                color: "#ffffff",
                                border: "none",
                                borderRadius: "0.375rem",
                                cursor: loading ? "not-allowed" : "pointer",
                                transition: "background-color 0.3s",
                              }}
                              onMouseOver={(e) => {
                                if (!loading) e.currentTarget.style.backgroundColor = "#2563eb";
                              }}
                              onMouseOut={(e) => {
                                if (!loading) e.currentTarget.style.backgroundColor = "#3b82f6";
                              }}
                            >
                              <Save style={{ width: "1rem", height: "1rem" }} />
                              <span>Save</span>
                            </button>
                          </div>
                        ) : (
                          <div style={{ display: "flex", gap: "0.5rem" }}>
                            <button
                              onClick={() => handleEdit(index)}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "0.5rem",
                                padding: "0.5rem 1rem",
                                backgroundColor: "#3b82f6",
                                color: "#ffffff",
                                border: "none",
                                borderRadius: "0.375rem",
                                cursor: "pointer",
                                transition: "background-color 0.3s",
                              }}
                              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#2563eb")}
                              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#3b82f6")}
                            >
                              <Edit style={{ width: "1rem", height: "1rem" }} />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() => handleCloseRecord(index)}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "0.5rem",
                                padding: "0.5rem 1rem",
                                backgroundColor: "#6b7280",
                                color: "#ffffff",
                                border: "none",
                                borderRadius: "0.375rem",
                                cursor: "pointer",
                                transition: "background-color 0.3s",
                              }}
                              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#4b5563")}
                              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#6b7280")}
                            >
                              Close
                            </button>
                          </div>
                        )}
                      </div>
                      
                      <div style={{ marginBottom: "1rem" }}>
                        <p><strong>Age:</strong> {patient.age || "N/A"}</p>
                        <p><strong>Date of Birth:</strong> {patient.dateOfBirth || "N/A"}</p>
                        <p><strong>Phone:</strong> {patient.phone || "N/A"}</p>
                        <p><strong>Email:</strong> {patient.email || "N/A"}</p>
                        <p><strong>Blood Type:</strong> {patient.bloodType || "N/A"}</p>
                        <p><strong>Emergency Contact:</strong> {patient.emergencyContact || "N/A"}</p>
                        <p><strong>Address:</strong> {patient.address || "N/A"}</p>
                      </div>

                      <h3 style={{ fontSize: "1rem", fontWeight: "500", color: "#1e293b", marginBottom: "0.5rem" }}>Diagnosis</h3>
                      {editMode && editedPatientIndex === index ? (
                        <div style={{ marginBottom: "1rem" }}>
                          <textarea
                            name="diagnosis"
                            value={editedData.diagnosis || ""}
                            onChange={handleInputChange}
                            rows="3"
                            style={{ width: "100%", padding: "0.5rem", border: "1px solid #dbeafe", borderRadius: "0.375rem" }}
                          />
                        </div>
                      ) : (
                        <p style={{ marginBottom: "1rem" }}>{patient.diagnosis || "N/A"}</p>
                      )}

                      <h3 style={{ fontSize: "1rem", fontWeight: "500", color: "#1e293b", marginBottom: "0.5rem", marginTop: "1rem" }}>Medical History</h3>
                      {editMode && editedPatientIndex === index ? renderEditFields(editedData.medicalHistory, 'medicalHistory') : (patient.medicalHistory?.length > 0 ? renderTable(patient.medicalHistory, 'medicalHistory', ["Date", "Type", "Provider", "Doctor", "Status"]) : <p style={{ color: "#6b7280" }}>No medical history available.</p>)}
                      {editMode && editedPatientIndex === index && (
                        <button onClick={() => handleAddNewRecord('medicalHistory')} style={{ marginTop: "0.5rem", padding: "0.5rem 1rem", backgroundColor: "#3b82f6", color: "#fff", border: "none", borderRadius: "0.375rem", cursor: "pointer", transition: "background-color 0.3s", display: "flex", alignItems: "center", gap: "0.5rem" }}><PlusCircle size={16} /> Add Medical Record</button>
                      )}

                      <h3 style={{ fontSize: "1rem", fontWeight: "500", color: "#1e293b", marginBottom: "0.5rem", marginTop: "1rem" }}>Prescriptions</h3>
                      {editMode && editedPatientIndex === index ? renderEditFields(editedData.prescriptions, 'prescriptions') : (patient.prescriptions?.length > 0 ? renderTable(patient.prescriptions, 'prescriptions', ["Medicine", "Dosage", "Doctor", "Date"]) : <p style={{ color: "#6b7280" }}>No prescriptions available.</p>)}
                      {editMode && editedPatientIndex === index && (
                        <button onClick={() => handleAddNewRecord('prescriptions')} style={{ marginTop: "0.5rem", padding: "0.5rem 1rem", backgroundColor: "#3b82f6", color: "#fff", border: "none", borderRadius: "0.375rem", cursor: "pointer", transition: "background-color 0.3s", display: "flex", alignItems: "center", gap: "0.5rem" }}><PlusCircle size={16} /> Add Prescription</button>
                      )}

                      <h3 style={{ fontSize: "1rem", fontWeight: "500", color: "#1e293b", marginBottom: "0.5rem", marginTop: "1rem" }}>Lab Reports</h3>
                      {editMode && editedPatientIndex === index ? renderEditFields(editedData.labReports, 'labReports') : (patient.labReports?.length > 0 ? renderTable(patient.labReports, 'labReports', ["Name", "Link", "Hash"]) : <p style={{ color: "#6b7280" }}>No lab reports available.</p>)}
                      {editMode && editedPatientIndex === index && (
                        <button onClick={() => handleAddNewRecord('labReports')} style={{ marginTop: "0.5rem", padding: "0.5rem 1rem", backgroundColor: "#3b82f6", color: "#fff", border: "none", borderRadius: "0.375rem", cursor: "pointer", transition: "background-color 0.3s", display: "flex", alignItems: "center", gap: "0.5rem" }}><PlusCircle size={16} /> Add Lab Report</button>
                      )}

                      <h3 style={{ fontSize: "1rem", fontWeight: "500", color: "#1e293b", marginBottom: "0.5rem", marginTop: "1rem" }}>Immunizations</h3>
                      {editMode && editedPatientIndex === index ? renderEditFields(editedData.immunizations, 'immunizations') : (patient.immunizations?.length > 0 ? renderTable(patient.immunizations, 'immunizations', ["Vaccine", "Date"]) : <p style={{ color: "#6b7280" }}>No immunizations available.</p>)}
                      {editMode && editedPatientIndex === index && (
                        <button onClick={() => handleAddNewRecord('immunizations')} style={{ marginTop: "0.5rem", padding: "0.5rem 1rem", backgroundColor: "#3b82f6", color: "#fff", border: "none", borderRadius: "0.375rem", cursor: "pointer", transition: "background-color 0.3s", display: "flex", alignItems: "center", gap: "0.5rem" }}><PlusCircle size={16} /> Add Immunization</button>
                      )}

                      <h3 style={{ fontSize: "1rem", fontWeight: "500", color: "#1e293b", marginBottom: "0.5rem", marginTop: "1rem" }}>Treatment Plan</h3>
                      {editMode && editedPatientIndex === index ? (
                        <div style={{ marginBottom: "1rem" }}>
                          <textarea
                            name="treatmentPlan"
                            value={editedData.treatmentPlan || ""}
                            onChange={handleInputChange}
                            rows="3"
                            style={{ width: "100%", padding: "0.5rem", border: "1px solid #dbeafe", borderRadius: "0.375rem" }}
                          />
                        </div>
                      ) : (
                        <p style={{ marginBottom: "1rem" }}>{patient.treatmentPlan || "N/A"}</p>
                      )}
                    </div>
                  ))}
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
                        <label style={{ fontSize: "0.875rem", fontWeight: "500", color: "#6b7280" }}>Hospital</label>
                        <p style={{ fontSize: "1rem", fontWeight: "500", color: "#1e293b" }}>
                          {hospitalStaff.hospitalName || "N/A"}
                        </p>
                      </div>
                      <div>
                        <label style={{ fontSize: "0.875rem", fontWeight: "500", color: "#6b7280" }}>Department</label>
                        <p style={{ fontSize: "1rem", fontWeight: "500", color: "#1e293b" }}>
                          {hospitalStaff.department}
                        </p>
                      </div>
                      <div>
                        <label style={{ fontSize: "0.875rem", fontWeight: "500", color: "#6b7280" }}>Staff ID</label>
                        <p style={{ fontSize: "0.875rem", fontFamily: "monospace", color: "#1e293b" }}>
                          HSP-{hospitalStaff.contactEmail ? hospitalStaff.contactEmail.split("@")[0] : "2024-001"}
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
                      <h2 style={{ fontSize: "1.125rem", fontWeight: "600", color: "#1e293b" }}>Quick Actions</h2>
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
                          e.currentTarget.style.backgroundColor = "#f3f4f6";
                          e.currentTarget.style.color = "#3b82f6";
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.backgroundColor = "#ffffff";
                          e.currentTarget.style.color = "#1e293b";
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
                          e.currentTarget.style.backgroundColor = "#f3f4f6";
                          e.currentTarget.style.color = "#3b82f6";
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.backgroundColor = "#ffffff";
                          e.currentTarget.style.color = "#1e293b";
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
                          e.currentTarget.style.backgroundColor = "#f3f4f6";
                          e.currentTarget.style.color = "#3b82f6";
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.backgroundColor = "#ffffff";
                          e.currentTarget.style.color = "#1e293b";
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

          {showAccessForm && (
            <div
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                backgroundColor: "rgba(0, 0, 0, 0.5)",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                zIndex: 100,
              }}
            >
              <div
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #dbeafe",
                  borderRadius: "0.75rem",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
                  padding: "2rem",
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
                  Enter the OTP sent to the patient's phone number to access their record.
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
                {successMessage && (
                  <div
                    style={{
                      backgroundColor: "#d1fae5",
                      color: "#065f46",
                      padding: "0.5rem",
                      borderRadius: "0.375rem",
                      marginBottom: "1rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem"
                    }}
                  >
                    <CheckCircle style={{ width: "1.25rem", height: "1.25rem" }} />
                    <p>{successMessage}</p>
                  </div>
                )}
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
                    }}
                    disabled={loading}
                  />
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button
                      onClick={handleVerifyOTPAndAccess}
                      disabled={loading}
                      style={{
                        flex: 1,
                        padding: "0.75rem",
                        backgroundColor: loading ? "#9ca3af" : "#3b82f6",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "0.375rem",
                        fontSize: "1rem",
                        cursor: loading ? "not-allowed" : "pointer",
                        transition: "background-color 0.3s",
                      }}
                      onMouseOver={(e) => {
                        if (!loading) e.currentTarget.style.backgroundColor = "#2563eb";
                      }}
                      onMouseOut={(e) => {
                        if (!loading) e.currentTarget.style.backgroundColor = "#3b82f6";
                      }}
                    >
                      Verify OTP
                    </button>
                    <button
                      onClick={() => {
                        setShowAccessForm(false);
                        setOtp("");
                      }}
                      disabled={loading}
                      style={{
                        flex: 1,
                        padding: "0.75rem",
                        backgroundColor: loading ? "#9ca3af" : "#6b7280",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "0.375rem",
                        fontSize: "1rem",
                        cursor: loading ? "not-allowed" : "pointer",
                        transition: "background-color 0.3s",
                      }}
                      onMouseOver={(e) => {
                        if (!loading) e.currentTarget.style.backgroundColor = "#4b5563";
                      }}
                      onMouseOut={(e) => {
                        if (!loading) e.currentTarget.style.backgroundColor = "#6b7280";
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}