import { Link, useLocation } from "react-router-dom";
import { Shield, Lock, Users, FileText, Activity } from "lucide-react";

const Header = () => {
  const location = useLocation();
  const isAboutUs = location.pathname === "/about-us";
  const isContactUs = location.pathname === "/contact-us";
  const isServices = location.pathname === "/services";
  const showHomeLink = isAboutUs || isContactUs || isServices;

  return (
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
            to="/get-started"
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
  );
};

export default function Services() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #e6f3ff 0%, #ffffff 50%, #e0f7fa 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '1rem',
      fontFamily: '"Arial", sans-serif',
      color: '#1e293b',
    }}>
      <Header />
      <main style={{
        maxWidth: '1200px',
        marginTop: '4rem',
        marginBottom: '2rem',
        width: '100%',
        padding: '0 1rem',
      }}>
        {/* Hero Section */}
        <section style={{
          backgroundColor: '#f0f9ff',
          padding: '2rem',
          borderRadius: '0.75rem',
          marginBottom: '2rem',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          textAlign: 'center',
        }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#2563eb', marginBottom: '1rem' }}>
            Our Services
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#4b5563', maxWidth: '700px', margin: '0 auto 1.5rem' }}>
            MediChain offers a suite of blockchain-powered services to revolutionize healthcare data management, ensuring security, accessibility, and trust for all stakeholders.
          </p>
          <Link
            to="/hospital/login"
            style={{
              textDecoration: 'none',
              backgroundColor: '#6b46c1',
              color: '#ffffff',
              padding: '0.75rem 1.5rem',
              borderRadius: '0.5rem',
              fontSize: '1rem',
              transition: 'background-color 0.3s',
            }}
            onMouseOver={(e) => { e.target.style.backgroundColor = '#5b21b6'; }}
            onMouseOut={(e) => { e.target.style.backgroundColor = '#6b46c1'; }}
          >
            Explore Now
          </Link>
        </section>

        {/* Service Cards */}
        <section style={{
          padding: '2rem',
          borderRadius: '0.75rem',
          marginBottom: '2rem',
          backgroundColor: '#f9fafb',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1e293b', marginBottom: '1.5rem', textAlign: 'center' }}>
            What We Offer
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '1.5rem',
          }}>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '1.5rem',
              borderRadius: '0.5rem',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
              textAlign: 'center',
            }}>
              <Lock style={{ width: '2.5rem', height: '2.5rem', color: '#6b46c1', marginBottom: '1rem' }} />
              <h3 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#1e293b', marginBottom: '0.5rem' }}>
                Secure Record Management
              </h3>
              <p style={{ fontSize: '0.95rem', color: '#4b5563', lineHeight: '1.6' }}>
                Store and manage patient records on a blockchain for immutable security and privacy.
              </p>
            </div>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '1.5rem',
              borderRadius: '0.5rem',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
              textAlign: 'center',
            }}>
              <Users style={{ width: '2.5rem', height: '2.5rem', color: '#10b981', marginBottom: '1rem' }} />
              <h3 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#1e293b', marginBottom: '0.5rem' }}>
                Multi-Party Access
              </h3>
              <p style={{ fontSize: '0.95rem', color: '#4b5563', lineHeight: '1.6' }}>
                Enable controlled access for patients, hospitals, and insurers with role-based permissions.
              </p>
            </div>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '1.5rem',
              borderRadius: '0.5rem',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
              textAlign: 'center',
            }}>
              <FileText style={{ width: '2.5rem', height: '2.5rem', color: '#3b82f6', marginBottom: '1rem' }} />
              <h3 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#1e293b', marginBottom: '0.5rem' }}>
                Claims Processing
              </h3>
              <p style={{ fontSize: '0.95rem', color: '#4b5563', lineHeight: '1.6' }}>
                Streamline insurance claims with automated verification and fraud detection.
              </p>
            </div>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '1.5rem',
              borderRadius: '0.5rem',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
              textAlign: 'center',
            }}>
              <Activity style={{ width: '2.5rem', height: '2.5rem', color: '#f59e0b', marginBottom: '1rem' }} />
              <h3 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#1e293b', marginBottom: '0.5rem' }}>
                Real-Time Updates
              </h3>
              <p style={{ fontSize: '0.95rem', color: '#4b5563', lineHeight: '1.6' }}>
                Provide instant synchronization of health records across all authorized parties.
              </p>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section style={{
          backgroundColor: '#eef2ff',
          padding: '2rem',
          borderRadius: '0.75rem',
          textAlign: 'center',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1e293b', marginBottom: '1rem' }}>
            Ready to Transform Healthcare?
          </h2>
          <p style={{ fontSize: '1.1rem', color: '#4b5563', maxWidth: '600px', margin: '0 auto 1.5rem' }}>
            Join MediChain today to leverage our cutting-edge services for a secure and efficient healthcare ecosystem.
          </p>
          <Link
            to="/hospital/login"
            style={{
              textDecoration: 'none',
              backgroundColor: '#10b981',
              color: '#ffffff',
              padding: '0.75rem 1.5rem',
              borderRadius: '0.5rem',
              fontSize: '1rem',
              transition: 'background-color 0.3s',
            }}
            onMouseOver={(e) => { e.target.style.backgroundColor = '#059669'; }}
            onMouseOut={(e) => { e.target.style.backgroundColor = '#10b981'; }}
          >
            Get Started
          </Link>
        </section>
      </main>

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