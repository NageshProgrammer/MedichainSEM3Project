import axios from 'axios';

const API_URL = 'http://localhost:5000/api/auth';

// Login function
export async function login({ username, password }) {
  try {
    const res = await axios.post(`${API_URL}/login`, { username, password });
    return res.data; // { token, user: { username, role, id } }
  } catch (error) {
    console.error('Login error:', error.response?.data || error.message);
    throw error;
  }
}

// Register function (if backend has /register)
export async function register(payload) {
  try {
    const res = await axios.post(`${API_URL}/register`, payload);
    return res.data;
  } catch (error) {
    console.error('Register error:', error.response?.data || error.message);
    throw error;
  }
}
