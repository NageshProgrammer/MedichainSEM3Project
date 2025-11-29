import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function AdminHospital() {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [blockchainId, setBlockchainId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const perPage = 10;
  const navigate = useNavigate();

  useEffect(() => { loadHospitals(); }, []);

  const loadHospitals = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await API.get('/hospital', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.data && Array.isArray(res.data)) {
        setItems(res.data);
      } else {
        setItems([]);
      }
    } catch (err) {
      console.error('Error fetching hospitals:', err);
      setError('Failed to load hospitals');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this hospital?')) {
      try {
        await API.delete(`/hospital/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        loadHospitals();
      } catch (err) {
        console.error(err);
        setError('Failed to delete hospital');
      }
    }
  };

  const handleView = async (id) => {
    try {
      setLoading(true);
      setError('');
      const res = await API.get(`/hospital/${id}/patients`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setSelectedHospital(res.data);
    } catch (err) {
      console.error(err);
      setError('Failed to load patients');
    } finally {
      setLoading(false);
    }
  };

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

  const filtered = items.filter(it => (it.hospitalName || '').toLowerCase().includes(query.toLowerCase()));
  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const pageItems = filtered.slice((page-1)*perPage, page*perPage);

  return (
    <div style={{
      padding: '24px',
      backgroundColor: '#f9fafb',
      minHeight: '100vh',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif"
    }}>
      <h1 style={{
        fontSize: '24px',
        fontWeight: '600',
        color: '#1a1a1a',
        marginBottom: '16px'
      }}>Hospitals</h1>

      {error && (
        <div style={{
          padding: '12px',
          backgroundColor: '#fee2e2',
          color: '#dc2626',
          borderRadius: '6px',
          marginBottom: '16px'
        }}>{error}</div>
      )}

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
            width: '250px',
            transition: 'border-color 0.2s'
          }}
        />
        <button
          onClick={handleLogout}
          style={{
            padding: '12px 16px',
            fontSize: '16px',
            fontWeight: '500',
            backgroundColor: '#dc2626',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            transition: 'background-color 0.2s'
          }}
        >Logout</button>
      </div>

      <div style={{
        padding: '24px',
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        marginBottom: '24px'
      }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '14px'
        }}>
          <thead>
            <tr>
              <th style={{
                padding: '12px',
                backgroundColor: '#f3f4f6',
                borderBottom: '1px solid #d1d5db',
                textAlign: 'left',
                fontWeight: '600',
                color: '#1a1a1a'
              }}>Name</th>
              <th style={{
                padding: '12px',
                backgroundColor: '#f3f4f6',
                borderBottom: '1px solid #d1d5db',
                textAlign: 'left',
                fontWeight: '600',
                color: '#1a1a1a'
              }}>Registration </th>
              <th style={{
                padding: '12px',
                backgroundColor: '#f3f4f6',
                borderBottom: '1px solid #d1d5db',
                textAlign: 'left',
                fontWeight: '600',
                color: '#1a1a1a'
              }}>Email</th>
              <th style={{
                padding: '12px',
                backgroundColor: '#f3f4f6',
                borderBottom: '1px solid #d1d5db',
                textAlign: 'left',
                fontWeight: '600',
                color: '#1a1a1a'
              }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" style={{
                  padding: '12px',
                  textAlign: 'center',
                  color: '#6b7280'
                }}>Loading...</td>
              </tr>
            ) : pageItems.length > 0 ? (
              pageItems.map(it => (
                <tr key={it._id || it.id}>
                  <td style={{ padding: '12px', borderBottom: '1px solid #d1d5db', color: '#374151' }}>{it.hospitalName}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #d1d5db', color: '#374151' }}>{it.registrationNumber}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #d1d5db', color: '#374151' }}>{it.contactEmail}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #d1d5db' }}>
                    <button
                      onClick={() => handleView(it._id)}
                      style={{
                        padding: '8px 12px',
                        fontSize: '14px',
                        fontWeight: '500',
                        backgroundColor: '#3b82f6',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        marginRight: '8px',
                        transition: 'background-color 0.2s'
                      }}
                    >View</button>
                    <button
                      onClick={() => handleDelete(it._id)}
                      style={{
                        padding: '8px 12px',
                        fontSize: '14px',
                        fontWeight: '500',
                        backgroundColor: '#dc2626',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        transition: 'background-color 0.2s'
                      }}
                    >Delete</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" style={{
                  padding: '12px',
                  textAlign: 'center',
                  color: '#6b7280'
                }}>No hospitals found</td>
              </tr>
            )}
          </tbody>
        </table>

        <div style={{
          marginTop: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          justifyContent: 'center'
        }}>
          <button
            onClick={() => setPage(p => Math.max(1, p-1))}
            disabled={page === 1 || loading}
            style={{
              padding: '8px 12px',
              fontSize: '14px',
              fontWeight: '500',
              backgroundColor: page === 1 ? '#d1d5db' : '#3b82f6',
              color: '#ffffff',
              border: 'none',
              borderRadius: '4px',
              cursor: page === 1 ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.2s'
            }}
          >Prev</button>
          <span style={{ color: '#1a1a1a', fontSize: '14px' }}>Page {page} of {pages}</span>
          <button
            onClick={() => setPage(p => Math.min(p+1, pages))}
            disabled={page === pages || loading}
            style={{
              padding: '8px 12px',
              fontSize: '14px',
              fontWeight: '500',
              backgroundColor: page === pages ? '#d1d5db' : '#3b82f6',
              color: '#ffffff',
              border: 'none',
              borderRadius: '4px',
              cursor: page === pages ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.2s'
            }}
          >Next</button>
        </div>
      </div>

      {selectedHospital && (
        <div style={{
          padding: '24px',
          backgroundColor: '#ffffff',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
          marginBottom: '24px'
        }}>
          <h2 style={{
            fontSize: '20px',
            fontWeight: '600',
            color: '#1a1a1a',
            marginBottom: '16px'
          }}>Patients Treated at {selectedHospital.hospitalName}</h2>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '14px'
          }}>
            <thead>
              <tr>
                <th style={{
                  padding: '12px',
                  backgroundColor: '#f3f4f6',
                  borderBottom: '1px solid #d1d5db',
                  textAlign: 'left',
                  fontWeight: '600',
                  color: '#1a1a1a'
                }}>Name</th>
                <th style={{
                  padding: '12px',
                  backgroundColor: '#f3f4f6',
                  borderBottom: '1px solid #d1d5db',
                  textAlign: 'left',
                  fontWeight: '600',
                  color: '#1a1a1a'
                }}>Age</th>
                <th style={{
                  padding: '12px',
                  backgroundColor: '#f3f4f6',
                  borderBottom: '1px solid #d1d5db',
                  textAlign: 'left',
                  fontWeight: '600',
                  color: '#1a1a1a'
                }}>Diagnosis</th>
                <th style={{
                  padding: '12px',
                  backgroundColor: '#f3f4f6',
                  borderBottom: '1px solid #d1d5db',
                  textAlign: 'left',
                  fontWeight: '600',
                  color: '#1a1a1a'
                }}>Date Admitted</th>
                <th style={{
                  padding: '12px',
                  backgroundColor: '#f3f4f6',
                  borderBottom: '1px solid #d1d5db',
                  textAlign: 'left',
                  fontWeight: '600',
                  color: '#1a1a1a'
                }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {selectedHospital.patients && selectedHospital.patients.length > 0 ? (
                selectedHospital.patients.map((patient, index) => (
                  <tr key={patient.id || index}>
                    <td style={{ padding: '12px', borderBottom: '1px solid #d1d5db', color: '#374151' }}>{patient.name}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #d1d5db', color: '#374151' }}>{patient.age}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #d1d5db', color: '#374151' }}>{patient.condition}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #d1d5db', color: '#374151' }}>{patient.dateAdmitted}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #d1d5db' }}>
                      <button
                        onClick={() => setSelectedPatient(patient)}
                        style={{
                          padding: '8px 12px',
                          fontSize: '14px',
                          fontWeight: '500',
                          backgroundColor: '#10b981',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          transition: 'background-color 0.2s'
                        }}
                      >Details</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{
                    padding: '12px',
                    textAlign: 'center',
                    color: '#6b7280'
                  }}>No patients found</td>
                </tr>
              )}
            </tbody>
          </table>
          <button
            onClick={() => setSelectedHospital(null)}
            style={{
              padding: '12px 16px',
              fontSize: '16px',
              fontWeight: '500',
              backgroundColor: '#6b7280',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              marginTop: '16px',
              transition: 'background-color 0.2s'
            }}
          >Close</button>
        </div>
      )}

      <div style={{
        padding: '24px',
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        marginBottom: '24px'
      }}>
        <h2 style={{
          fontSize: '20px',
          fontWeight: '600',
          color: '#1a1a1a',
          marginBottom: '16px'
        }}>Fetch Patient by Blockchain ID</h2>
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
              width: '250px',
              transition: 'border-color 0.2s'
            }}
          />
          <button
            onClick={handleFetchPatientByBlockchain}
            disabled={loading}
            style={{
              padding: '12px 16px',
              fontSize: '16px',
              fontWeight: '500',
              backgroundColor: loading ? '#d1d5db' : '#3b82f6',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.2s'
            }}
          >Fetch</button>
        </div>
      </div>

      {selectedPatient && (
        <div style={{
          padding: '24px',
          backgroundColor: '#ffffff',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
        }}>
          <h2 style={{
            fontSize: '20px',
            fontWeight: '600',
            color: '#1a1a1a',
            marginBottom: '16px'
          }}>Patient Details: {selectedPatient.name}</h2>
          <div style={{ display: 'grid', gap: '12px', marginBottom: '16px' }}>
            <div><strong>Blockchain ID:</strong> {selectedPatient.blockchainId}</div>
            <div><strong>Email:</strong> {selectedPatient.email}</div>
            <div><strong>Diagnosis:</strong> {selectedPatient.condition}</div>
            <div><strong>Last Updated:</strong> {new Date(selectedPatient.lastUpdated).toLocaleString()}</div>
          </div>
          <h3 style={{
            fontSize: '16px',
            fontWeight: '600',
            color: '#1a1a1a',
            marginBottom: '12px'
          }}>Medical History</h3>
          {selectedPatient.medicalHistory && selectedPatient.medicalHistory.length > 0 ? (
            <ul style={{ listStyle: 'disc', paddingLeft: '20px', marginBottom: '16px' }}>
              {selectedPatient.medicalHistory.map((record, index) => (
                <li key={index} style={{ color: '#374151', marginBottom: '8px' }}>
                  {record.type} on {record.date} by Dr. {record.doctor} at {record.provider} (Status: {record.status})
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: '#6b7280' }}>No medical history available</p>
          )}
          <h3 style={{
            fontSize: '16px',
            fontWeight: '600',
            color: '#1a1a1a',
            marginBottom: '12px'
          }}>Prescriptions</h3>
          {selectedPatient.prescriptions && selectedPatient.prescriptions.length > 0 ? (
            <ul style={{ listStyle: 'disc', paddingLeft: '20px', marginBottom: '16px' }}>
              {selectedPatient.prescriptions.map((prescription, index) => (
                <li key={index} style={{ color: '#374151', marginBottom: '8px' }}>
                  {prescription.medicine} - {prescription.dosage} (Prescribed by Dr. {prescription.doctor} on {prescription.date})
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: '#6b7280' }}>No prescriptions available</p>
          )}
          <button
            onClick={() => setSelectedPatient(null)}
            style={{
              padding: '12px 16px',
              fontSize: '16px',
              fontWeight: '500',
              backgroundColor: '#6b7280',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              transition: 'background-color 0.2s'
            }}
          >Close</button>
        </div>
      )}
    </div>
  );
}