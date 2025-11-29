import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Calendar, Phone, Mail, Lock, ArrowLeft, Shield } from 'lucide-react';

export default function PatientAuth() {
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    dateOfBirth: '',
    age: '',
    mobile: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    let sanitizedValue = value;

    if (name === 'mobile' || name === 'age') {
      sanitizedValue = value.replace(/[^0-9]/g, '');
    }
    if (name === 'name') {
      sanitizedValue = value.replace(/[^a-zA-Z\s]/g, '').trimStart();
    }

    setFormData({ ...formData, [name]: sanitizedValue });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Explicit validation
    if (!formData.email.trim() || !formData.password.trim()) {
      setError('Email and password are required');
      setLoading(false);
      return;
    }

    if (isSignup) {
      if (!formData.name || formData.name.length < 2) {
        setError('Name must be at least 2 characters long');
        setLoading(false);
        return;
      }
      if (!formData.dateOfBirth || new Date(formData.dateOfBirth) > new Date()) {
        setError('Please enter a valid date of birth');
        setLoading(false);
        return;
      }
      if (!formData.age || formData.age < 1 || formData.age > 120) {
        setError('Please enter a valid age (1-120)');
        setLoading(false);
        return;
      }
      if (!/^\d{10}$/.test(formData.mobile)) {
        setError('Please enter a valid 10-digit mobile number');
        setLoading(false);
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setError("Passwords don't match");
        setLoading(false);
        return;
      }
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Invalid email format');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    const url = isSignup
      ? 'http://localhost:5000/api/patient/signup'
      : 'http://localhost:5000/api/patient/login';

    const payload = isSignup
      ? {
          name: formData.name.trim(),
          dateOfBirth: formData.dateOfBirth,
          age: parseInt(formData.age),
          phone: formData.mobile,
          email: formData.email.toLowerCase(),
          password: formData.password,
        }
      : {
          email: formData.email.toLowerCase(),
          password: formData.password,
        };

    try {
      console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Sending request to:`, url);
      console.log('Payload:', payload);

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Response status:`, response.status);
      const data = await response.json();
      console.log('Response data:', data);

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! Status: ${response.status}`);
      }
      if (!data.success) {
        throw new Error(data.message || 'Authentication failed');
      }

      if (isSignup) {
        setIsSignup(false);
        setFormData({
          name: '',
          dateOfBirth: '',
          age: '',
          mobile: '',
          email: '',
          password: '',
          confirmPassword: '',
        });
        setError('Signup successful! Please log in.');
      } else {
        if (!data.token || !data.blockchainId) {
          throw new Error("Missing token or blockchainId in login response.");
        }
        console.log('Storing token and blockchainId:', data.token, data.blockchainId);
        localStorage.setItem('patientToken', data.token);
        localStorage.setItem('blockchainId', data.blockchainId);
        navigate('/patient/dashboard');
      }
    } catch (err) {
      console.error(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Authentication error:`, err);
      setError(`Failed to ${isSignup ? 'sign up' : 'log in'}: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #e6f3ff, #ffffff, #cffafe)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        fontFamily: '"Poppins", sans-serif',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '28rem',
          backgroundColor: '#ffffff',
          border: '1px solid #dbeafe',
          borderRadius: '0.75rem',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
          padding: '2rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '1.5rem',
            justifyContent: 'center',
          }}
        >
          <Shield style={{ width: '2rem', height: '2rem', color: '#3b82f6' }} />
          <h2
            style={{
              fontSize: '1.5rem',
              fontWeight: '700',
              color: '#1e293b',
            }}
          >
            {isSignup ? 'Patient Signup' : 'Patient Login'}
          </h2>
        </div>

        {error && (
          <p
            style={{
              textAlign: 'center',
              fontSize: '0.875rem',
              color: '#991b1b',
              marginBottom: '1rem',
              padding: '0.5rem',
              backgroundColor: '#fee2e2',
              borderRadius: '0.375rem',
            }}
          >
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {isSignup && (
            <>
              <div style={{ position: 'relative' }}>
                <User
                  style={{
                    width: '1.25rem',
                    height: '1.25rem',
                    color: '#6b7280',
                    position: 'absolute',
                    left: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                  }}
                />
                <input
                  type="text"
                  name="name"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={handleChange}
                  aria-label="Full Name"
                  style={{
                    padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                    border: '1px solid #dbeafe',
                    borderRadius: '0.375rem',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.2s, box-shadow 0.2s',
                    width: '100%',
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#3b82f6';
                    e.target.style.boxShadow = '0 0 0 2px rgba(59, 130, 246, 0.2)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#dbeafe';
                    e.target.style.boxShadow = 'none';
                  }}
                  required
                  disabled={loading}
                />
              </div>
              <div style={{ position: 'relative' }}>
                <Calendar
                  style={{
                    width: '1.25rem',
                    height: '1.25rem',
                    color: '#6b7280',
                    position: 'absolute',
                    left: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                  }}
                />
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  aria-label="Date of Birth"
                  style={{
                    padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                    border: '1px solid #dbeafe',
                    borderRadius: '0.375rem',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.2s, box-shadow 0.2s',
                    width: '100%',
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#3b82f6';
                    e.target.style.boxShadow = '0 0 0 2px rgba(59, 130, 246, 0.2)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#dbeafe';
                    e.target.style.boxShadow = 'none';
                  }}
                  required
                  disabled={loading}
                />
              </div>
              <div style={{ position: 'relative' }}>
                <User
                  style={{
                    width: '1.25rem',
                    height: '1.25rem',
                    color: '#6b7280',
                    position: 'absolute',
                    left: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                  }}
                />
                <input
                  type="number"
                  name="age"
                  placeholder="Age"
                  value={formData.age}
                  onChange={handleChange}
                  aria-label="Age"
                  style={{
                    padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                    border: '1px solid #dbeafe',
                    borderRadius: '0.375rem',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.2s, box-shadow 0.2s',
                    width: '100%',
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#3b82f6';
                    e.target.style.boxShadow = '0 0 0 2px rgba(59, 130, 246, 0.2)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#dbeafe';
                    e.target.style.boxShadow = 'none';
                  }}
                  min="1"
                  max="120"
                  required
                  disabled={loading}
                />
              </div>
              <div style={{ position: 'relative' }}>
                <Phone
                  style={{
                    width: '1.25rem',
                    height: '1.25rem',
                    color: '#6b7280',
                    position: 'absolute',
                    left: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                  }}
                />
                <input
                  type="tel"
                  name="mobile"
                  placeholder="Mobile Number (10 digits)"
                  value={formData.mobile}
                  onChange={handleChange}
                  maxLength={10}
                  aria-label="Mobile Number"
                  style={{
                    padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                    border: '1px solid #dbeafe',
                    borderRadius: '0.375rem',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.2s, box-shadow 0.2s',
                    width: '100%',
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#3b82f6';
                    e.target.style.boxShadow = '0 0 0 2px rgba(59, 130, 246, 0.2)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#dbeafe';
                    e.target.style.boxShadow = 'none';
                  }}
                  required
                  disabled={loading}
                />
              </div>
            </>
          )}

          <div style={{ position: 'relative' }}>
            <Mail
              style={{
                width: '1.25rem',
                height: '1.25rem',
                color: '#6b7280',
                position: 'absolute',
                left: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
              }}
            />
            <input
              type="email"
              name="email"
              placeholder="Enter Email"
              value={formData.email}
              onChange={handleChange}
              aria-label="Email Address"
              style={{
                padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                border: '1px solid #dbeafe',
                borderRadius: '0.375rem',
                fontSize: '1rem',
                outline: 'none',
                transition: 'border-color 0.2s, box-shadow 0.2s',
                width: '100%',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#3b82f6';
                e.target.style.boxShadow = '0 0 0 2px rgba(59, 130, 246, 0.2)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#dbeafe';
                e.target.style.boxShadow = 'none';
              }}
              required
              disabled={loading}
            />
          </div>
          <div style={{ position: 'relative' }}>
            <Lock
              style={{
                width: '1.25rem',
                height: '1.25rem',
                color: '#6b7280',
                position: 'absolute',
                left: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
              }}
            />
            <input
              type="password"
              name="password"
              placeholder="Enter Password"
              value={formData.password}
              onChange={handleChange}
              aria-label="Password"
              style={{
                padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                border: '1px solid #dbeafe',
                borderRadius: '0.375rem',
                fontSize: '1rem',
                outline: 'none',
                transition: 'border-color 0.2s, box-shadow 0.2s',
                width: '100%',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#3b82f6';
                e.target.style.boxShadow = '0 0 0 2px rgba(59, 130, 246, 0.2)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#dbeafe';
                e.target.style.boxShadow = 'none';
              }}
              required
              disabled={loading}
            />
          </div>
          {isSignup && (
            <div style={{ position: 'relative' }}>
              <Lock
                style={{
                  width: '1.25rem',
                  height: '1.25rem',
                  color: '#6b7280',
                  position: 'absolute',
                  left: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                }}
              />
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                aria-label="Confirm Password"
                style={{
                  padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                  border: '1px solid #dbeafe',
                  borderRadius: '0.375rem',
                  fontSize: '1rem',
                  outline: 'none',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                  width: '100%',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#3b82f6';
                  e.target.style.boxShadow = '0 0 0 2px rgba(59, 130, 246, 0.2)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#dbeafe';
                  e.target.style.boxShadow = 'none';
                }}
                required
                disabled={loading}
              />
            </div>
          )}
          <button
            type="submit"
            style={{
              width: '100%',
              padding: '0.75rem',
              backgroundColor: loading ? '#6b7280' : '#3b82f6',
              color: '#ffffff',
              border: 'none',
              borderRadius: '0.375rem',
              fontSize: '1rem',
              fontWeight: '500',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.3s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
            }}
            onMouseOver={(e) => {
              if (!loading) e.target.style.backgroundColor = '#2563eb';
            }}
            onMouseOut={(e) => {
              if (!loading) e.target.style.backgroundColor = '#3b82f6';
            }}
            disabled={loading}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <svg
                  style={{
                    width: '1rem',
                    height: '1rem',
                    animation: 'spin 1s linear infinite',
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
                Loading...
              </span>
            ) : isSignup ? (
              'Sign Up'
            ) : (
              'Login'
            )}
          </button>
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              textAlign: 'center',
              fontSize: '0.875rem',
              color: '#ffffff',
              textDecoration: 'none',
              backgroundColor: '#ef4444',
              padding: '0.75rem',
              borderRadius: '0.375rem',
              transition: 'background-color 0.3s',
              marginTop: '1rem',
            }}
            onMouseOver={(e) => {
              e.target.style.backgroundColor = '#dc2626';
            }}
            onMouseOut={(e) => {
              e.target.style.backgroundColor = '#ef4444';
            }}
          >
            <ArrowLeft style={{ width: '1rem', height: '1rem' }} />
            Back to Homepage
          </Link>
        </form>

        <p
          style={{
            textAlign: 'center',
            fontSize: '0.875rem',
            color: '#6b7280',
            marginTop: '1rem',
          }}
        >
          {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
          <span
            onClick={() => {
              setIsSignup(!isSignup);
              setError('');
              setFormData({
                name: '',
                dateOfBirth: '',
                age: '',
                mobile: '',
                email: '',
                password: '',
                confirmPassword: '',
              });
            }}
            style={{
              color: '#3b82f6',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'color 0.3s',
            }}
            onMouseOver={(e) => {
              e.target.style.color = '#2563eb';
            }}
            onMouseOut={(e) => {
              e.target.style.color = '#3b82f6';
            }}
          >
            {isSignup ? 'Login' : 'Sign Up'}
          </span>
        </p>
      </div>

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