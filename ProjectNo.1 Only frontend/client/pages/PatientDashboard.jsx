import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Shield, User, FileText, CreditCard, Activity, Calendar, MapPin, Phone, Mail, LogOut } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useState, useEffect } from "react";

export default function PatientDashboard() {
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [otpStatus, setOtpStatus] = useState(null); // New state for OTP status
  const navigate = useNavigate();

  // Fetch patient data from the backend
  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        const token = localStorage.getItem("patientToken");
        if (!token) {
          setError("No authentication token found. Please log in.");
          setLoading(false);
          navigate("/patient/auth");
          return;
        }

        const response = await fetch("http://localhost:5000/api/auth/patient/profile", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
        });

        console.log("Profile fetch status:", response.status);
        console.log("Profile fetch headers:", Object.fromEntries(response.headers));
        const text = await response.text();
        console.log("Profile raw response:", text.slice(0, 100));

        if (!response.ok) {
          throw new Error("Failed to fetch patient data");
        }

        const data = JSON.parse(text);
        if (data.success) {
          setPatient(data.patient);
          setError(null);
        } else {
          throw new Error(data.message || "Failed to fetch patient data");
        }
      } catch (err) {
        console.error("Fetch profile error:", err);
        setError(err.message || "An error occurred while fetching data");
        navigate("/patient/auth");
      } finally {
        setLoading(false);
      }
    };

    fetchPatientData();
  }, [navigate]);

  // Send OTP request
  const handleSendOtp = async () => {
    try {
      const token = localStorage.getItem("patientToken");
      if (!token) {
        setOtpStatus("Authentication required. Please log in.");
        return;
      }

      if (!patient || !patient.blockchainId || !patient.phone) {
        setOtpStatus("Patient data incomplete. Contact support.");
        return;
      }

      const response = await fetch("http://localhost:5000/api/auth/patient/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          blockchainId: patient.blockchainId,
          phone: patient.phone,
        }),
      });

      const text = await response.text();
      console.log("OTP send response:", text.slice(0, 100));

      if (!response.ok) {
        const data = JSON.parse(text);
        setOtpStatus(data.message || "Failed to send OTP");
        return;
      }

      const data = JSON.parse(text);
      setOtpStatus(data.message || "OTP sent successfully");
    } catch (err) {
      console.error("Send OTP error:", err);
      setOtpStatus("An error occurred while sending OTP");
    }
  };

  // Handle Copy Blockchain ID
  const handleCopyBlockchainId = () => {
    if (patient && patient.blockchainId) {
      navigator.clipboard.writeText(patient.blockchainId).then(() => {
        alert("Blockchain ID copied to clipboard!");
      }).catch(err => {
        console.error("Failed to copy: ", err);
        alert("Failed to copy Blockchain ID.");
      });
    }
  };

  // Handle Logout
  const handleLogout = () => {
    localStorage.removeItem("patientToken");
    localStorage.removeItem("blockchainId");
    navigate("/patient/login"); // Redirect to login
  };

  // Generate and download PDF for Medical Records
  const handleDownloadMedicalRecords = async () => {
    if (!patient || !patient.medicalHistory || patient.medicalHistory.length === 0) {
      alert("No medical history available to download.");
      return;
    }

    try {
      const token = localStorage.getItem("patientToken");
      const response = await fetch("http://localhost:5000/api/auth/patient/download-medical-records", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      console.log("Download fetch status:", response.status);
      console.log("Download fetch headers:", Object.fromEntries(response.headers));
      const text = await response.text();
      console.log("Download raw response:", text.slice(0, 100));

      if (!response.ok) {
        const data = JSON.parse(text);
        throw new Error(data.message || "Failed to download medical records");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Medical_Records_${patient.name.replace(/ /g, '_')}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download error:", err);
      alert("Failed to download medical records: " + err.message);
    }
  };

  // Inline styles (unchanged from original)
  const containerStyle = {
    minHeight: "100vh",
    background: "linear-gradient(to bottom right, #e0f7fa, #ffffff, #e6f3ff)",
  };

  const headerStyle = {
    backgroundColor: "#ffffff",
    borderBottom: "1px solid #e0e7ff",
    position: "sticky",
    top: 0,
    zIndex: 50,
  };

  const headerContentStyle = {
    margin: "0 auto",
    padding: "1rem 1.5rem",
    maxWidth: "1200px",
  };

  const logoStyle = {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    textDecoration: "none",
  };

  const logoTextStyle = {
    fontSize: "1.5rem",
    fontWeight: "bold",
    color: "#1e293b",
  };

  const userSectionStyle = {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
  };

  const userInfoStyle = {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  };

  const avatarStyle = {
    height: "2rem",
    width: "2rem",
  };

  const mainContentStyle = {
    margin: "0 auto",
    padding: "2rem 1.5rem",
    maxWidth: "1200px",
  };

  const titleStyle = {
    fontSize: "1.875rem",
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: "0.5rem",
  };

  const subtitleStyle = {
    fontSize: "1rem",
    color: "#64748b",
  };

  const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(0, 1fr))",
    gap: "2rem",
  };

  const cardStyle = {
    border: "1px solid",
    borderColor: "#e0e7ff",
    borderRadius: "0.5rem",
    overflow: "hidden",
  };

  const cardHeaderStyle = {
    padding: "1.5rem",
  };

  const cardTitleStyle = {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    fontSize: "1.25rem",
    fontWeight: "bold",
    color: "#1e293b",
  };

  const cardContentStyle = {
    padding: "1.5rem",
  };

  const infoGridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(0, 1fr))",
    gap: "1rem",
  };

  const labelStyle = {
    fontSize: "0.875rem",
    fontWeight: "medium",
    color: "#64748b",
  };

  const valueStyle = {
    fontSize: "1rem",
    fontWeight: "medium",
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
    backgroundColor: "#ffffff",
    transition: "background-color 0.2s",
    "&:hover": {
      backgroundColor: "#f9fafb",
    },
  };

  const historyHeaderStyle = {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "0.5rem",
  };

  const historyDetailsStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: "0.5rem",
    fontSize: "0.875rem",
    color: "#64748b",
  };

  const badgeStyle = {
    backgroundColor: "#d1fae5",
    color: "#065f46",
    padding: "0.25rem 0.5rem",
    borderRadius: "0.375rem",
  };

  const sidebarCardStyle = {
    border: "1px solid",
    borderColor: "#e0e7ff",
    borderRadius: "0.5rem",
    overflow: "hidden",
  };

  const blockchainStyle = {
    backgroundColor: "#f3e8ff",
    borderRadius: "0.5rem",
    padding: "1rem",
  };

  const blockchainTextStyle = {
    fontSize: "0.75rem",
    color: "#6b21a8",
    marginBottom: "0.25rem",
  };

  const blockchainIdStyle = {
    fontFamily: "monospace",
    fontSize: "0.875rem",
    color: "#6b21a8",
    wordBreak: "break-all",
  };

  const quickActionStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  };

  if (loading) return <div style={{ textAlign: "center", padding: "2rem", color: "#64748b" }}>Loading...</div>;
  if (error) return <div style={{ textAlign: "center", padding: "2rem", color: "#ef4444" }}>{error}</div>;
  if (!patient) return <div style={{ textAlign: "center", padding: "2rem", color: "#64748b" }}>No patient data available.</div>;

  return (
    <div style={containerStyle}>
      {/* Header */}
      <header style={headerStyle}>
        <div style={headerContentStyle}>
          <div style={userSectionStyle}>
            <Link to="/" style={logoStyle}>
              <Shield style={{ height: "2rem", width: "2rem", color: "#16a34a" }} />
              <span style={logoTextStyle}>MediChain</span>
            </Link>
            <div style={userSectionStyle}>
              <div style={userInfoStyle}>
                <Avatar style={avatarStyle}>
                  <AvatarImage src="/placeholder.svg" />
                  <AvatarFallback>{patient.name.charAt(0) + (patient.name.split(" ")[1]?.charAt(0) || "")}</AvatarFallback>
                </Avatar>
                <span style={{ fontSize: "0.875rem", fontWeight: "medium", color: "#374151" }}>{patient.name}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                style={{
                  color: "#374151",
                  borderColor: "#d1d5db",
                  "&:hover": { backgroundColor: "#f3f4f6" },
                }}
              >
                <LogOut style={{ height: "1rem", width: "1rem", marginRight: "0.5rem", color: "#374151" }} />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div style={mainContentStyle}>
        <div style={{ marginBottom: "2rem" }}>
          <h1 style={titleStyle}>Patient Dashboard</h1>
          <p style={subtitleStyle}>Welcome back, {patient.name}. Here's your health information overview.</p>
        </div>

        <div style={gridStyle}>
          {/* Personal Information */}
          <div style={{ gridColumn: "span 2 / span 2", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <Card style={cardStyle}>
              <CardHeader style={cardHeaderStyle}>
                <CardTitle style={cardTitleStyle}>
                  <User style={{ height: "1.25rem", width: "1.25rem", color: "#16a34a" }} />
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent style={cardContentStyle}>
                <div style={infoGridStyle}>
                  <div>
                    <label style={labelStyle}>Full Name</label>
                    <p style={valueStyle}>{patient.name}</p>
                  </div>
                  <div>
                    <label style={labelStyle}>Date of Birth</label>
                    <p style={valueStyle}>{patient.dateOfBirth}</p>
                  </div>
                  <div>
                    <label style={labelStyle}>Blood Type</label>
                    <p style={valueStyle}>{patient.bloodType || "Not specified"}</p>
                  </div>
                  <div>
                    <label style={labelStyle}>Emergency Contact</label>
                    <p style={valueStyle}>{patient.emergencyContact || "Not specified"}</p>
                  </div>
                </div>
                <Separator style={{ margin: "1rem 0" }} />
                <div style={contactInfoStyle}>
                  <div style={contactItemStyle}>
                    <Mail style={{ height: "1rem", width: "1rem", color: "#9ca3af" }} />
                    {patient.email}
                  </div>
                  <div style={contactItemStyle}>
                    <Phone style={{ height: "1rem", width: "1rem", color: "#9ca3af" }} />
                    {patient.phone || "Not specified"}
                  </div>
                  <div style={contactItemStyle}>
                    <MapPin style={{ height: "1rem", width: "1rem", color: "#9ca3af" }} />
                    {patient.address || "Not specified"}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Medical History */}
            <Card style={{ ...cardStyle, borderColor: "#dbeafe" }}>
              <CardHeader style={cardHeaderStyle}>
                <CardTitle style={cardTitleStyle}>
                  <Activity style={{ height: "1.25rem", width: "1.25rem", color: "#3b82f6" }} />
                  Recent Medical History
                </CardTitle>
              </CardHeader>
              <CardContent style={cardContentStyle}>
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  {(patient.medicalHistory || []).map((record, index) => (
                    <div key={index} style={historyItemStyle}>
                      <div style={historyHeaderStyle}>
                        <h3 style={{ fontSize: "1rem", fontWeight: "medium", color: "#1e293b" }}>{record.type}</h3>
                        <Badge style={badgeStyle}>{record.status}</Badge>
                      </div>
                      <div style={historyDetailsStyle}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                          <Calendar style={{ height: "1rem", width: "1rem" }} />
                          {record.date}
                        </div>
                        <span>{record.provider}</span>
                        <span>{record.doctor}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            {/* Blockchain ID */}
            <Card style={{ ...cardStyle, borderColor: "#e9d5ff" }}>
              <CardHeader style={cardHeaderStyle}>
                <CardTitle style={cardTitleStyle}>
                  <Shield style={{ height: "1.25rem", width: "1.25rem", color: "#6b21a8" }} />
                  Blockchain Patient ID
                </CardTitle>
              </CardHeader>
              <CardContent style={cardContentStyle}>
                <div style={blockchainStyle}>
                  <p style={blockchainTextStyle}>Your Unique Blockchain ID</p>
                  <p style={blockchainIdStyle}>{patient.blockchainId}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopyBlockchainId}
                    style={{
                      width: "100%",
                      marginTop: "0.75rem",
                      borderColor: "#ddd6fe",
                      color: "#6b21a8",
                      "&:hover": { backgroundColor: "#f5f3ff" },
                    }}
                  >
                    Copy ID
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Insurance Details */}
            <Card style={{ ...cardStyle, borderColor: "#fed7aa" }}>
              <CardHeader style={cardHeaderStyle}>
                <CardTitle style={cardTitleStyle}>
                  <CreditCard style={{ height: "1.25rem", width: "1.25rem", color: "#f97316" }} />
                  Insurance Details
                </CardTitle>
              </CardHeader>
              <CardContent style={cardContentStyle}>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  <div>
                    <label style={labelStyle}>Provider</label>
                    <p style={valueStyle}>{patient.insuranceInfo?.provider || "Not specified"}</p>
                  </div>
                  <div>
                    <label style={labelStyle}>Policy Number</label>
                    <p style={valueStyle}>{patient.insuranceInfo?.policyNumber || "Not specified"}</p>
                  </div>
                  <div>
                    <label style={labelStyle}>Status</label>
                    <p style={valueStyle}>{patient.insuranceInfo?.status || "Not specified"}</p>
                  </div>
                  <div>
                    <label style={labelStyle}>Coverage Period</label>
                    <p style={{ fontSize: "0.875rem", color: "#1e293b" }}>
                      {patient.insuranceInfo?.effectiveDate || "Not specified"} to {patient.insuranceInfo?.expirationDate || "Not specified"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card style={{ ...cardStyle, borderColor: "#e5e7eb" }}>
              <CardHeader style={cardHeaderStyle}>
                <CardTitle style={{ fontSize: "1.125rem" }}>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent style={cardContentStyle}>
                <div style={quickActionStyle}>
                  <Button
                    variant="outline"
                    onClick={handleDownloadMedicalRecords}
                    style={{
                      width: "100",
                      justifyContent: "flex-start",
                      borderColor: "#d1d5db",
                      color: "#374151",
                      "&:hover": { backgroundColor: "#f3f4f6" },
                    }}
                  >
                    <FileText style={{ height: "1rem", width: "1rem", marginRight: "0.5rem" }} />
                    Download Medical Records
                  </Button>
                  <Button
                    variant="outline"
                    style={{
                      width: "100",
                      justifyContent: "flex-start",
                      borderColor: "#d1d5db",
                      color: "#374151",
                      "&:hover": { backgroundColor: "#f3f4f6" },
                    }}
                  >
                    <User style={{ height: "1rem", width: "1rem", marginRight: "0.5rem" }} />
                    Update Personal Info
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleSendOtp}
                    style={{
                      width: "100",
                      justifyContent: "flex-start",
                      borderColor: "#d1d5db",
                      color: "#374151",
                      "&:hover": { backgroundColor: "#f3f4f6" },
                    }}
                  >
                    <Shield style={{ height: "1rem", width: "1rem", marginRight: "0.5rem" }} />
                    Request OTP for Record Access
                  </Button>
                  {otpStatus && (
                    <p style={{ color: response.ok ? "#10b981" : "#ef4444", fontSize: "0.875rem", marginTop: "0.5rem" }}>
                      {otpStatus}
                    </p>
                  )}
                  <Button
                    variant="outline"
                    style={{
                      width: "100",
                      justifyContent: "flex-start",
                      borderColor: "#d1d5db",
                      color: "#374151",
                      "&:hover": { backgroundColor: "#f3f4f6" },
                    }}
                  >
                    <Shield style={{ height: "1rem", width: "1rem", marginRight: "0.5rem" }} />
                    Privacy Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}