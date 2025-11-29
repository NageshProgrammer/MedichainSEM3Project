import React, { useEffect, useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

export default function AdminMain() {
  const [hospitals, setHospitals] = useState([]);
  const [insurances, setInsurances] = useState([]);
  const [patients, setPatients] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchSummary();
    fetchProfile();
  }, []);

  async function fetchSummary() {
    try {
      setLoading(true);
      setError("");
      const [hres, ires, pres, cres] = await Promise.all([
        API.get("/hospital", { headers: authHeader() }),
        API.get("/insurance", { headers: authHeader() }),
        API.get("/patient", { headers: authHeader() }),
        API.get("/admin/contacts", { headers: authHeader() }),
      ]);
      setHospitals(hres.data || []);
      setInsurances(ires.data || []);
      setPatients(pres.data || []);
      setContacts(cres.data || []);
    } catch (e) {
      console.error("Error loading dashboard:", e);
      setError("Failed to load admin summary");
    } finally {
      setLoading(false);
    }
  }

  async function fetchProfile() {
    try {
      const res = await API.get("/api/auth/me", { headers: authHeader() });
      setUser(res.data);
    } catch (e) {
      console.log("No profile");
    }
  }

  function authHeader() {
    return { Authorization: `Bearer ${localStorage.getItem("token")}` };
  }

  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  async function handleDelete(type, id) {
    if (!window.confirm("Are you sure?")) return;
    try {
      await API.delete(`/api/${type}/${id}`, { headers: authHeader() });
      fetchSummary();
    } catch (e) {
      console.error(`Failed to delete ${type}`, e);
      alert(`Failed to delete ${type}`);
    }
  }

  // Inline CSS styles
  const containerStyle = {
    minHeight: "100vh",
    background: "linear-gradient(to bottom right, #f7fafc, #e6f3ff)",
    fontFamily: "'Inter', Arial, sans-serif",
    padding: "0",
  };

  const headerStyle = {
    backgroundColor: "#ffffff",
    borderBottom: "1px solid #e2e8f0",
    boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
    position: "sticky",
    top: 0,
    zIndex: 10,
  };

  const headerContentStyle = {
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "16px 24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  };

  const titleStyle = {
    fontSize: "24px",
    fontWeight: "700",
    color: "#1f2937",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  };

  const userInfoStyle = {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    backgroundColor: "#f1f5f9",
    padding: "8px 16px",
    borderRadius: "9999px",
  };

  const avatarStyle = {
    width: "32px",
    height: "32px",
    backgroundColor: "#3b82f6",
    color: "#ffffff",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "14px",
    fontWeight: "600",
  };

  const logoutButtonStyle = {
    backgroundColor: "#ef4444",
    color: "#ffffff",
    padding: "8px 16px",
    borderRadius: "6px",
    border: "none",
    fontSize: "14px",
    fontWeight: "500",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    transition: "background-color 0.2s, transform 0.2s",
  };

  const errorStyle = {
    backgroundColor: "#fee2e2",
    borderLeft: "4px solid #ef4444",
    padding: "16px",
    margin: "16px",
    borderRadius: "0 6px 6px 0",
    color: "#b91c1c",
    fontSize: "14px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  };

  const loadingStyle = {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "24px",
    fontSize: "16px",
    color: "#4b5563",
    gap: "12px",
  };

  const mainStyle = {
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "24px",
  };

  const statsGridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "16px",
    marginBottom: "32px",
  };

  const statCardStyle = {
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    padding: "20px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
    transition: "box-shadow 0.2s",
  };

  const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
    gap: "24px",
  };

  const cardStyle = {
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    overflow: "hidden",
    boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
  };

  const cardHeaderStyle = {
    background: "linear-gradient(to right, #eff6ff, #dbeafe)",
    padding: "16px 24px",
    borderBottom: "1px solid #e2e8f0",
  };

  const cardTitleStyle = {
    fontSize: "18px",
    fontWeight: "600",
    color: "#1f2937",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  };

  const listStyle = {
    listStyle: "none",
    margin: 0,
    padding: "16px 24px",
  };

  const listItemStyle = {
    padding: "12px",
    borderBottom: "1px solid #f3f4f6",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f9fafb",
    borderRadius: "6px",
    marginBottom: "8px",
    transition: "background-color 0.2s",
  };

  const deleteButtonStyle = {
    backgroundColor: "#dc2626",
    color: "#ffffff",
    padding: "6px 12px",
    borderRadius: "6px",
    border: "none",
    fontSize: "13px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    transition: "background-color 0.2s",
  };

  const emptyStateStyle = {
    textAlign: "center",
    padding: "32px",
    color: "#6b7280",
    fontSize: "14px",
  };

  const footerStyle = {
    borderTop: "1px solid #e2e8f0",
    padding: "24px",
    textAlign: "center",
    color: "#6b7280",
    fontSize: "12px",
    marginTop: "48px",
  };

  return (
    <div style={containerStyle}>
      {/* Header */}
      <header style={headerStyle}>
        <div style={headerContentStyle}>
          <h1 style={titleStyle}>
            <i className="fas fa-shield-alt" style={{ color: "#3b82f6" }}></i>
            Admin Dashboard
          </h1>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            {user && (
              <div style={userInfoStyle}>
                <div style={avatarStyle}>
                  {user.email?.charAt(0).toUpperCase()}
                </div>
                <div style={{ textAlign: "left" }}>
                  <p style={{ fontSize: "14px", fontWeight: "500", color: "#1f2937" }}>{user.email}</p>
                  <p style={{ fontSize: "12px", color: "#6b7280", textTransform: "capitalize" }}>{user.role}</p>
                </div>
              </div>
            )}
            <button
              style={logoutButtonStyle}
              onClick={handleLogout}
              onMouseOver={(e) => (e.target.style.backgroundColor = "#b91c1c")}
              onMouseOut={(e) => (e.target.style.backgroundColor = "#ef4444")}
              onMouseDown={(e) => (e.target.style.transform = "translateY(1px)")}
              onMouseUp={(e) => (e.target.style.transform = "translateY(0)")}
              aria-label="Logout"
            >
              <i className="fas fa-sign-out-alt"></i>
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Error & Loading States */}
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "16px 24px" }}>
        {error && (
          <div style={errorStyle}>
            <i className="fas fa-exclamation-triangle" style={{ color: "#ef4444" }}></i>
            <div>
              <p style={{ fontWeight: "500" }}>{error}</p>
              <p style={{ fontSize: "12px", color: "#dc2626" }}>Please refresh the page or try again later.</p>
            </div>
          </div>
        )}
        {loading && (
          <div style={loadingStyle}>
            <div
              style={{
                width: "24px",
                height: "24px",
                border: "2px solid #3b82f6",
                borderTop: "2px solid transparent",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
              }}
            ></div>
            <span>Loading dashboard data...</span>
          </div>
        )}
      </div>

      {!loading && (
        <main style={mainStyle}>
          {/* Stats Overview */}
          <div style={statsGridStyle}>
            <div style={{ ...statCardStyle, ":hover": { boxShadow: "0 4px 8px rgba(0,0,0,0.1)" } }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <p style={{ fontSize: "14px", color: "#6b7280", marginBottom: "4px" }}>Total Hospitals</p>
                  <p style={{ fontSize: "28px", fontWeight: "700", color: "#1f2937" }}>{hospitals.length}</p>
                </div>
                <div style={{ padding: "12px", backgroundColor: "#dbeafe", borderRadius: "50%" }}>
                  <i className="fas fa-hospital" style={{ color: "#3b82f6", fontSize: "20px" }}></i>
                </div>
              </div>
              <div style={{ marginTop: "12px" }}>
                <a href="#" style={{ fontSize: "14px", color: "#3b82f6", fontWeight: "500", textDecoration: "none" }}>
                  View all <i className="fas fa-arrow-right" style={{ marginLeft: "4px" }}></i>
                </a>
              </div>
            </div>
            <div style={{ ...statCardStyle, ":hover": { boxShadow: "0 4px 8px rgba(0,0,0,0.1)" } }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <p style={{ fontSize: "14px", color: "#6b7280", marginBottom: "4px" }}>Insurance Companies</p>
                  <p style={{ fontSize: "28px", fontWeight: "700", color: "#1f2937" }}>{insurances.length}</p>
                </div>
                <div style={{ padding: "12px", backgroundColor: "#d1fae5", borderRadius: "50%" }}>
                  <i className="fas fa-shield-alt" style={{ color: "#10b981", fontSize: "20px" }}></i>
                </div>
              </div>
              <div style={{ marginTop: "12px" }}>
                <a href="#" style={{ fontSize: "14px", color: "#10b981", fontWeight: "500", textDecoration: "none" }}>
                  View all <i className="fas fa-arrow-right" style={{ marginLeft: "4px" }}></i>
                </a>
              </div>
            </div>
            <div style={{ ...statCardStyle, ":hover": { boxShadow: "0 4px 8px rgba(0,0,0,0.1)" } }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <p style={{ fontSize: "14px", color: "#6b7280", marginBottom: "4px" }}>Patients</p>
                  <p style={{ fontSize: "28px", fontWeight: "700", color: "#1f2937" }}>{patients.length}</p>
                </div>
                <div style={{ padding: "12px", backgroundColor: "#ede9fe", borderRadius: "50%" }}>
                  <i className="fas fa-users" style={{ color: "#8b5cf6", fontSize: "20px" }}></i>
                </div>
              </div>
              <div style={{ marginTop: "12px" }}>
                <a href="#" style={{ fontSize: "14px", color: "#8b5cf6", fontWeight: "500", textDecoration: "none" }}>
                  View all <i className="fas fa-arrow-right" style={{ marginLeft: "4px" }}></i>
                </a>
              </div>
            </div>
            <div style={{ ...statCardStyle, ":hover": { boxShadow: "0 4px 8px rgba(0,0,0,0.1)" } }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <p style={{ fontSize: "14px", color: "#6b7280", marginBottom: "4px" }}>Contact Messages</p>
                  <p style={{ fontSize: "28px", fontWeight: "700", color: "#1f2937" }}>{contacts.length}</p>
                </div>
                <div style={{ padding: "12px", backgroundColor: "#ffedd5", borderRadius: "50%" }}>
                  <i className="fas fa-envelope" style={{ color: "#f97316", fontSize: "20px" }}></i>
                </div>
              </div>
              <div style={{ marginTop: "12px" }}>
                <a href="#" style={{ fontSize: "14px", color: "#f97316", fontWeight: "500", textDecoration: "none" }}>
                  View all <i className="fas fa-arrow-right" style={{ marginLeft: "4px" }}></i>
                </a>
              </div>
            </div>
          </div>

          {/* Dashboard Content */}
          <div style={gridStyle}>
            {/* Hospitals */}
            <div style={cardStyle}>
              <div style={cardHeaderStyle}>
                <h2 style={cardTitleStyle}>
                  <i className="fas fa-hospital" style={{ color: "#3b82f6" }}></i>
                  Hospitals ({hospitals.length})
                </h2>
              </div>
              <ul style={listStyle}>
                {hospitals.length === 0 ? (
                  <li style={emptyStateStyle}>
                    <i className="fas fa-inbox" style={{ fontSize: "24px", display: "block", marginBottom: "8px" }}></i>
                    No hospitals found
                  </li>
                ) : (
                  hospitals.map((hospital) => (
                    <li
                      key={hospital._id}
                      style={listItemStyle}
                      onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#e5e7eb")}
                      onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#f9fafb")}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "40px", height: "40px", backgroundColor: "#dbeafe", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <i className="fas fa-building" style={{ color: "#3b82f6", fontSize: "16px" }}></i>
                        </div>
                        <div>
                          <p style={{ fontSize: "14px", fontWeight: "600", color: "#1f2937" }}>{hospital.hospitalName}</p>
                          <p style={{ fontSize: "12px", color: "#6b7280" }}>{hospital.contactEmail}</p>
                        </div>
                      </div>
                      <button
                        style={deleteButtonStyle}
                        onClick={() => handleDelete("hospital", hospital._id)}
                        onMouseOver={(e) => (e.target.style.backgroundColor = "#b91c1c")}
                        onMouseOut={(e) => (e.target.style.backgroundColor = "#dc2626")}
                        title="Delete hospital"
                      >
                        <i className="fas fa-trash"></i>
                        Delete
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </div>

            {/* Insurances */}
            <div style={cardStyle}>
              <div style={{ ...cardHeaderStyle, background: "linear-gradient(to right, #ecfdf5, #d1fae5)" }}>
                <h2 style={cardTitleStyle}>
                  <i className="fas fa-shield-alt" style={{ color: "#10b981" }}></i>
                  Insurance Companies ({insurances.length})
                </h2>
              </div>
              <ul style={listStyle}>
                {insurances.length === 0 ? (
                  <li style={emptyStateStyle}>
                    <i className="fas fa-inbox" style={{ fontSize: "24px", display: "block", marginBottom: "8px" }}></i>
                    No insurance companies found
                  </li>
                ) : (
                  insurances.map((insurance) => (
                    <li
                      key={insurance._id}
                      style={listItemStyle}
                      onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#e5e7eb")}
                      onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#f9fafb")}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "40px", height: "40px", backgroundColor: "#d1fae5", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <i className="fas fa-file-alt" style={{ color: "#10b981", fontSize: "16px" }}></i>
                        </div>
                        <div>
                          <p style={{ fontSize: "14px", fontWeight: "600", color: "#1f2937" }}>{insurance.companyName}</p>
                          <p style={{ fontSize: "12px", color: "#6b7280" }}>{insurance.contactEmail}</p>
                        </div>
                      </div>
                      <button
                        style={deleteButtonStyle}
                        onClick={() => handleDelete("insurance", insurance._id)}
                        onMouseOver={(e) => (e.target.style.backgroundColor = "#b91c1c")}
                        onMouseOut={(e) => (e.target.style.backgroundColor = "#dc2626")}
                        title="Delete insurance"
                      >
                        <i className="fas fa-trash"></i>
                        Delete
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </div>

            {/* Patients */}
            <div style={cardStyle}>
              <div style={{ ...cardHeaderStyle, background: "linear-gradient(to right, #f5f3ff, #ede9fe)" }}>
                <h2 style={cardTitleStyle}>
                  <i className="fas fa-users" style={{ color: "#8b5cf6" }}></i>
                  Patients ({patients.length})
                </h2>
              </div>
              <ul style={listStyle}>
                {patients.length === 0 ? (
                  <li style={emptyStateStyle}>
                    <i className="fas fa-user-md" style={{ fontSize: "24px", display: "block", marginBottom: "8px" }}></i>
                    No patients found
                  </li>
                ) : (
                  patients.slice(0, 10).map((patient) => (
                    <li
                      key={patient._id}
                      style={listItemStyle}
                      onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#e5e7eb")}
                      onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#f9fafb")}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "40px", height: "40px", backgroundColor: "#ede9fe", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <i className="fas fa-user-md" style={{ color: "#8b5cf6", fontSize: "16px" }}></i>
                        </div>
                        <div>
                          <p style={{ fontSize: "14px", fontWeight: "600", color: "#1f2937" }}>{patient.name}</p>
                          <p style={{ fontSize: "12px", color: "#6b7280" }}>{patient.email}</p>
                          <p style={{ fontSize: "12px", color: "#6b7280", fontFamily: "monospace" }}>ID: {patient.blockchainId}</p>
                        </div>
                      </div>
                      <div>
                        <span style={{ padding: "4px 8px", backgroundColor: "#d1fae5", color: "#15803d", fontSize: "12px", borderRadius: "9999px" }}>
                          Active
                        </span>
                      </div>
                    </li>
                  ))
                )}
                {patients.length > 10 && (
                  <div style={{ textAlign: "center", padding: "16px", fontSize: "12px", color: "#6b7280" }}>
                    Showing 10 of {patients.length} patients
                  </div>
                )}
              </ul>
            </div>

            {/* Contacts */}
            <div style={cardStyle}>
              <div style={{ ...cardHeaderStyle, background: "linear-gradient(to right, #ffedd5, #fed7aa)" }}>
                <h2 style={cardTitleStyle}>
                  <i className="fas fa-envelope" style={{ color: "#f97316" }}></i>
                  Contact Messages ({contacts.length})
                </h2>
              </div>
              <ul style={listStyle}>
                {contacts.length === 0 ? (
                  <li style={emptyStateStyle}>
                    <i className="fas fa-comment" style={{ fontSize: "24px", display: "block", marginBottom: "8px" }}></i>
                    No contact messages found
                  </li>
                ) : (
                  contacts.map((contact) => (
                    <li
                      key={contact._id}
                      style={{ ...listItemStyle, alignItems: "flex-start" }}
                      onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#e5e7eb")}
                      onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#f9fafb")}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
                          <div style={{ width: "32px", height: "32px", backgroundColor: "#ffedd5", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <i className="fas fa-user" style={{ color: "#f97316", fontSize: "14px" }}></i>
                          </div>
                          <div>
                            <p style={{ fontSize: "14px", fontWeight: "600", color: "#1f2937" }}>{contact.name}</p>
                            <p style={{ fontSize: "12px", color: "#6b7280" }}>{contact.email}</p>
                          </div>
                        </div>
                        <p style={{ fontSize: "14px", color: "#4b5563", marginBottom: "8px", overflow: "hidden", textOverflow: "ellipsis" }}>{contact.message}</p>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#6b7280" }}>
                          <i className="fas fa-clock"></i>
                          <span>2 hours ago</span>
                        </div>
                      </div>
                      <button
                        style={{ ...deleteButtonStyle, marginLeft: "16px" }}
                        onClick={() => handleDelete("admin/contacts", contact._id)}
                        onMouseOver={(e) => (e.target.style.backgroundColor = "#b91c1c")}
                        onMouseOut={(e) => (e.target.style.backgroundColor = "#dc2626")}
                        title="Delete message"
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>

          {/* Footer */}
          <footer style={footerStyle}>
            <p>&copy; 2025 Healthcare Admin Dashboard. All rights reserved.</p>
            <p style={{ marginTop: "4px" }}>Built with React</p>
          </footer>
        </main>
      )}
    </div>
  );
}