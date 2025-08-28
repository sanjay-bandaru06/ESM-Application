import axios from 'axios';

const API_BASE_URL = 'https://esm-backend-p334.onrender.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const login = async (role, userId, password) => {
  try {
    const response = await api.post('/auth/login', { role, userId, password });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Login failed' };
  }
};

export const changePassword = async (role, userId, currentPassword, newPassword) => {
  try {
    const response = await api.post('/auth/change-password', {
      role,
      userId,
      currentPassword,
      newPassword,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to change password' };
  }
};

export default api;