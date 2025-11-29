import React, { useState } from 'react';
import { Link, useLocation } from "react-router-dom";
import { Shield, Mail, Phone, MapPin, Send } from "lucide-react";
import axios from 'axios';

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
  );
};

export default function ContactUs() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await axios.post('http://localhost:5000/api/contact', {
        name,
        email,
        message,
      });

      if (response.data.success) {
        setSuccess(true);
        setName('');
        setEmail('');
        setMessage('');
      } else {
        setError(response.data.message || 'Failed to send message');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while sending the message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #e6f3ff 0%, #ffffff 50%, #f0f9ff 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '1rem',
      fontFamily: '"Poppins", sans-serif',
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
          backgroundColor: '#eef2ff',
          padding: '3rem',
          borderRadius: '1.5rem',
          marginBottom: '3rem',
          boxShadow: '0 8px 12px rgba(0, 0, 0, 0.1)',
          textAlign: 'center',
          backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 1440 320\'%3E%3Cpath fill=\'%23d1e7ff\' fill-opacity=\'0.3\' d=\'M0,64L48,80C96,96,192,128,288,128C384,128,480,96,576,85.3C672,75,768,85,864,106.7C960,128,1056,160,1152,170.7C1248,181,1344,171,1392,165.3L1440,160L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z\'%3E%3C/path%3E%3C/svg%3E")',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'bottom',
        }}>
          <h1 style={{ fontSize: '3rem', fontWeight: '700', color: '#2563eb', marginBottom: '1rem' }}>
            Contact Us
          </h1>
          <p style={{ fontSize: '1.25rem', color: '#4b5563', maxWidth: '800px', margin: '0 auto 2rem' }}>
            We’re here to assist you with any questions about MediChain. Reach out to our team for support or inquiries.
          </p>
        </section>

        {/* Contact Form and Info */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '2.5rem',
          marginBottom: '3rem',
        }}>
          {/* Contact Form */}
          <section style={{
            backgroundColor: '#ffffff',
            padding: '2rem',
            borderRadius: '1rem',
            boxShadow: '0 6px 10px rgba(0, 0, 0, 0.1)',
          }}>
            <h2 style={{ fontSize: '1.8rem', fontWeight: '600', color: '#1e293b', marginBottom: '1.5rem' }}>
              Send Us a Message
            </h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <input
                type="text"
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={{
                  padding: '0.9rem',
                  border: '2px solid #e0e7ff',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  transition: 'border-color 0.3s, box-shadow 0.3s',
                }}
                onFocus={(e) => { e.target.style.borderColor = '#2563eb'; e.target.style.boxShadow = '0 0 5px rgba(37, 99, 235, 0.3)'; }}
                onBlur={(e) => { e.target.style.borderColor = '#e0e7ff'; e.target.style.boxShadow = 'none'; }}
              />
              <input
                type="email"
                placeholder="Your Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
                  padding: '0.9rem',
                  border: '2px solid #e0e7ff',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  transition: 'border-color 0.3s, box-shadow 0.3s',
                }}
                onFocus={(e) => { e.target.style.borderColor = '#2563eb'; e.target.style.boxShadow = '0 0 5px rgba(37, 99, 235, 0.3)'; }}
                onBlur={(e) => { e.target.style.borderColor = '#e0e7ff'; e.target.style.boxShadow = 'none'; }}
              />
              <textarea
                placeholder="Your Message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                style={{
                  padding: '0.9rem',
                  border: '2px solid #e0e7ff',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  minHeight: '120px',
                  resize: 'vertical',
                  transition: 'border-color 0.3s, box-shadow 0.3s',
                }}
                onFocus={(e) => { e.target.style.borderColor = '#2563eb'; e.target.style.boxShadow = '0 0 5px rgba(37, 99, 235, 0.3)'; }}
                onBlur={(e) => { e.target.style.borderColor = '#e0e7ff'; e.target.style.boxShadow = 'none'; }}
              />
              <button
                type="submit"
                disabled={loading}
                style={{
                  padding: '0.9rem 1.5rem',
                  backgroundColor: loading ? '#9ca3af' : '#6b46c1',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '0.5rem',
                  fontSize: '1.1rem',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  transition: 'background-color 0.3s',
                }}
                onMouseOver={(e) => { if (!loading) e.target.style.backgroundColor = '#5b21b6'; }}
                onMouseOut={(e) => { if (!loading) e.target.style.backgroundColor = '#6b46c1'; }}
              >
                {loading ? 'Sending...' : 'Send Message'} <Send style={{ width: '1.2rem', height: '1.2rem' }} />
              </button>
              {error && <p style={{ color: '#ef4444', fontSize: '0.9rem' }}>{error}</p>}
              {success && <p style={{ color: '#16a34a', fontSize: '0.9rem' }}>Message sent successfully!</p>}
            </form>
          </section>

          {/* Contact Information */}
          <section style={{
            backgroundColor: '#ffffff',
            padding: '2rem',
            borderRadius: '1rem',
            boxShadow: '0 6px 10px rgba(0, 0, 0, 0.1)',
          }}>
            <h2 style={{ fontSize: '1.8rem', fontWeight: '600', color: '#1e293b', marginBottom: '1.5rem' }}>
              Get in Touch
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <Mail style={{ width: '1.5rem', height: '1.5rem', color: '#2563eb' }} />
                <span style={{ fontSize: '1rem', color: '#4b5563' }}>support@medichain.com</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <Phone style={{ width: '1.5rem', height: '1.5rem', color: '#2563eb' }} />
                <span style={{ fontSize: '1rem', color: '#4b5563' }}>+91 8767623639</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <MapPin style={{ width: '1.5rem', height: '1.5rem', color: '#2563eb' }} />
                <span style={{ fontSize: '1rem', color: '#4b5563' }}>
                  123 Blockchain Avenue Avenue, Tech City, India
                </span>
              </div>
            </div>
            <p style={{ fontSize: '0.9rem', color: '#6b7280', marginTop: '1.5rem' }}>
              Available: Mon-Fri, 9:00 AM - 6:00 PM IST
            </p>
          </section>
        </div>

        {/* Map Placeholder */}
        <section style={{
          backgroundColor: '#f9fafb',
          padding: '2rem',
          borderRadius: '1rem',
          boxShadow: '0 6px 10px rgba(0, 0, 0, 0.1)',
          textAlign: 'center',
        }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: '600', color: '#1e293b', marginBottom: '1.5rem' }}>
            Our Location
          </h2>
          <div style={{
            height: '300px',
            backgroundColor: '#e0e7ff',
            borderRadius: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#6b7280',
            fontSize: '1.1rem',
          }}>
            Map Placeholder (Integrate Google Maps API here)
          </div>
        </section>
      </main>

      <footer style={{
        width: '100%',
        backgroundColor: '#f3f4f6',
        padding: '1.5rem',
        textAlign: 'center',
        marginTop: 'auto',
        borderTop: '1px solid #e5e7eb',
      }}>
        <p style={{ fontSize: '0.9rem', color: '#4b5563' }}>
          &copy; {new Date().getFullYear()} MediChain. All rights reserved.
        </p>
        <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center', gap: '1.5rem' }}>
          <Link to="/" style={{ fontSize: '0.9rem', color: '#4b5563', textDecoration: 'none', transition: 'color 0.2s' }}
                onMouseOver={(e) => { e.target.style.color = '#2563eb'; }}
                onMouseOut={(e) => { e.target.style.color = '#4b5563'; }}>
            Home
          </Link>
          <Link to="/about-us" style={{ fontSize: '0.9rem', color: '#4b5563', textDecoration: 'none', transition: 'color 0.2s' }}
                onMouseOver={(e) => { e.target.style.color = '#2563eb'; }}
                onMouseOut={(e) => { e.target.style.color = '#4b5563'; }}>
            About Us
          </Link>
          <Link to="/services" style={{ fontSize: '0.9rem', color: '#4b5563', textDecoration: 'none', transition: 'color 0.2s' }}
                onMouseOver={(e) => { e.target.style.color = '#2563eb'; }}
                onMouseOut={(e) => { e.target.style.color = '#4b5563'; }}>
            Services
          </Link>
          <Link to="/hospital/login" style={{ fontSize: '0.9rem', color: '#4b5563', textDecoration: 'none', transition: 'color 0.2s' }}
                onMouseOver={(e) => { e.target.style.color = '#2563eb'; }}
                onMouseOut={(e) => { e.target.style.color = '#4b5563'; }}>
            Get Started
          </Link>
        </div>
      </footer>
    </div>
  );
}