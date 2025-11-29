import { Link, useLocation } from "react-router-dom";
import { Shield, Users, Building2, Lock, Activity, Heart, Database, Zap, CheckCircle } from "lucide-react";
import React, { useRef } from "react";

export default function Index() {
  const location = useLocation();
  const isAboutUs = location.pathname === "/about-us";
  const isContactUs = location.pathname === "/contact-us";
  const isServices = location.pathname === "/services";
  const showHomeLink = isAboutUs || isContactUs || isServices;

  // Create a ref for the Modules section
  const modulesRef = useRef(null);

  // A single function to handle the smooth scroll
  const scrollToModules = () => {
    modulesRef.current.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#ffffff' }}>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap');

          * {
            font-family: 'Roboto', sans-serif;
            box-sizing: border-box;
            margin: 0;
            padding: 0;
          }

          body {
            background-color: #f9f9f9;
          }

          nav {
            background-color: #ffffff;
            border-bottom: 1px solid #dddddd;
            position: sticky;
            top: 0;
            z-index: 50;
            padding: 15px 30px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          }

          nav .container {
            max-width: 1200px;
            margin: 0 auto;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          nav .logo {
            display: flex;
            align-items: center;
            gap: 10px;
          }

          nav .logo span {
            font-size: 24px;
            font-weight: 700;
            color: #333333;
          }

          nav .logo .subtitle {
            font-size: 12px;
            color: #6b46c1;
            font-weight: 500;
          }

          nav .nav-links {
            display: flex;
            gap: 15px;
          }

          nav .nav-links a {
            text-decoration: none;
            color: #333333;
            font-size: 14px;
            padding: 8px 16px;
            border-radius: 5px;
            transition: background-color 0.3s, color 0.3s;
          }

          nav .nav-links a:hover {
            background-color: #f3e8ff;
            color: #6b46c1;
          }

          nav .nav-links .get-started {
            background-color: #6b46c1;
            color: #ffffff;
            padding: 10px 20px;
            border-radius: 5px;
            transition: background-color 0.3s;
          }

          nav .nav-links .get-started:hover {
            background-color: #5b21b6;
          }

          section.hero {
            padding: 60px 30px;
            background: linear-gradient(135deg, #f9f9f9, #f3e8ff);
            text-align: center;
          }

          section.hero .badge {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            background-color: #b5adbd;
            color: #6b46c1;
            padding: 8px 16px;
            border-radius: 20px;
            margin-bottom: 20px;
            font-size: 14px;
            font-weight: 500;
          }

          section.hero h1 {
            font-size: 48px;
            font-weight: 700;
            color: #333333;
            margin-bottom: 20px;
          }

          section.hero h1 span {
            color: #6b46c1;
            display: block;
            margin-top: 10px;
          }

          section.hero p {
            font-size: 18px;
            color: #666666;
            max-width: 800px;
            margin: 0 auto 30px;
            line-height: 1.6;
          }

          section.hero .buttons {
            display: flex;
            justify-content: center;
            gap: 20px;
            margin-bottom: 40px;
          }

          section.hero .buttons a {
            text-decoration: none;
            padding: 12px 24px;
            font-size: 16px;
            border-radius: 5px;
            transition: background-color 0.3s, transform 0.3s;
          }

          section.hero .buttons .primary {
            background-color: #6b46c1;
            color: #ffffff;
          }

          section.hero .buttons .primary:hover {
            background-color: #5b21b6;
            transform: translateY(-2px);
          }

          section.hero .trust-indicators {
            display: flex;
            justify-content: center;
            gap: 20px;
            font-size: 14px;
            color: #666666;
          }

          section.hero .trust-indicators div {
            display: flex;
            align-items: center;
            gap: 8px;
          }

          section.features {
            padding: 60px 30px;
            background-color: #ffffff;
            text-align: center;
          }

          section.features h2 {
            font-size: 36px;
            font-weight: 700;
            color: #333333;
            margin-bottom: 20px;
          }

          section.features p {
            font-size: 16px;
            color: #666666;
            max-width: 600px;
            margin: 0 auto 40px;
            line-height: 1.6;
          }

          section.features .cards {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            margin-bottom: 60px;
          }

          section.features .card {
            background-color: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 10px;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
            padding: 20px;
            transition: transform 0.3s, box-shadow 0.3s;
          }

          section.features .card:hover {
            transform: translateY(-5px);
            box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
          }

          section.features .card .icon {
            width: 60px;
            height: 60px;
            background-color: #f3e8ff;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 15px;
            transition: background-color 0.3s;
          }

          section.features .card:hover .icon {
            background-color: #e9d5ff;
          }

          section.features .card h3 {
            font-size: 20px;
            font-weight: 600;
            color: #333333;
            margin-bottom: 10px;
          }

          section.features .card p {
            font-size: 14px;
            color: #666666;
            line-height: 1.6;
          }

          section.features .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            text-align: center;
          }

          section.features .stats div {
            background-color: #f9f9f9;
            padding: 20px;
            border-radius: 10px;
            border: 1px solid #dddddd;
          }

          section.features .stats .stat-value {
            font-size: 28px;
            font-weight: 700;
            color: #6b46c1;
            margin-bottom: 10px;
          }

          section.features .stats .stat-label {
            font-size: 14px;
            color: #666666;
          }

          section.modules {
            padding: 60px 30px;
            background: linear-gradient(135deg, #6b46c1, #4c1d95);
            color: #ffffff;
            text-align: center;
          }

          section.modules h2 {
            font-size: 36px;
            font-weight: 700;
            margin-bottom: 20px;
          }

          section.modules p {
            font-size: 16px;
            max-width: 600px;
            margin: 0 auto 40px;
            line-height: 1.6;
            color: #e5e7eb;
          }

          section.modules .cards {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
          }

          section.modules .card {
            background-color: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 10px;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
            transition: transform 0.3s, box-shadow 0.3s;
          }

          section.modules .card:hover {
            transform: translateY(-5px);
            box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
          }

          section.modules .card header {
            background: linear-gradient(180deg, #f9f9f9, #f3e8ff);
            padding: 20px;
            border-radius: 10px 10px 0 0;
            text-align: center;
          }

          section.modules .card .icon {
            width: 80px;
            height: 80px;
            background-color: #f3e8ff;
            border-radius: 15px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 15px;
            transition: transform 0.3s;
          }

          section.modules .card:hover .icon {
            transform: scale(1.1);
          }

          section.modules .card h3 {
            font-size: 24px;
            font-weight: 700;
            color: #333333;
          }

          section.modules .card p {
            font-size: 16px;
            color: #666666;
          }

          section.modules .card ul {
            list-style: none;
            padding: 20px;
            margin-bottom: 20px;
          }

          section.modules .card ul li {
            display: flex;
            align-items: center;
            gap: 10px;
            font-size: 14px;
            color: #333333;
            margin-bottom: 10px;
          }

          section.modules .card .button {
            display: block;
            text-align: center;
            text-decoration: none;
            padding: 12px;
            border-radius: 5px;
            margin: 0 20px 20px;
            transition: background-color 0.3s;
          }

          section.modules .card .patient-button {
            background-color: #10b981;
            color: #000000;
          }

          section.modules .card .patient-button:hover {
            background-color: #059669;
          }

          section.modules .card .hospital-button {
            background-color: #8b5cf6;
            color: #000000;
          }

          section.modules .card .hospital-button:hover {
            background-color: #7c3aed;
          }

          section.modules .card .insurance-button {
            background-color: #3b82f6;
            color: #000000;
          }

          section.modules .card .insurance-button:hover {
            background-color: #2563eb;
          }

          footer {
            background: linear-gradient(180deg, #1f2937, #111827);
            color: #ffffff;
            padding: 60px 30px;
          }

          footer .container {
            max-width: 1200px;
            margin: 0 auto;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
          }

          footer .logo {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 20px;
          }

          footer .logo span {
            font-size: 24px;
            font-weight: 700;
          }

          footer .logo .subtitle {
            font-size: 12px;
            color: #a5b4fc;
          }

          footer p {
            font-size: 14px;
            color: #d1d5db;
            line-height: 1.6;
            margin-bottom: 20px;
          }

          footer .hash {
            background-color: #f3e8ff;
            color: #6b46c1;
            padding: 4px 8px;
            border-radius: 5px;
            font-size: 12px;
          }

          footer h3 {
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 15px;
          }

          footer ul {
            list-style: none;
          }

          footer ul li {
            margin-bottom: 10px;
          }

          footer ul li a {
            text-decoration: none;
            color: #d1d5db;
            font-size: 14px;
            transition: color 0.3s;
          }

          footer ul li a:hover {
            color: #a5b4fc;
          }

          footer .bottom {
            border-top: 1px solid #374151;
            padding-top: 20px;
            text-align: center;
            font-size: 14px;
            color: #d1d5db;
          }
        `}
      </style>

      {/* Navigation */}
      <nav>
        <div className="container">
          <div className="logo">
            <div style={{ padding: '8px', backgroundColor: '#6b46c1', borderRadius: '8px' }}>
              <Shield style={{ width: '24px', height: '24px', color: '#ffffff' }} />
            </div>
            <div>
              <span>MediChain</span>
              <div className="subtitle">Blockchain Healthcare</div>
            </div>
          </div>
          <div className="nav-links">
            {showHomeLink && (
              <Link to="/">Home</Link>
            )}
            <Link to="/about-us">About Us</Link>
            <Link to="/services">Services</Link>
            <Link to="/contact-us">Contact Us</Link>
            {/* The "Get Started" link now uses the onClick handler */}
            <a href="#modules" className="get-started" onClick={scrollToModules}>
              Get Started
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div className="badge">
            <Database style={{ width: '16px', height: '16px' }} />
            <span>Powered by Blockchain Technology</span>
          </div>
          
          <h1>
            Secure Healthcare Records on the
            <span>Blockchain</span>
          </h1>
          
          <p>
            MediChain revolutionizes healthcare data management with secure, transparent, and immutable 
            blockchain technology. Ensure privacy, accessibility, and trust across the entire healthcare ecosystem.
          </p>
          
          <div className="buttons">
            {/* The "Access Your Records" link also uses the onClick handler */}
            <a href="#modules" className="primary" onClick={scrollToModules}>
              ❤️ Access Your Records
            </a>
          </div>

          <div className="trust-indicators">
            <div>
              <CheckCircle style={{ width: '16px', height: '16px', color: '#16a34a' }} />
              <span>HIPAA Compliant</span>
            </div>
            <div>
              <Shield style={{ width: '16px', height: '16px', color: '#6b46c1' }} />
              <span>256-bit Encryption</span>
            </div>
            <div>
              <Database style={{ width: '16px', height: '16px', color: '#6b46c1' }} />
              <span>Immutable Records</span>
            </div>
            <div>
              <Zap style={{ width: '16px', height: '16px', color: '#f59e0b' }} />
              <span>Real-time Access</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div style={{ marginBottom: '40px' }}>
          <h2>Why Healthcare Trusts MediChain</h2>
          <p>
            Built with cutting-edge blockchain technology and designed for maximum security, interoperability, and user experience.
          </p>
        </div>
        
        <div className="cards">
          <div className="card">
            <div className="card-header">
              <div className="icon">
                <Lock style={{ width: '32px', height: '32px', color: '#6b46c1' }} />
              </div>
              <h3>Immutable Security</h3>
            </div>
            <div className="card-content">
              <p>
                Patient records are secured on blockchain, making them tamper-proof and ensuring complete data integrity with cryptographic verification.
              </p>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="icon">
                <Users style={{ width: '32px', height: '32px', color: '#16a34a' }} />
              </div>
              <h3>Multi-Party Access</h3>
            </div>
            <div className="card-content">
              <p>
                Controlled access for patients, healthcare providers, and insurance companies with granular role-based permissions and audit trails.
              </p>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="icon">
                <Activity style={{ width: '32px', height: '32px', color: '#2563eb' }} />
              </div>
              <h3>Real-time Synchronization</h3>
            </div>
            <div className="card-content">
              <p>
                Instant synchronization of medical records across all authorized parties in the healthcare ecosystem with zero data loss.
              </p>
            </div>
          </div>
        </div>

        <div className="stats">
          <div>
            <div className="stat-value">99.9%</div>
            <div className="stat-label">Uptime Guarantee</div>
          </div>
          <div>
            <div className="stat-value">50K+</div>
            <div className="stat-label">Secure Records</div>
          </div>
          <div>
            <div className="stat-value">500+</div>
            <div className="stat-label">Healthcare Partners</div>
          </div>
          <div>
            <div className="stat-value">24/7</div>
            <div className="stat-label">Support Available</div>
          </div>
        </div>
      </section>

      {/* Modules Section */}
      <section className="modules" ref={modulesRef}>
        <div style={{ marginBottom: '40px' }}>
          <h2>Healthcare Ecosystem Modules</h2>
          <p>
            Tailored access and functionality for different stakeholders in the healthcare ecosystem
          </p>
        </div>
        
        <div className="cards">
          <div className="card">
            <div className="card-header">
              <div className="icon">
                <Heart style={{ width: '40px', height: '40px', color: '#16a34a' }} />
              </div>
              <h3>Patient Portal</h3>
              <div className="card-description">
                Complete control over your personal health records
              </div>
            </div>
            <div className="card-content">
              <ul>
                <li>
                  <CheckCircle style={{ width: '20px', height: '20px', color: '#16a34a', flexShrink: 0 }} />
                  <span>Access complete medical history</span>
                </li>
                <li>
                  <CheckCircle style={{ width: '20px', height: '20px', color: '#16a34a', flexShrink: 0 }} />
                  <span>Manage personal information securely</span>
                </li>
                <li>
                  <CheckCircle style={{ width: '20px', height: '20px', color: '#16a34a', flexShrink: 0 }} />
                  <span>View insurance details and coverage</span>
                </li>
                <li>
                  <CheckCircle style={{ width: '20px', height: '20px', color: '#16a34a', flexShrink: 0 }} />
                  <span style={{ backgroundColor: '#f3e8ff', padding: '4px 8px', borderRadius: '5px', color: '#6b46c1', fontSize: '12px' }}>
                    Unique Blockchain Patient ID
                  </span>
                </li>
              </ul>
              <Link to="/patient/login" className="button patient-button">
                <span style={{ color: '#000000' }}>
                  👬 Patient Login
                </span>
              </Link>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="icon">
                <Building2 style={{ width: '40px', height: '40px', color: '#6b46c1' }} />
              </div>
              <h3>Hospital System</h3>
              <div className="card-description">
                Healthcare provider access and patient management
              </div>
            </div>
            <div className="card-content">
              <ul>
                <li>
                  <CheckCircle style={{ width: '20px', height: '20px', color: '#6b46c1', flexShrink: 0 }} />
                  <span>Search patients by Blockchain ID</span>
                </li>
                <li>
                  <CheckCircle style={{ width: '20px', height: '20px', color: '#6b46c1', flexShrink: 0 }} />
                  <span>Secure patient record access</span>
                </li>
                <li>
                  <CheckCircle style={{ width: '20px', height: '20px', color: '#6b46c1', flexShrink: 0 }} />
                  <span>Update medical information real-time</span>
                </li>
                <li>
                  <CheckCircle style={{ width: '20px', height: '20px', color: '#6b46c1', flexShrink: 0 }} />
                  <span>HIPAA-compliant data management</span>
                </li>
              </ul>
              <Link to="/hospital/login" className="button hospital-button">
                <span style={{ color: '#000000' }}>
                  🏥 Hospital Login
                </span>
              </Link>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="icon">
                <Shield style={{ width: '40px', height: '40px', color: '#2563eb' }} />
              </div>
              <h3>Insurance Portal</h3>
              <div className="card-description">
                Claims verification and policy management
              </div>
            </div>
            <div className="card-content">
              <ul>
                <li>
                  <CheckCircle style={{ width: '20px', height: '20px', color: '#2563eb', flexShrink: 0 }} />
                  <span>Search patients by Blockchain ID</span>
                </li>
                <li>
                  <CheckCircle style={{ width: '20px', height: '20px', color: '#2563eb', flexShrink: 0 }} />
                  <span>Access verified insurance details</span>
                </li>
                <li>
                  <CheckCircle style={{ width: '20px', height: '20px', color: '#2563eb', flexShrink: 0 }} />
                  <span>Automated claims verification</span>
                </li>
                <li>
                  <CheckCircle style={{ width: '20px', height: '20px', color: '#2563eb', flexShrink: 0 }} />
                  <span>Fraud detection and prevention</span>
                </li>
              </ul>
              <Link to="/insurance/login" className="button insurance-button">
                <span style={{ color: '#000000' }}>
                  🪪 Insurance Login
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer>
        <div className="container">
          <div style={{ gridColumn: 'span 2' }}>
            <div className="logo">
              <div style={{ padding: '8px', backgroundColor: '#6b46c1', borderRadius: '8px' }}>
                <Shield style={{ width: '24px', height: '24px', color: '#ffffff' }} />
              </div>
              <div>
                <span>MediChain</span>
                <div className="subtitle">Blockchain Healthcare</div>
              </div>
            </div>
            <p>
              Securing healthcare records with advanced blockchain technology for a more connected, 
              transparent, and patient-centric healthcare future.
            </p>
            <div className="hash">
              Blockchain ID: 0xMediChain2024...
            </div>
          </div>
          
          <div>
            <h3>Portals</h3>
            <ul>
              <li><Link to="/about-us">About Us</Link></li>
              <li><Link to="/services">Services</Link></li>
              <li><Link to="/contact-us">Contact Us</Link></li>
            </ul>
          </div>
          
          <div>
            <h3>Technology</h3>
            <ul>
              <li>Blockchain Security</li>
              <li>Role-Based Access</li>
              <li>End-to-End Encryption</li>
              <li>HIPAA Compliance</li>
            </ul>
          </div>
          
          <div>
            <h3>Support</h3>
            <ul>
              <li>Documentation</li>
              <li>API Reference</li>
              <li>24/7 Support</li>
              <li>System Status</li>
            </ul>
          </div>
        </div>
        
        <div className="bottom">
          <p>&copy; {new Date().getFullYear()} MediChain. All rights reserved. Healthcare data secured by blockchain technology.</p>
        </div>
      </footer>
    </div>
  );
}