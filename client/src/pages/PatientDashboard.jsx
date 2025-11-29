import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Shield, User, FileText, CreditCard, Activity, Calendar, MapPin, Phone, Mail, LogOut, X, Copy } from "lucide-react";
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// Separate component for the PDF report layout
const ReportTemplate = ({ patient, ref }) => {
  if (!patient) return null;

  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    marginBottom: '1rem',
    fontSize: '0.9rem',
  };
  const thStyle = {
    border: '1px solid #dbeafe',
    padding: '0.75rem',
    backgroundColor: '#eff6ff',
    textAlign: 'left',
    fontWeight: '600',
    color: '#1e293b',
  };
  const tdStyle = {
    border: '1px solid #dbeafe',
    padding: '0.75rem',
    verticalAlign: 'top',
    color: '#334155',
  };
  const sectionTitleStyle = {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: '0.75rem',
    marginTop: '1.5rem',
    borderBottom: '2px solid #3b82f6',
    paddingBottom: '0.25rem',
  };
  const proseStyle = {
    fontSize: '0.9rem',
    color: '#334155',
    marginBottom: '1rem',
    lineHeight: '1.5',
  };
  const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '2px solid #3b82f6',
    paddingBottom: '0.5rem',
    marginBottom: '1.5rem',
  };
  const footerStyle = {
    position: 'absolute',
    bottom: '1rem',
    width: '100%',
    textAlign: 'center',
    fontSize: '0.8rem',
    color: '#64748b',
    borderTop: '1px solid #e0e7ff',
    paddingTop: '0.5rem',
  };

  return (
    <div ref={ref} style={{ padding: '2rem', fontFamily: 'Arial, sans-serif', backgroundColor: 'white', display: 'none', position: 'relative', minHeight: '297mm' }}>
      <div style={headerStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Shield style={{ height: '2rem', width: '2rem', color: '#3b82f6' }} />
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1e293b' }}>MediChain Patient Report</h1>
        </div>
        <p style={{ fontSize: '0.875rem', color: '#64748b' }}>Generated on: {new Date().toLocaleDateString()}</p>
      </div>

      {/* Personal Information */}
      <h2 style={sectionTitleStyle}>Personal Information</h2>
      <div style={{ ...proseStyle, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
        <p><strong>Name:</strong> {patient.name}</p>
        <p><strong>Date of Birth:</strong> {patient.dateOfBirth}</p>
        <p><strong>Emergency Contact:</strong> {patient.emergencyContact || 'N/A'}</p>
        <p><strong>Address:</strong> {patient.address || 'N/A'}</p>
        <p><strong>Email:</strong> {patient.email}</p>
        <p><strong>Phone:</strong> {patient.phone || 'N/A'}</p>
      </div>

      {/* Insurance Details */}
      <h2 style={sectionTitleStyle}>Insurance Details</h2>
      <div style={{ ...proseStyle, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
        <p><strong>Provider:</strong> {patient.insuranceInfo?.provider || 'N/A'}</p>
        <p><strong>Policy Number:</strong> {patient.insuranceInfo?.policyNumber || 'N/A'}</p>
        <p><strong>Status:</strong> {patient.insuranceInfo?.status || 'N/A'}</p>
        <p><strong>Coverage Period:</strong> {patient.insuranceInfo?.effectiveDate || 'N/A'} to {patient.insuranceInfo?.expirationDate || 'N/A'}</p>
        <p><strong>Contact Info:</strong> {patient.insuranceInfo?.contactInfo || 'N/A'}</p>
      </div>

      {/* Allergies */}
      <h2 style={sectionTitleStyle}>Allergies</h2>
      <p style={proseStyle}>
        {(patient.allergies?.length > 0) ? patient.allergies.join(', ') : patient.allergies || 'None recorded'}
      </p>

      {/* Diagnosis */}
      <h2 style={sectionTitleStyle}>Diagnosis</h2>
      <p style={proseStyle}>{patient.diagnosis || 'N/A'}</p>

      {/* Medical History */}
      <h2 style={sectionTitleStyle}>Medical History</h2>
      {(patient.medicalHistory?.length > 0) ? (
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Date</th>
              <th style={thStyle}>Type</th>
              <th style={thStyle}>Provider</th>
              <th style={thStyle}>Doctor</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Transaction Hash</th>
            </tr>
          </thead>
          <tbody>
            {patient.medicalHistory.map((record, index) => (
              <tr key={index}>
                <td style={tdStyle}>{record.date || 'N/A'}</td>
                <td style={tdStyle}>{record.type || 'N/A'}</td>
                <td style={tdStyle}>{record.provider || 'N/A'}</td>
                <td style={tdStyle}>{record.doctor || 'N/A'}</td>
                <td style={tdStyle}>{record.status || 'N/A'}</td>
                <td style={tdStyle}>{record.hash || 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p style={proseStyle}>No medical history records available.</p>
      )}

      {/* Prescriptions */}
      <h2 style={sectionTitleStyle}>Prescriptions</h2>
      {(patient.prescriptions?.length > 0) ? (
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Medicine</th>
              <th style={thStyle}>Dosage</th>
              <th style={thStyle}>Doctor</th>
              <th style={thStyle}>Date</th>
              <th style={thStyle}>Transaction Hash</th>
            </tr>
          </thead>
          <tbody>
            {patient.prescriptions.map((record, index) => (
              <tr key={index}>
                <td style={tdStyle}>{record.medicine || 'N/A'}</td>
                <td style={tdStyle}>{record.dosage || 'N/A'}</td>
                <td style={tdStyle}>{record.doctor || 'N/A'}</td>
                <td style={tdStyle}>{record.date || 'N/A'}</td>
                <td style={tdStyle}>{record.hash || 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p style={proseStyle}>No prescription records available.</p>
      )}

      {/* Lab Reports */}
      <h2 style={sectionTitleStyle}>Lab Reports</h2>
      {(patient.labReports?.length > 0) ? (
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>Link</th>
              <th style={thStyle}>Hash</th>
              <th style={thStyle}>Transaction Hash</th>
            </tr>
          </thead>
          <tbody>
            {patient.labReports.map((record, index) => (
              <tr key={index}>
                <td style={tdStyle}>{record.name || 'N/A'}</td>
                <td style={tdStyle}>
                  <a href={record.link} target="_blank" rel="noopener noreferrer">{record.link ? 'View Report' : 'N/A'}</a>
                </td>
                <td style={tdStyle}>{record.hash || 'N/A'}</td>
                <td style={tdStyle}>{record.transactionHash || 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p style={proseStyle}>No lab reports available.</p>
      )}

      {/* Immunizations */}
      <h2 style={sectionTitleStyle}>Immunizations</h2>
      {(patient.immunizations?.length > 0) ? (
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Vaccine</th>
              <th style={thStyle}>Date</th>
              <th style={thStyle}>Transaction Hash</th>
            </tr>
          </thead>
          <tbody>
            {patient.immunizations.map((record, index) => (
              <tr key={index}>
                <td style={tdStyle}>{record.vaccine || 'N/A'}</td>
                <td style={tdStyle}>{record.date || 'N/A'}</td>
                <td style={tdStyle}>{record.hash || 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p style={proseStyle}>No immunization records available.</p>
      )}

      {/* Treatment Plan */}
      <h2 style={sectionTitleStyle}>Treatment Plan</h2>
      <p style={proseStyle}>{patient.treatmentPlan || 'N/A'}</p>

      <div style={footerStyle}>
        <p>Page {1} | MediChain Health Report | Generated on {new Date().toLocaleDateString()}</p>
      </div>
    </div>
  );
};

export default function PatientDashboard() {
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [isCardGenerated, setIsCardGenerated] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [selectedRecord, setSelectedRecord] = useState(null);
  const cardRef = useRef(null);
  const reportRef = useRef(null);
  const navigate = useNavigate();

  // Custom message modal handler
  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 3000);
  };

  // Fetch patient data from the backend
  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        const token = localStorage.getItem("patientToken");
        if (!token) {
          setError("No authentication token found. Please log in.");
          setLoading(false);
          navigate("/patient/login");
          return;
        }

        const response = await fetch("http://localhost:5000/api/patient/profile", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
        });

        console.log("Profile fetch status:", response.status);

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.message || "Failed to fetch patient data");
        }

        const data = await response.json();
        if (data.success) {
          setPatient(data.patient);
          setError(null);
        } else {
          throw new Error(data.message || "Failed to fetch patient data");
        }
      } catch (err) {
        console.error("Fetch profile error:", err);
        setError(err.message || "An error occurred while fetching data");
        localStorage.removeItem("patientToken");
        localStorage.removeItem("blockchainId");
        navigate("/patient/login");
      } finally {
        setLoading(false);
      }
    };

    fetchPatientData();
  }, [navigate]);

  // Handle Logout
  const handleLogout = () => {
    localStorage.removeItem("patientToken");
    localStorage.removeItem("blockchainId");
    navigate("/patient/login");
  };

  // Generate and download PDF for All Records
  const handleDownloadFullReport = async () => {
    if (!reportRef.current) {
      showMessage("error", "Failed to find content for download.");
      return;
    }
    
    reportRef.current.style.display = 'block';

    html2canvas(reportRef.current, {
      scale: 2,
      useCORS: true,
      logging: true,
    }).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`Patient_Report_${patient.name.replace(/ /g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`);
      showMessage("success", "Your full medical report has been downloaded!");
      
      reportRef.current.style.display = 'none';
    }).catch(err => {
      console.error("Download error:", err);
      showMessage("error", "Failed to generate report. Check console for details.");
      reportRef.current.style.display = 'none';
    });
  };

  // Handle navigation to Update Personal Info page
  const handleUpdatePersonalInfo = () => {
    navigate("/patient/update-profile");
  };

  // Function to copy Blockchain ID to clipboard
  const handleCopyBlockchainId = () => {
    if (patient && patient.blockchainId) {
      navigator.clipboard.writeText(patient.blockchainId);
      showMessage("success", "Blockchain ID copied to clipboard!");
    }
  };

  // Handle Card Generation
  const handleGenerateCard = () => {
    setIsCardModalOpen(true);
    setIsCardGenerated(true);
  };

  // Handle Card Download
  const handleDownloadCard = () => {
    if (cardRef.current) {
      html2canvas(cardRef.current, { scale: 2 }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: [100, 150]
        });
        const imgWidth = 100;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
        pdf.save(`MediChain_Card_${patient.name.replace(/ /g, '_')}.pdf`);
      });
    }
  };

  // Handle modal close
  const handleCloseModal = () => {
    setIsCardModalOpen(false);
    setIsCardGenerated(false);
  };

  // Handle viewing a specific record
  const handleViewRecord = (record) => {
    setSelectedRecord(patient);
  };

  // Handle closing the record view modal
  const handleCloseRecordView = () => {
    setSelectedRecord(null);
  };

  // Inline styles for the component
  const containerStyle = {
    minHeight: "100vh",
    background: "linear-gradient(to bottom right, #e0f7fa, #ffffff, #e6f3ff)",
    fontFamily: "Arial, sans-serif",
    color: "#1e293b",
  };

  const backgroundContentStyle = {
    filter: (isCardModalOpen || selectedRecord) ? "blur(5px)" : "none",
    transition: "filter 0.3s ease-in-out",
  };

  const headerStyle = {
    backgroundColor: "#ffffff",
    borderBottom: "1px solid #e0e7ff",
    padding: "1rem 1.5rem",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  };
  const logoStyle = {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    textDecoration: "none",
    color: "#1e293b",
    fontSize: "1.5rem",
    fontWeight: "bold",
  };
  const userSectionStyle = {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
  };
  const avatarStyle = {
    height: "2.5rem",
    width: "2.5rem",
    borderRadius: "50%",
    backgroundColor: "#e0e7ff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    color: "#3b82f6",
    fontSize: "1rem",
    fontWeight: "bold",
  };
  const buttonStyle = {
    padding: "0.5rem 1rem",
    borderRadius: "0.375rem",
    border: "1px solid #d1d5db",
    backgroundColor: "#ffffff",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    transition: "background-color 0.2s, color 0.2s",
  };
  const mainContentStyle = {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "2rem 1.5rem",
  };
  const titleStyle = {
    fontSize: "1.875rem",
    fontWeight: "bold",
    marginBottom: "0.5rem",
    color: "#1e293b",
  };
  const subtitleStyle = {
    fontSize: "1rem",
    color: "#64748b",
  };
  const cardContainerStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "2rem",
    marginTop: "2rem",
  };
  const cardStyle = {
    backgroundColor: "#ffffff",
    border: "1px solid #e0e7ff",
    borderRadius: "0.5rem",
    padding: "1.5rem",
    boxShadow: "0 4px 6px rgba(0,0,0,0.05)",
  };
  const cardHeaderStyle = {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    fontSize: "1.25rem",
    fontWeight: "bold",
    marginBottom: "1rem",
    color: "#1e293b",
  };
  const separatorStyle = {
    height: "1px",
    backgroundColor: "#e0e7ff",
    margin: "1rem 0",
  };
  const infoGridStyle = {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "1rem",
  };
  const labelStyle = {
    fontSize: "0.875rem",
    color: "#64748b",
  };
  const valueStyle = {
    fontSize: "1rem",
    fontWeight: "bold",
    color: "#1e293b",
  };
  const contactInfoStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  };
  const contactItemStyle = {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    color: "#64748b",
  };
  const historyItemStyle = {
    border: "1px solid #e0e7ff",
    borderRadius: "0.5rem",
    padding: "1rem",
    marginBottom: "1rem",
    backgroundColor: "#ffffff",
  };
  const historyHeaderStyle = {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "0.5rem",
  };
  const historyDetailsStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "0.5rem",
    fontSize: "0.875rem",
    color: "#64748b",
  };
  const badgeStyle = {
    padding: "0.25rem 0.5rem",
    borderRadius: "0.375rem",
    fontSize: "0.75rem",
    backgroundColor: "#d1fae5",
    color: "#065f46",
  };
  const quickActionStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  };
  const modalOverlayStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    zIndex: 1000,
    overflowY: "auto",
    padding: "1rem",
  };
  const modalContentStyle = {
    backgroundColor: "white",
    padding: "2rem",
    borderRadius: "10px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
    maxWidth: "90vw",
    width: "100%",
    maxHeight: "90vh",
    overflowY: "auto",
    position: "relative",
    textAlign: "center",
  };
  const modalCloseButtonStyle = {
    position: "absolute",
    top: "1rem",
    right: "1rem",
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#999",
  };
  const cardComponentStyle = {
    background: "linear-gradient(135deg, #f0f7ff, #ffffff)",
    border: '2px solid #3b82f6',
    borderRadius: '12px',
    padding: '20px',
    width: '350px',
    margin: '20px auto',
    boxShadow: '0 6px 12px rgba(0,0,0,0.15)',
    position: 'relative',
  };
  const cardHeader = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px',
    borderBottom: '2px solid #3b82f6',
    paddingBottom: '10px',
  };
  const cardTitle = {
    margin: '0',
    fontSize: '22px',
    fontWeight: 'bold',
    color: '#1e293b',
  };
  const cardPhoto = {
    width: '70px',
    height: '70px',
    borderRadius: '50%',
    backgroundColor: '#e0e7ff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '28px',
    color: '#3b82f6',
    border: '2px solid #3b82f6',
  };
  const cardDetails = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
    fontSize: '0.9rem',
    color: '#334155',
  };
  const cardDetailItem = {
    marginBottom: '10px',
  };
  const cardDetailLabel = {
    fontSize: '11px',
    color: '#64748b',
    marginBottom: '3px',
    fontWeight: '500',
  };
  const cardDetailValue = {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1e293b',
  };
  const blockchainID = {
    marginTop: '15px',
    padding: '10px',
    backgroundColor: '#eff6ff',
    border: '1px solid #3b82f6',
    borderRadius: '6px',
    wordBreak: 'break-all',
    fontSize: '0.85rem',
  };
  const qrCodeStyle = {
    width: '60px',
    height: '60px',
    backgroundColor: '#f0f0f0',
    border: '1px solid #3b82f6',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    color: '#64748b',
    marginTop: '10px',
  };
  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    marginBottom: '1rem',
  };
  const thStyle = {
    border: '1px solid #e0e7ff',
    padding: '0.75rem',
    backgroundColor: '#f9fafb',
    textAlign: 'left',
  };
  const tdStyle = {
    border: '1px solid #e0e7ff',
    padding: '0.75rem',
  };
  const viewButton = {
    padding: '0.5rem 1rem',
    borderRadius: '0.375rem',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  };

  // Effect to manage body overflow when a modal is open
  useEffect(() => {
    if (isCardModalOpen || selectedRecord) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [isCardModalOpen, selectedRecord]);

  if (loading) return <div style={{ textAlign: "center", padding: "2rem", color: "#64748b" }}>Loading...</div>;
  if (error) return <div style={{ ...cardStyle, backgroundColor: "#fee2e2", color: "#991b1b" }}>{error}</div>;
  if (!patient) return <div style={{ textAlign: "center", padding: "2rem", color: "#64748b" }}>No patient data available.</div>;

  return (
    <div style={containerStyle}>
      <div style={backgroundContentStyle}>
        <header style={headerStyle}>
          <Link to="/" style={logoStyle}>
            <Shield style={{ height: "2rem", width: "2rem", color: "black" }} />
            <span>MediChain</span>
          </Link>
          <div style={userSectionStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "black" }}>
              <div style={avatarStyle}>
                {patient.name.charAt(0).toUpperCase() +
                  (patient.name.split(" ")[1]?.charAt(0).toUpperCase() || "")}
              </div>
              <span style={{ fontSize: "0.875rem", fontWeight: "bold" }}>
                {patient.name}
              </span>
            </div>
            <button style={buttonStyle} onClick={handleLogout}>
              <LogOut
                style={{
                  height: "1rem",
                  width: "1rem",
                  marginRight: "0.5rem",
                  color: "black",
                }}
              />
              <span style={{ color: "black" }}>Logout</span>
            </button>
          </div>
        </header>

        <main style={mainContentStyle}>
          <div style={{ marginBottom: "2rem" }}>
            <h1 style={titleStyle}>Patient Dashboard</h1>
            <p style={subtitleStyle}>
              Welcome back, {patient.name}. Here's your health information overview.
            </p>
          </div>

          <div style={cardContainerStyle}>
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", gridColumn: "span 2 / span 2" }}>
              <div style={cardStyle}>
                <h2 style={cardHeaderStyle}>
                  <User style={{ height: "1.5rem", width: "1.5rem", color: "#16a34a" }} />
                  Personal Information
                </h2>
                <div style={infoGridStyle}>
                  <div>
                    <div style={labelStyle}>Full Name</div>
                    <div style={valueStyle}>{patient.name}</div>
                  </div>
                  <div>
                    <div style={labelStyle}>Date of Birth</div>
                    <div style={valueStyle}>{patient.dateOfBirth}</div>
                  </div>
                  <div>
                    <div style={labelStyle}>Blood Type</div>
                    <div style={valueStyle}>{patient.bloodType || "Not specified"}</div>
                  </div>
                  <div>
                    <div style={labelStyle}>Emergency Contact</div>
                    <div style={valueStyle}>{patient.emergencyContact || "Not specified"}</div>
                  </div>
                </div>
                <div style={separatorStyle}></div>
                <div style={contactInfoStyle}>
                  <div style={contactItemStyle}>
                    <Mail style={{ height: "1rem", width: "1rem" }} />
                    <span>{patient.email}</span>
                  </div>
                  <div style={contactItemStyle}>
                    <Phone style={{ height: "1rem", width: "1rem" }} />
                    <span>{patient.phone || "Not specified"}</span>
                  </div>
                  <div style={contactItemStyle}>
                    <MapPin style={{ height: "1rem", width: "1rem" }} />
                    <span>{patient.address || "Not specified"}</span>
                  </div>
                </div>
              </div>

              <div style={cardStyle}>
                <h2 style={cardHeaderStyle}>
                  <Activity style={{ height: "1.5rem", width: "1.5rem", color: "#3b82f6" }} />
                  Recent Medical History
                </h2>
                <div>
                  {(patient.medicalHistory || []).length > 0 ? (
                    (patient.medicalHistory || []).map((record, index) => (
                      <div key={index} style={historyItemStyle}>
                        <div style={historyHeaderStyle}>
                          <h3 style={{ fontSize: "1rem", fontWeight: "bold" }}>
                            {record.type}
                          </h3>
                          <span style={badgeStyle}>{record.status}</span>
                        </div>
                        <div style={historyDetailsStyle}>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                            <Calendar style={{ height: "1rem", width: "1rem" }} />
                            <span>{record.date}</span>
                          </div>
                          <span>{record.provider}</span>
                          <span>{record.doctor}</span>
                        </div>
                        <div style={{ marginTop: '1rem', textAlign: 'right' }}>
                          <button
                            onClick={() => handleViewRecord(patient)}
                            style={viewButton}
                            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
                            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#3b82f6'}
                          >
                            View All Details
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p style={{ textAlign: "center", color: "#64748b" }}>
                      No medical history available.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div style={{ ...cardStyle, backgroundColor: "#f3e8ff", border: "1px solid #e9d5ff" }}>
                <h2 style={cardHeaderStyle}>
                  <Shield style={{ height: "1.5rem", width: "1.5rem", color: "#6b21a8" }} />
                  Blockchain Patient ID
                </h2>
                <div style={{ backgroundColor: "#f5f3ff", borderRadius: "0.5rem", padding: "1rem" }}>
                  <p style={{ fontSize: "0.75rem", color: "#6b21a8", marginBottom: "0.25rem" }}>
                    Your Unique Blockchain ID
                  </p>
                  <p style={{ fontFamily: "monospace", fontSize: "0.875rem", color: "#6b21a8", wordBreak: "break-all" }}>
                    {patient.blockchainId}
                  </p>
                </div>
                <button
                  style={{ ...buttonStyle, width: "100%", marginTop: "1rem", backgroundColor: "#9333ea", color: "white", borderColor: "#c084fc", padding: "0.75rem 1rem" }}
                  onClick={handleCopyBlockchainId}
                >
                  <Copy style={{ height: "1rem", width: "1rem", marginRight: "0.5rem" }} />
                  Copy ID
                </button>
              </div>

              <div style={{ ...cardStyle, borderColor: "#fed7aa" }}>
                <h2 style={cardHeaderStyle}>
                  <CreditCard style={{ height: "1.5rem", width: "1.5rem", color: "#f97316" }} />
                  Insurance Details
                </h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  <div>
                    <div style={labelStyle}>Provider</div>
                    <div style={valueStyle}>{patient.insuranceInfo?.provider || "Not specified"}</div>
                  </div>
                  <div>
                    <div style={labelStyle}>Policy Number</div>
                    <div style={valueStyle}>{patient.insuranceInfo?.policyNumber || "Not specified"}</div>
                  </div>
                  <div>
                    <div style={labelStyle}>Status</div>
                    <div style={valueStyle}>{patient.insuranceInfo?.status || "Not specified"}</div>
                  </div>
                  <div>
                    <div style={labelStyle}>Coverage Period</div>
                    <div style={{ fontSize: "0.875rem", color: "#1e293b" }}>
                      {patient.insuranceInfo?.effectiveDate || "Not specified"} to {patient.insuranceInfo?.expirationDate || "Not specified"}
                    </div>
                  </div>
                </div>
              </div>

              <div style={cardStyle} id="quick-actions">
                <h2 style={{ ...cardHeaderStyle, fontSize: "1.125rem" }}>
                  Quick Actions
                </h2>
                <div style={quickActionStyle}>
                  <button
                    style={{ ...buttonStyle, justifyContent: "flex-start", backgroundColor: "#f3f4f6", color: "#374151", padding: "0.75rem" }}
                    onMouseOver={(e) => (e.target.style.backgroundColor = "#e5e7eb")}
                    onMouseOut={(e) => (e.target.style.backgroundColor = "#f3f4f6")}
                    onClick={handleDownloadFullReport}
                  >
                    <FileText style={{ height: "1rem", width: "1rem", marginRight: "0.5rem" }} />
                    Download Full Report
                  </button>
                  <button
                    style={{ ...buttonStyle, justifyContent: "flex-start", backgroundColor: "#f3f4f6", color: "#374151", padding: "0.75rem" }}
                    onMouseOver={(e) => (e.target.style.backgroundColor = "#e5e7eb")}
                    onMouseOut={(e) => (e.target.style.backgroundColor = "#f3f4f6")}
                    onClick={handleUpdatePersonalInfo}
                  >
                    <User style={{ height: "1rem", width: "1rem", marginRight: "0.5rem" }} />
                    Update Personal Info
                  </button>
                  <button
                    style={{ ...buttonStyle, justifyContent: "flex-start", backgroundColor: "#f3f4f6", color: "#374151", padding: "0.75rem" }}
                    onMouseOver={(e) => (e.target.style.backgroundColor = "#e5e7eb")}
                    onMouseOut={(e) => (e.target.style.backgroundColor = "#f3f4f6")}
                    onClick={handleGenerateCard}
                  >
                    <CreditCard style={{ height: "1rem", width: "1rem", marginRight: "0.5rem" }} />
                    Generate Card
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      <ReportTemplate patient={patient} ref={reportRef} />

      {isCardModalOpen && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <button onClick={handleCloseModal} style={modalCloseButtonStyle}>
              <X size={24} />
            </button>
            <h2 style={titleStyle}>Generated Card</h2>
            <div ref={cardRef} style={cardComponentStyle}>
              <div style={cardHeader}>
                <h3 style={cardTitle}>MediChain Patient Card</h3>
                <div style={cardPhoto}>
                  {patient.name.charAt(0).toUpperCase() +
                    (patient.name.split(" ")[1]?.charAt(0).toUpperCase() || "")}
                </div>
              </div>
              <div style={cardDetails}>
                <div style={cardDetailItem}>
                  <div style={cardDetailLabel}>Name</div>
                  <div style={cardDetailValue}>{patient.name}</div>
                </div>
                <div style={cardDetailItem}>
                  <div style={cardDetailLabel}>Date of Birth</div>
                  <div style={cardDetailValue}>{patient.dateOfBirth}</div>
                </div>
                <div style={cardDetailItem}>
                  <div style={cardDetailLabel}>Blood Type</div>
                  <div style={cardDetailValue}>{patient.bloodType || "N/A"}</div>
                </div>
                <div style={cardDetailItem}>
                  <div style={cardDetailLabel}>Phone</div>
                  <div style={cardDetailValue}>{patient.phone || "N/A"}</div>
                </div>
                <div style={cardDetailItem}>
                  <div style={cardDetailLabel}>Insurance Provider</div>
                  <div style={cardDetailValue}>{patient.insuranceInfo?.provider || "N/A"}</div>
                </div>
                <div style={cardDetailItem}>
                  <div style={cardDetailLabel}>Policy Number</div>
                  <div style={cardDetailValue}>{patient.insuranceInfo?.policyNumber || "N/A"}</div>
                </div>
                <div style={cardDetailItem}>
                  <div style={cardDetailLabel}>Allergies</div>
                  <div style={cardDetailValue}>
                    {(patient.allergies?.length > 0) ? patient.allergies.join(', ') : patient.allergies || "None"}
                  </div>
                </div>
              </div>
              <div style={blockchainID}>
                <div style={cardDetailLabel}>Blockchain ID</div>
                <div style={cardDetailValue}>{patient.blockchainId}</div>
              </div>
              <div style={qrCodeStyle}>[QR Code Placeholder]</div>
            </div>
            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
              <button
                style={{ ...buttonStyle, backgroundColor: '#3b82f6', color: 'white', padding: '0.75rem 1.5rem' }}
                onClick={handleDownloadCard}
              >
                Download Your Card
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedRecord && (
        <div style={{ ...modalOverlayStyle, position: 'fixed' }}>
          <div style={{ ...modalContentStyle, width: '90vw' }}>
            <button onClick={handleCloseRecordView} style={modalCloseButtonStyle}>
              <X size={24} />
            </button>
            <div style={{ textAlign: 'left' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>Medical Record Details</h2>
              
              <h3 style={{ fontSize: "1rem", fontWeight: "600", color: "#1e293b", marginBottom: "0.5rem" }}>Diagnosis</h3>
              <p style={{ marginBottom: '1rem' }}>{selectedRecord.diagnosis || 'N/A'}</p>

              <h3 style={{ fontSize: "1rem", fontWeight: "600", color: "#1e293b", marginBottom: "0.5rem" }}>Medical History</h3>
              {(selectedRecord.medicalHistory?.length > 0) ? (
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th style={thStyle}>Date</th>
                      <th style={thStyle}>Type</th>
                      <th style={thStyle}>Provider</th>
                      <th style={thStyle}>Doctor</th>
                      <th style={thStyle}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedRecord.medicalHistory.map((record, index) => (
                      <tr key={index}>
                        <td style={tdStyle}>{record.date || 'N/A'}</td>
                        <td style={tdStyle}>{record.type || 'N/A'}</td>
                        <td style={tdStyle}>{record.provider || 'N/A'}</td>
                        <td style={tdStyle}>{record.doctor || 'N/A'}</td>
                        <td style={tdStyle}>{record.status || 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>No medical history records available.</p>
              )}
              
              <h3 style={{ fontSize: "1rem", fontWeight: "600", color: "#1e293b", marginBottom: "0.5rem" }}>Prescriptions</h3>
              {(selectedRecord.prescriptions?.length > 0) ? (
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th style={thStyle}>Medicine</th>
                      <th style={thStyle}>Dosage</th>
                      <th style={thStyle}>Doctor</th>
                      <th style={thStyle}>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedRecord.prescriptions.map((p, idx) => (
                      <tr key={idx}>
                        <td style={tdStyle}>{p.medicine}</td>
                        <td style={tdStyle}>{p.dosage}</td>
                        <td style={tdStyle}>{p.doctor}</td>
                        <td style={tdStyle}>{p.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>No prescriptions available.</p>
              )}

              <h3 style={{ fontSize: "1rem", fontWeight: "600", color: "#1e293b", marginBottom: "0.5rem" }}>Lab Reports</h3>
              {(selectedRecord.labReports?.length > 0) ? (
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th style={thStyle}>Name</th>
                      <th style={thStyle}>Link</th>
                      <th style={thStyle}>Hash</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedRecord.labReports.map((l, idx) => (
                      <tr key={idx}>
                        <td style={tdStyle}>{l.name}</td>
                        <td style={tdStyle}>
                          <a href={l.link} target="_blank" rel="noopener noreferrer">View Report</a>
                        </td>
                        <td style={tdStyle}>{l.hash}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>No lab reports available.</p>
              )}
              
              <h3 style={{ fontSize: "1rem", fontWeight: "600", color: "#1e293b", marginBottom: "0.5rem" }}>Immunizations</h3>
              {(selectedRecord.immunizations?.length > 0) ? (
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th style={thStyle}>Vaccine</th>
                      <th style={thStyle}>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedRecord.immunizations.map((i, idx) => (
                      <tr key={idx}>
                        <td style={tdStyle}>{i.vaccine}</td>
                        <td style={tdStyle}>{i.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>No immunizations available.</p>
              )}

              <h3 style={{ fontSize: "1rem", fontWeight: "600", color: "#1e293b", marginBottom: "0.5rem" }}>Treatment Plan</h3>
              <p style={{ marginBottom: '1rem' }}>{selectedRecord.treatmentPlan || 'N/A'}</p>
            </div>
            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
              <button
                onClick={handleCloseRecordView}
                style={{
                  padding: '0.75rem 1.5rem',
                  borderRadius: '0.375rem',
                  backgroundColor: '#ef4444',
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#dc2626'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#ef4444'}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {message.text && (
        <div style={modalOverlayStyle}>
          <div style={{ ...modalContentStyle, maxWidth: "300px", textAlign: "center", padding: "1rem" }}>
            <p style={{ color: message.type === "success" ? "#16a34a" : "#991b1b", fontWeight: "bold" }}>{message.text}</p>
          </div>
        </div>
      )}
    </div>
  );
}