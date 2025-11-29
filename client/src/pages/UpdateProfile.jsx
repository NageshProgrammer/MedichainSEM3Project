import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock, ArrowLeft } from 'lucide-react';

export default function UpdateProfile() {
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    dateOfBirth: '',
    age: '',
    mobile: '',
    email: '',
    bloodType: '',
    emergencyContact: '',
    address: '',
  });
  const [loading, setLoading] = useState(true);
  const [updateStatus, setUpdateStatus] = useState(null);
  const [updateError, setUpdateError] = useState(null);

  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        const token = localStorage.getItem("patientToken");
        if (!token) {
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

        if (!response.ok) {
          throw new Error("Failed to fetch patient data");
        }
        const data = await response.json();
        if (data.success) {
          setPatient(data.patient);
          setFormData({
            name: data.patient.name || '',
            dateOfBirth: data.patient.dateOfBirth || '',
            age: data.patient.age || '',
            mobile: data.patient.phone || '',
            email: data.patient.email || '',
            bloodType: data.patient.bloodType || '',
            emergencyContact: data.patient.emergencyContact || '',
            address: data.patient.address || '',
          });
        } else {
          throw new Error(data.message || "Failed to fetch patient data");
        }
      } catch (err) {
        console.error("Fetch profile error:", err);
        setUpdateError(err.message || "An error occurred while fetching data.");
      } finally {
        setLoading(false);
      }
    };
    fetchPatientData();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdateStatus(null);
    setUpdateError(null);

    const token = localStorage.getItem("patientToken");
    if (!token) {
      navigate("/patient/login");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/patient/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update profile.");
      }
      setUpdateStatus("Profile updated successfully!");
    } catch (err) {
      setUpdateError(err.message || "Failed to update profile.");
    }
  };

  const formInputStyle = {
    padding: '0.75rem',
    border: '1px solid #dbeafe',
    borderRadius: '0.375rem',
    fontSize: '1rem',
    outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    width: '100%',
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Update Personal Information</h1>
      <button 
        onClick={() => navigate('/patient/dashboard')} 
        style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', border: '1px solid #ccc', borderRadius: '0.375rem', cursor: 'pointer' , color: "black"}}
      >
        <ArrowLeft size={16} /> Back to Dashboard
      </button>

      {updateStatus && <div style={{ color: 'green', marginBottom: '1rem' }}>{updateStatus}</div>}
      {updateError && <div style={{ color: 'red', marginBottom: '1rem' }}>{updateError}</div>}
      
      {loading ? (
        <p>Loading profile data...</p>
      ) : (
        <form onSubmit={handleUpdate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ fontSize: '0.875rem' }}>Full Name</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} style={formInputStyle} />
          </div>
          <div>
            <label style={{ fontSize: '0.875rem' }}>Date of Birth</label>
            <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} style={formInputStyle} />
          </div>
          <div>
            <label style={{ fontSize: '0.875rem' }}>Age</label>
            <input type="number" name="age" value={formData.age} onChange={handleChange} style={formInputStyle} />
          </div>
          <div>
            <label style={{ fontSize: '0.875rem' }}>Mobile Number</label>
            <input type="tel" name="mobile" value={formData.mobile} onChange={handleChange} style={formInputStyle} disabled />
          </div>
          <div>
            <label style={{ fontSize: '0.875rem' }}>Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} style={formInputStyle} disabled />
          </div>
          <div>
            <label style={{ fontSize: '0.875rem' }}>Blood Type</label>
            <input type="text" name="bloodType" value={formData.bloodType} onChange={handleChange} style={formInputStyle} />
          </div>
          <div>
            <label style={{ fontSize: '0.875rem' }}>Emergency Contact</label>
            <input type="text" name="emergencyContact" value={formData.emergencyContact} onChange={handleChange} style={formInputStyle} />
          </div>
          <div>
            <label style={{ fontSize: '0.875rem' }}>Address</label>
            <input type="text" name="address" value={formData.address} onChange={handleChange} style={formInputStyle} />
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <button type="submit" style={{ ...formInputStyle, backgroundColor: '#3b82f6', color: 'white', cursor: 'pointer', border: 'none' }}>
              Update Profile
            </button>
          </div>
        </form>
      )}
    </div>
  );
}