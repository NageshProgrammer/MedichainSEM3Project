import { Link, useLocation } from "react-router-dom";
import { Shield, User, Building2, FileCheck } from "lucide-react";

export default function AboutUs() {
  const location = useLocation();
  const isAboutUs = location.pathname === "/about-us";
  const isContactUs = location.pathname === "/contact-us";
  const isServices = location.pathname === "/services";
  const showHomeLink = isAboutUs || isContactUs || isServices;

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #e0f7fa 0%, #ffffff 50%, #e6f3ff 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '1rem',
      fontFamily: '"Segoe UI", Roboto, sans-serif',
      color: '#1e293b',
    }}>
      {/* Header */}
      <header style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #dddddd',
        zIndex: 50,
        padding: '15px 30px',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}>
            <div style={{ padding: '8px', backgroundColor: '#6b46c1', borderRadius: '8px' }}>
              <Shield style={{ width: '24px', height: '24px', color: '#ffffff' }} />
            </div>
            <div>
              <span style={{ fontSize: '24px', fontWeight: '700', color: '#333333' }}>MediChain</span>
              <div style={{ fontSize: '12px', color: '#6b46c1', fontWeight: '500' }}>Blockchain Healthcare</div>
            </div>
          </div>
          <div style={{
            display: 'flex',
            gap: '15px',
          }}>
            {showHomeLink && (
              <Link
                to="/"
                style={{
                  textDecoration: 'none',
                  color: '#333333',
                  fontSize: '14px',
                  padding: '8px 16px',
                  borderRadius: '5px',
                  transition: 'background-color 0.3s, color 0.3s',
                }}
                onMouseOver={(e) => { e.target.style.backgroundColor = '#f3e8ff'; e.target.style.color = '#6b46c1'; }}
                onMouseOut={(e) => { e.target.style.backgroundColor = ''; e.target.style.color = '#333333'; }}
              >
                Home
              </Link>
            )}
            <Link
              to="/about-us"
              style={{
                textDecoration: 'none',
                color: '#333333',
                fontSize: '14px',
                padding: '8px 16px',
                borderRadius: '5px',
                transition: 'background-color 0.3s, color 0.3s',
              }}
              onMouseOver={(e) => { e.target.style.backgroundColor = '#f3e8ff'; e.target.style.color = '#6b46c1'; }}
              onMouseOut={(e) => { e.target.style.backgroundColor = ''; e.target.style.color = '#333333'; }}
            >
              About Us
            </Link>
            <Link
              to="/services"
              style={{
                textDecoration: 'none',
                color: '#333333',
                fontSize: '14px',
                padding: '8px 16px',
                borderRadius: '5px',
                transition: 'background-color 0.3s, color 0.3s',
              }}
              onMouseOver={(e) => { e.target.style.backgroundColor = '#f3e8ff'; e.target.style.color = '#6b46c1'; }}
              onMouseOut={(e) => { e.target.style.backgroundColor = ''; e.target.style.color = '#333333'; }}
            >
              Services
            </Link>
            <Link
              to="/contact-us"
              style={{
                textDecoration: 'none',
                color: '#333333',
                fontSize: '14px',
                padding: '8px 16px',
                borderRadius: '5px',
                transition: 'background-color 0.3s, color 0.3s',
              }}
              onMouseOver={(e) => { e.target.style.backgroundColor = '#f3e8ff'; e.target.style.color = '#6b46c1'; }}
              onMouseOut={(e) => { e.target.style.backgroundColor = ''; e.target.style.color = '#333333'; }}
            >
              Contact Us
            </Link>
            <Link
              to="/hospital/login"
              style={{
                textDecoration: 'none',
                backgroundColor: '#6b46c1',
                color: '#ffffff',
                fontSize: '14px',
                padding: '10px 20px',
                borderRadius: '5px',
                transition: 'background-color 0.3s',
              }}
              onMouseOver={(e) => { e.target.style.backgroundColor = '#5b21b6'; }}
              onMouseOut={(e) => { e.target.style.backgroundColor = '#6b46c1'; }}
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{
        maxWidth: '1200px',
        marginTop: '4rem',
        marginBottom: '2rem',
        width: '100%',
        padding: '0 1rem',
      }}>
        {/* Mission */}
        <section style={{
          backgroundColor: '#f7e600',
          padding: '1.5rem',
          borderRadius: '0.5rem',
          marginBottom: '1.5rem',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>Our Mission</h2>
          <p style={{ fontSize: '1rem', color: '#4b5563' }}>
            To empower patients, hospitals, and insurance companies with a secure, decentralized platform for managing health records, ensuring data integrity and privacy through blockchain technology.
          </p>
        </section>

        {/* Vision */}
        <section style={{
          backgroundColor: '#f7e600',
          padding: '1.5rem',
          borderRadius: '0.5rem',
          marginBottom: '1.5rem',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>Our Vision</h2>
          <p style={{ fontSize: '1rem', color: '#4b5563' }}>
            To create a global healthcare ecosystem where patient data is seamlessly accessible, verifiable, and protected, fostering trust and collaboration among all stakeholders.
          </p>
        </section>

        {/* Why MediChain */}
        <section style={{
          backgroundColor: '#f7e600',
          padding: '1.5rem',
          borderRadius: '0.5rem',
          marginBottom: '1.5rem',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 'bold', marginBottom: '1rem', textAlign: 'center' }}>Why MediChain?</h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1.5rem',
          }}>
            <div style={{
              textAlign: 'center',
              padding: '1rem',
              backgroundColor: '#ffffff',
              borderRadius: '0.5rem',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
            }}>
              <User style={{ width: '2rem', height: '2rem', color: '#2563eb', margin: '0 auto 0.5rem' }} />
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'semibold', marginBottom: '0.5rem' }}>Patient Empowerment</h3>
              <p style={{ fontSize: '0.95rem', color: '#4b5563' }}>
                Patients receive a unique blockchain-based ID, view their medical history, and control access to their records with secure consent mechanisms.
              </p>
            </div>
            <div style={{
              textAlign: 'center',
              padding: '1rem',
              backgroundColor: '#ffffff',
              borderRadius: '0.5rem',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
            }}>
              <Building2 style={{ width: '2rem', height: '2rem', color: '#2563eb', margin: '0 auto 0.5rem' }} />
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'semibold', marginBottom: '0.5rem' }}>Hospital Efficiency</h3>
              <p style={{ fontSize: '0.95rem', color: '#4b5563' }}>
                Hospitals can securely view and update patient records with OTP-based authentication, ensuring authorized access and accurate data management.
              </p>
            </div>
            <div style={{
              textAlign: 'center',
              padding: '1rem',
              backgroundColor: '#ffffff',
              borderRadius: '0.5rem',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
            }}>
              <FileCheck style={{ width: '2rem', height: '2rem', color: '#2563eb', margin: '0 auto 0.5rem' }} />
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'semibold', marginBottom: '0.5rem' }}>Insurance Transparency</h3>
              <p style={{ fontSize: '0.95rem', color: '#4b5563' }}>
                Insurance companies access verified patient health data with consent, streamlining claims and ensuring trust through blockchain immutability.
              </p>
            </div>
          </div>
        </section>

        {/* Our Technology */}
        <section style={{
          backgroundColor: '#f7e600',
          padding: '1.5rem',
          borderRadius: '0.5rem',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 'bold', marginBottom: '0.5rem', textAlign: 'center' }}>Our Technology</h2>
          <p style={{ fontSize: '1rem', color: '#4b5563', textAlign: 'center' }}>
            MediChain leverages the MERN stack (MongoDB, Express.js, React, Node.js) combined with blockchain technology to ensure secure, immutable, and decentralized storage of patient health records. Our platform uses smart contracts for data integrity and OTP-based authentication for secure access.
          </p>
        </section>
      </main>

      {/* Footer */}
      <footer style={{
        width: '100%',
        backgroundColor: '#f3f4f6',
        padding: '1rem',
        textAlign: 'center',
        marginTop: 'auto',
      }}>
        <p style={{ fontSize: '0.875rem', color: '#4b5563' }}>
          &copy; {new Date().getFullYear()} MediChain. All rights reserved.
        </p>
        <div style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
          <Link to="/" style={{ fontSize: '0.875rem', color: '#4b5563', textDecoration: 'none', transition: 'color 0.2s' }}
                onMouseOver={(e) => { e.target.style.color = '#2563eb'; }}
                onMouseOut={(e) => { e.target.style.color = '#4b5563'; }}>
            Home
          </Link>
          <Link to="/hospital/login" style={{ fontSize: '0.875rem', color: '#4b5563', textDecoration: 'none', transition: 'color 0.2s' }}
                onMouseOver={(e) => { e.target.style.color = '#2563eb'; }}
                onMouseOut={(e) => { e.target.style.color = '#4b5563'; }}>
            Login
          </Link>
          <Link to="/hospital/signup" style={{ fontSize: '0.875rem', color: '#4b5563', textDecoration: 'none', transition: 'color 0.2s' }}
                onMouseOver={(e) => { e.target.style.color = '#2563eb'; }}
                onMouseOut={(e) => { e.target.style.color = '#4b5563'; }}>
            Sign Up
          </Link>
        </div>
      </footer>
    </div>
  );
}