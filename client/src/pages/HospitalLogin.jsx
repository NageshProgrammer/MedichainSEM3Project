import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Mail, Lock, User, FileText, ArrowLeft, Phone, Key, Building2 } from 'lucide-react';

export default function HospitalAuth() {
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showOtpForm, setShowOtpForm] = useState(false);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    hospitalName: '',
    registrationNumber: '',
    contactEmail: '',
    contactPhone: '',
    department: '',
    address: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Normalize phone for backend (prefer +countryCode)
  const normalizePhone = (raw) => {
    if (!raw) return '';
    let p = raw.trim();
    // remove spaces, dashes, parentheses
    p = p.replace(/[\s\-()]/g, '');
    // if starts with 00 (international), convert leading 00 to +
    if (p.startsWith('00')) p = `+${p.slice(2)}`;
    // if starts with + leave as-is
    if (p.startsWith('+')) return p;
    // if 10 digits (India) or starts with 0 + 10 digits
    const justDigits = p.replace(/\D/g, '');
    if (justDigits.length === 10) return `+91${justDigits}`;
    if (justDigits.length === 11 && justDigits.startsWith('0')) return `+91${justDigits.slice(1)}`;
    // fallback: return as-is
    return p;
  };

  const validateForm = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.contactEmail || !emailRegex.test(formData.contactEmail)) {
      setError('Invalid email format');
      return false;
    }
    if (!formData.password || formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }
    if (isSignup) {
      if (formData.password !== formData.confirmPassword) {
        setError("Passwords don't match");
        return false;
      }
      if (
        !formData.hospitalName.trim() ||
        !formData.registrationNumber.trim() ||
        !formData.contactPhone.trim() ||
        !formData.department.trim() ||
        !formData.address.trim()
      ) {
        setError('All fields are required for signup');
        return false;
      }
      // accept common formats: 10-digit, +countrycode etc.
      const cleaned = formData.contactPhone.replace(/[\s\-()]/g, '');
      if (!/^\+?\d{10,14}$/.test(cleaned) && !/^\d{10}$/.test(cleaned)) {
        setError('Phone number must be valid (10 digits or include country code)');
        return false;
      }
    }
    setError('');
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);

    try {
      const url = isSignup
        ? 'http://localhost:5000/api/hospital/signup'
        : 'http://localhost:5000/api/hospital/login';

      const normalizedPhone = normalizePhone(formData.contactPhone);

      const payload = isSignup
        ? {
            hospitalName: formData.hospitalName.trim(),
            registrationNumber: formData.registrationNumber.trim(),
            contactEmail: formData.contactEmail.trim(),
            contactPhone: normalizedPhone,
            department: formData.department.trim(),
            address: formData.address.trim(),
            password: formData.password.trim(),
          }
        : {
            contactEmail: formData.contactEmail.trim(),
            password: formData.password.trim(),
          };

      console.log('Sending payload:', payload); // Debug log
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        if (isSignup) {
          // backend may or may not return phone — fallback to normalizedPhone
          setPhone(data.phone || normalizedPhone || formData.contactPhone);
          setShowOtpForm(true);
          setError('');
        } else {
          // login success: store token and navigate
          localStorage.setItem('hospitalToken', data.token);
          navigate('/hospital/dashboard');
        }
      } else {
        // keep exact backend message when possible
        setError(data.message || 'Authentication failed');
      }
    } catch (err) {
      console.error('Authentication error:', err);
      setError('Network error: Unable to connect to the server');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!otp.trim() || otp.replace(/\s/g, '').length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/hospital/verify-otp-and-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code: otp.trim() }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        localStorage.setItem('hospitalToken', data.token);
        navigate('/hospital/dashboard');
      } else {
        setError(data.message || 'OTP verification failed');
      }
    } catch (err) {
      console.error('OTP verification error:', err);
      setError('Network error: Unable to connect to the server');
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsSignup(!isSignup);
    setShowOtpForm(false);
    setError('');
    setFormData({
      hospitalName: '',
      registrationNumber: '',
      contactEmail: '',
      contactPhone: '',
      department: '',
      address: '',
      password: '',
      confirmPassword: '',
    });
    setOtp('');
  };

  const renderForm = () => {
    if (isSignup && showOtpForm) {
      return (
        <form onSubmit={handleOtpSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ position: 'relative' }}>
            <Key style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280', position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type='text'
              name='otp'
              placeholder='Enter OTP'
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              aria-label='OTP'
              style={{ padding: '0.75rem 0.75rem 0.75rem 2.5rem', border: '1px solid #dbeafe', borderRadius: '0.375rem', fontSize: '1rem', width: '100%', transition: 'border-color 0.3s, box-shadow 0.3s' }}
              onFocus={(e) => { e.target.style.borderColor = '#3b82f6'; e.target.style.boxShadow = '0 0 5px rgba(59, 130, 246, 0.3)'; }}
              onBlur={(e) => { e.target.style.borderColor = '#dbeafe'; e.target.style.boxShadow = 'none'; }}
              required
              disabled={loading}
            />
          </div>
          <button
            type='submit'
            disabled={loading}
            style={{ padding: '0.75rem', backgroundColor: loading ? '#6b7280' : '#3b82f6', color: '#ffffff', border: 'none', borderRadius: '0.375rem', fontSize: '1rem', fontWeight: '500', cursor: loading ? 'not-allowed' : 'pointer', transition: 'background-color 0.3s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
            onMouseOver={(e) => { if (!loading) e.target.style.backgroundColor = '#2563eb'; }}
            onMouseOut={(e) => { if (!loading) e.target.style.backgroundColor = '#3b82f6'; }}
          >
            {loading ? <svg style={{ width: '1rem', height: '1rem', animation: 'spin 1s linear infinite' }} fill='none' stroke='currentColor' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z' /></svg> : 'Verify OTP'}
          </button>
          <button
            type='button'
            onClick={() => setShowOtpForm(false)}
            disabled={loading}
            style={{ padding: '0.75rem', backgroundColor: loading ? '#6b7280' : '#d1d5db', color: '#ffffff', border: 'none', borderRadius: '0.375rem', fontSize: '1rem', fontWeight: '500', cursor: loading ? 'not-allowed' : 'pointer', transition: 'background-color 0.3s' }}
            onMouseOver={(e) => { if (!loading) e.target.style.backgroundColor = '#9ca3af'; }}
            onMouseOut={(e) => { if (!loading) e.target.style.backgroundColor = '#d1d5db'; }}
          >
            Cancel
          </button>
        </form>
      );
    }

    return (
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {isSignup && (
          <>
            <div style={{ position: 'relative' }}>
              <User style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280', position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type='text'
                name='hospitalName'
                placeholder='Hospital Name'
                value={formData.hospitalName}
                onChange={handleChange}
                aria-label='Hospital Name'
                style={{ padding: '0.75rem 0.75rem 0.75rem 2.5rem', border: '1px solid #dbeafe', borderRadius: '0.375rem', fontSize: '1rem', width: '100%', transition: 'border-color 0.3s, box-shadow 0.3s' }}
                onFocus={(e) => { e.target.style.borderColor = '#3b82f6'; e.target.style.boxShadow = '0 0 5px rgba(59, 130, 246, 0.3)'; }}
                onBlur={(e) => { e.target.style.borderColor = '#dbeafe'; e.target.style.boxShadow = 'none'; }}
                required
                disabled={loading}
              />
            </div>
            <div style={{ position: 'relative' }}>
              <FileText style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280', position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type='text'
                name='registrationNumber'
                placeholder='Registration Number'
                value={formData.registrationNumber}
                onChange={handleChange}
                aria-label='Registration Number'
                style={{ padding: '0.75rem 0.75rem 0.75rem 2.5rem', border: '1px solid #dbeafe', borderRadius: '0.375rem', fontSize: '1rem', width: '100%', transition: 'border-color 0.3s, box-shadow 0.3s' }}
                onFocus={(e) => { e.target.style.borderColor = '#3b82f6'; e.target.style.boxShadow = '0 0 5px rgba(59, 130, 246, 0.3)'; }}
                onBlur={(e) => { e.target.style.borderColor = '#dbeafe'; e.target.style.boxShadow = 'none'; }}
                required
                disabled={loading}
              />
            </div>
            <div style={{ position: 'relative' }}>
              <Building2 style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280', position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type='text'
                name='department'
                placeholder='Department'
                value={formData.department}
                onChange={handleChange}
                aria-label='Department'
                style={{ padding: '0.75rem 0.75rem 0.75rem 2.5rem', border: '1px solid #dbeafe', borderRadius: '0.375rem', fontSize: '1rem', width: '100%', transition: 'border-color 0.3s, box-shadow 0.3s' }}
                onFocus={(e) => { e.target.style.borderColor = '#3b82f6'; e.target.style.boxShadow = '0 0 5px rgba(59, 130, 246, 0.3)'; }}
                onBlur={(e) => { e.target.style.borderColor = '#dbeafe'; e.target.style.boxShadow = 'none'; }}
                required
                disabled={loading}
              />
            </div>
            <div style={{ position: 'relative' }}>
              <Phone style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280', position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type='text'
                name='contactPhone'
                placeholder='Phone Number (10 digits or include +91)'
                value={formData.contactPhone}
                onChange={handleChange}
                aria-label='Phone Number'
                style={{ padding: '0.75rem 0.75rem 0.75rem 2.5rem', border: '1px solid #dbeafe', borderRadius: '0.375rem', fontSize: '1rem', width: '100%', transition: 'border-color 0.3s, box-shadow 0.3s' }}
                onFocus={(e) => { e.target.style.borderColor = '#3b82f6'; e.target.style.boxShadow = '0 0 5px rgba(59, 130, 246, 0.3)'; }}
                onBlur={(e) => { e.target.style.borderColor = '#dbeafe'; e.target.style.boxShadow = 'none'; }}
                required
                disabled={loading}
              />
            </div>

            {/* Address input */}
            <div style={{ position: 'relative' }}>
              <FileText style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280', position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type='text'
                name='address'
                placeholder='Address'
                value={formData.address}
                onChange={handleChange}
                aria-label='Address'
                style={{ padding: '0.75rem 0.75rem 0.75rem 2.5rem', border: '1px solid #dbeafe', borderRadius: '0.375rem', fontSize: '1rem', width: '100%', transition: 'border-color 0.3s, box-shadow 0.3s' }}
                onFocus={(e) => { e.target.style.borderColor = '#3b82f6'; e.target.style.boxShadow = '0 0 5px rgba(59, 130, 246, 0.3)'; }}
                onBlur={(e) => { e.target.style.borderColor = '#dbeafe'; e.target.style.boxShadow = 'none'; }}
                required
                disabled={loading}
              />
            </div>
          </>
        )}

        <div style={{ position: 'relative' }}>
          <Mail style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280', position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type='email'
            name='contactEmail'
            placeholder='Contact Email'
            value={formData.contactEmail}
            onChange={handleChange}
            aria-label='Contact Email'
            style={{ padding: '0.75rem 0.75rem 0.75rem 2.5rem', border: '1px solid #dbeafe', borderRadius: '0.375rem', fontSize: '1rem', width: '100%', transition: 'border-color 0.3s, box-shadow 0.3s' }}
            onFocus={(e) => { e.target.style.borderColor = '#3b82f6'; e.target.style.boxShadow = '0 0 5px rgba(59, 130, 246, 0.3)'; }}
            onBlur={(e) => { e.target.style.borderColor = '#dbeafe'; e.target.style.boxShadow = 'none'; }}
            required
            disabled={loading}
          />
        </div>

        <div style={{ position: 'relative' }}>
          <Lock style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280', position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type='password'
            name='password'
            placeholder='Enter Password'
            value={formData.password}
            onChange={handleChange}
            aria-label='Password'
            style={{ padding: '0.75rem 0.75rem 0.75rem 2.5rem', border: '1px solid #dbeafe', borderRadius: '0.375rem', fontSize: '1rem', width: '100%', transition: 'border-color 0.3s, box-shadow 0.3s' }}
            onFocus={(e) => { e.target.style.borderColor = '#3b82f6'; e.target.style.boxShadow = '0 0 5px rgba(59, 130, 246, 0.3)'; }}
            onBlur={(e) => { e.target.style.borderColor = '#dbeafe'; e.target.style.boxShadow = 'none'; }}
            required
            disabled={loading}
          />
        </div>

        {isSignup && (
          <div style={{ position: 'relative' }}>
            <Lock style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280', position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type='password'
              name='confirmPassword'
              placeholder='Confirm Password'
              value={formData.confirmPassword}
              onChange={handleChange}
              aria-label='Confirm Password'
              style={{ padding: '0.75rem 0.75rem 0.75rem 2.5rem', border: '1px solid #dbeafe', borderRadius: '0.375rem', fontSize: '1rem', width: '100%', transition: 'border-color 0.3s, box-shadow 0.3s' }}
              onFocus={(e) => { e.target.style.borderColor = '#3b82f6'; e.target.style.boxShadow = '0 0 5px rgba(59, 130, 246, 0.3)'; }}
              onBlur={(e) => { e.target.style.borderColor = '#dbeafe'; e.target.style.boxShadow = 'none'; }}
              required
              disabled={loading}
            />
          </div>
        )}

        <button
          type='submit'
          disabled={loading}
          style={{ padding: '0.75rem', backgroundColor: loading ? '#6b7280' : '#3b82f6', color: '#ffffff', border: 'none', borderRadius: '0.375rem', fontSize: '1rem', fontWeight: '500', cursor: loading ? 'not-allowed' : 'pointer', transition: 'background-color 0.3s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
          onMouseOver={(e) => { if (!loading) e.target.style.backgroundColor = '#2563eb'; }}
          onMouseOut={(e) => { if (!loading) e.target.style.backgroundColor = '#3b82f6'; }}
        >
          {loading ? <svg style={{ width: '1rem', height: '1rem', animation: 'spin 1s linear infinite' }} fill='none' stroke='currentColor' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z' /></svg> : (isSignup ? 'Sign Up' : 'Login')}
        </button>

        <Link
          to='/'
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textAlign: 'center', fontSize: '0.875rem', color: '#ffffff', textDecoration: 'none', backgroundColor: '#ef4444', padding: '0.5rem', borderRadius: '0.375rem', transition: 'background-color 0.3s', marginTop: '1rem' }}
          onMouseOver={(e) => { e.target.style.backgroundColor = '#dc2626'; }}
          onMouseOut={(e) => { e.target.style.backgroundColor = '#ef4444'; }}
        >
          <ArrowLeft style={{ width: '1rem', height: '1rem' }} />
          Back to Homepage
        </Link>
      </form>
    );
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #e6f3ff, #ffffff, #cffafe)',
        fontFamily: '"Poppins", sans-serif',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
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
            {showOtpForm ? 'Verify OTP' : (isSignup ? 'Hospital Signup' : 'Hospital Login')}
          </h2>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: '#fee2e2',
              color: '#991b1b',
              padding: '0.75rem',
              borderRadius: '0.375rem',
              textAlign: 'center',
              marginBottom: '1rem',
            }}
          >
            {error}
          </div>
        )}

        {renderForm()}

        {!showOtpForm && (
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
              onClick={toggleMode}
              style={{
                color: '#3b82f6',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'color 0.3s',
              }}
              onMouseOver={(e) => { e.target.style.color = '#2563eb'; }}
              onMouseOut={(e) => { e.target.style.color = '#3b82f6'; }}
            >
              {isSignup ? 'Login' : 'Sign Up'}
            </span>
          </p>
        )}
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
