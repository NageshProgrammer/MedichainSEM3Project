import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function AdminInsurance() {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selectedInsurance, setSelectedInsurance] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [blockchainId, setBlockchainId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const perPage = 10;
  const navigate = useNavigate();

  useEffect(() => { loadInsurances(); }, []);

  // 🔹 Load all insurances
  const loadInsurances = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await API.get('/insurance', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.data && Array.isArray(res.data)) {
        setItems(res.data);
      } else {
        setItems([]);
      }
    } catch (err) {
      console.error('Error fetching insurances:', err);
      setError('Failed to load insurances');
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Delete insurance
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this insurance?')) {
      try {
        await API.delete(`/insurance/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        loadInsurances();
      } catch (err) {
        console.error(err);
        setError('Failed to delete insurance');
      }
    }
  };

  // 🔹 View patients under insurance
  const handleView = async (id) => {
    try {
      setLoading(true);
      setError('');
      const res = await API.get(`/insurance/${id}/patients`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setSelectedInsurance(res.data); // { insuranceName, patients }
      setSelectedPatient(null);
    } catch (err) {
      console.error(err);
      setError('Failed to load patients');
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Fetch patient by blockchain ID
  const handleFetchPatientByBlockchain = async () => {
    if (!blockchainId) {
      setError('Blockchain ID is required');
      return;
    }
    try {
      setLoading(true);
      setError('');
      const res = await API.get(`/patient/blockchain/${blockchainId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setSelectedPatient(res.data.patient);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to fetch patient data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  // 🔹 Filtering + pagination
  const filtered = items.filter(it =>
    (it.companyName || '').toLowerCase().includes(query.toLowerCase())
  );
  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const pageItems = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div style={{
      padding: '24px',
      backgroundColor: '#f9fafb',
      minHeight: '100vh',
      fontFamily: "'Inter', sans-serif"
    }}>
      <h1 style={{
        fontSize: '24px',
        fontWeight: '600',
        color: '#1a1a1a',
        marginBottom: '16px'
      }}>Insurance Companies</h1>

      {error && (
        <div style={{
          padding: '12px',
          backgroundColor: '#fee2e2',
          color: '#dc2626',
          borderRadius: '6px',
          marginBottom: '16px'
        }}>{error}</div>
      )}

      {/* 🔹 Top controls */}
      <div style={{
        marginBottom: '16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '16px',
        flexWrap: 'wrap'
      }}>
        <input
          placeholder="Search by name"
          value={query}
          onChange={e => { setQuery(e.target.value); setPage(1); }}
          style={{
            padding: '12px',
            fontSize: '16px',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            outline: 'none',
            width: '250px'
          }}
        />
        <button
          onClick={handleLogout}
          style={{
            padding: '12px 16px',
            fontSize: '16px',
            fontWeight: '500',
            backgroundColor: '#dc2626',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >Logout</button>
      </div>

      {/* 🔹 Insurance list */}
      <div style={{
        padding: '24px',
        backgroundColor: '#fff',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        marginBottom: '24px'
      }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '14px'
        }}>
          <thead>
            <tr>
              {['Company', 'Registration #', 'Email', 'Actions'].map((h, i) => (
                <th key={i} style={{
                  padding: '12px',
                  backgroundColor: '#f3f4f6',
                  borderBottom: '1px solid #d1d5db',
                  textAlign: 'left',
                  fontWeight: '600',
                  color: '#1a1a1a'
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="4" style={{ textAlign: 'center', padding: '12px', color: '#6b7280' }}>Loading...</td></tr>
            ) : pageItems.length > 0 ? (
              pageItems.map(it => (
                <tr key={it._id}>
                  <td style={{ padding: '12px', borderBottom: '1px solid #d1d5db' }}>{it.companyName}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #d1d5db' }}>{it.registrationNumber}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #d1d5db' }}>{it.contactEmail}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #d1d5db' }}>
                    <button
                      onClick={() => handleView(it._id)}
                      style={{
                        padding: '8px 12px',
                        fontSize: '14px',
                        backgroundColor: '#3b82f6',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '4px',
                        marginRight: '8px',
                        cursor: 'pointer'
                      }}
                    >View Patients</button>
                    <button
                      onClick={() => handleDelete(it._id)}
                      style={{
                        padding: '8px 12px',
                        fontSize: '14px',
                        backgroundColor: '#dc2626',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >Delete</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="4" style={{ textAlign: 'center', padding: '12px', color: '#6b7280' }}>No insurances found</td></tr>
            )}
          </tbody>
        </table>

        {/* Pagination */}
        <div style={{
          marginTop: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          justifyContent: 'center'
        }}>
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1 || loading}
            style={{
              padding: '8px 12px',
              backgroundColor: page === 1 ? '#d1d5db' : '#3b82f6',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: page === 1 ? 'not-allowed' : 'pointer'
            }}
          >Prev</button>
          <span style={{ color: '#1a1a1a', fontSize: '14px' }}>Page {page} of {pages}</span>
          <button
            onClick={() => setPage(p => Math.min(p + 1, pages))}
            disabled={page === pages || loading}
            style={{
              padding: '8px 12px',
              backgroundColor: page === pages ? '#d1d5db' : '#3b82f6',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: page === pages ? 'not-allowed' : 'pointer'
            }}
          >Next</button>
        </div>
      </div>

      {/* 🔹 Patients under insurance */}
      {selectedInsurance && (
        <div style={{
          padding: '24px',
          backgroundColor: '#fff',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          marginBottom: '24px'
        }}>
          <h2 style={{
            fontSize: '20px',
            fontWeight: '600',
            marginBottom: '16px',
            color: '#1a1a1a'
          }}>Patients Covered by {selectedInsurance.insuranceName}</h2>

          {selectedInsurance.patients?.length > 0 ? (
            selectedInsurance.patients.map((p, i) => (
              <div key={p.id || i} style={{
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                padding: '16px',
                marginBottom: '20px'
              }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px' }}>{p.name}</h3>
                <div><strong>Email:</strong> {p.email}</div>
                <div><strong>Blockchain ID:</strong> {p.blockchainId}</div>
                <div><strong>Diagnosis:</strong> {p.condition}</div>
                <div><strong>Insurance:</strong> {p.insurance?.companyName || 'N/A'}</div>
                <button
                  onClick={() => setSelectedPatient(p)}
                  style={{
                    marginTop: '12px',
                    padding: '8px 12px',
                    backgroundColor: '#10b981',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >Details</button>
              </div>
            ))
          ) : (
            <p style={{ color: '#6b7280' }}>No patients found</p>
          )}

          <button
            onClick={() => setSelectedInsurance(null)}
            style={{
              marginTop: '16px',
              padding: '12px 16px',
              backgroundColor: '#6b7280',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >Close</button>
        </div>
      )}

      {/* 🔹 Blockchain ID Search */}
      <div style={{
        padding: '24px',
        backgroundColor: '#fff',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        marginBottom: '24px'
      }}>
        <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '12px' }}>Fetch Patient by Blockchain ID</h2>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <input
            placeholder="Blockchain ID"
            value={blockchainId}
            onChange={e => setBlockchainId(e.target.value)}
            style={{
              padding: '12px',
              fontSize: '16px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              outline: 'none',
              width: '250px'
            }}
          />
          <button
            onClick={handleFetchPatientByBlockchain}
            disabled={loading}
            style={{
              padding: '12px 16px',
              backgroundColor: loading ? '#d1d5db' : '#3b82f6',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >Fetch</button>
        </div>
      </div>

      {/* 🔹 Selected patient full details */}
      {selectedPatient && (
        <div style={{
          padding: '24px',
          backgroundColor: '#fff',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '16px' }}>
            Patient Details: {selectedPatient.name}
          </h2>
          <div style={{ display: 'grid', gap: '8px', marginBottom: '16px' }}>
            <div><strong>Blockchain ID:</strong> {selectedPatient.blockchainId}</div>
            <div><strong>Email:</strong> {selectedPatient.email}</div>
            <div><strong>Diagnosis:</strong> {selectedPatient.condition}</div>
            <div><strong>Insurance:</strong> {selectedPatient.insurance?.companyName || 'N/A'}</div>
            <div><strong>Last Updated:</strong> {selectedPatient.lastUpdated ? new Date(selectedPatient.lastUpdated).toLocaleString() : 'N/A'}</div>
          </div>

          {/* Insurance Info */}
          {selectedPatient.insuranceInfo && (
            <div style={{ marginBottom: '16px' }}>
              <h3 style={{ fontWeight: '600', marginBottom: '8px' }}>Insurance Info</h3>
              <div><strong>Policy Number:</strong> {selectedPatient.insuranceInfo.policyNumber || 'N/A'}</div>
              <div><strong>Coverage:</strong> {selectedPatient.insuranceInfo.coverageDetails || 'N/A'}</div>
              <div><strong>Effective Date:</strong> {selectedPatient.insuranceInfo.effectiveDate ? new Date(selectedPatient.insuranceInfo.effectiveDate).toLocaleDateString() : 'N/A'}</div>
              <div><strong>Expiry Date:</strong> {selectedPatient.insuranceInfo.expiryDate ? new Date(selectedPatient.insuranceInfo.expiryDate).toLocaleDateString() : 'N/A'}</div>
              <div><strong>Claim Status:</strong> {selectedPatient.insuranceInfo.claimStatus || 'N/A'}</div>
            </div>
          )}

          {/* Claim History */}
          {selectedPatient.claimHistory && selectedPatient.claimHistory.length > 0 && (
            <div>
              <h3 style={{ fontWeight: '600', marginBottom: '8px' }}>Claim History</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr>
                    {['Date', 'Type', 'Provider', 'Doctor', 'Status', 'Amount'].map((h, i) => (
                      <th key={i} style={{
                        padding: '8px',
                        backgroundColor: '#f3f4f6',
                        borderBottom: '1px solid #d1d5db',
                        textAlign: 'left'
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {selectedPatient.claimHistory.map((c, i) => (
                    <tr key={i}>
                      <td style={{ padding: '8px', borderBottom: '1px solid #d1d5db' }}>{c.date ? new Date(c.date).toLocaleDateString() : 'N/A'}</td>
                      <td style={{ padding: '8px', borderBottom: '1px solid #d1d5db' }}>{c.type}</td>
                      <td style={{ padding: '8px', borderBottom: '1px solid #d1d5db' }}>{c.provider}</td>
                      <td style={{ padding: '8px', borderBottom: '1px solid #d1d5db' }}>{c.doctor || 'N/A'}</td>
                      <td style={{ padding: '8px', borderBottom: '1px solid #d1d5db' }}>{c.status}</td>
                      <td style={{ padding: '8px', borderBottom: '1px solid #d1d5db' }}>{c.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <button
            onClick={() => setSelectedPatient(null)}
            style={{
              marginTop: '16px',
              padding: '12px 16px',
              backgroundColor: '#6b7280',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >Close</button>
        </div>
      )}
    </div>
  );
}
