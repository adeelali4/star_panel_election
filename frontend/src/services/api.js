import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Get token from localStorage
    const user = localStorage.getItem('user');
    if (user) {
      const userData = JSON.parse(user);
      if (userData.token) {
        config.headers.Authorization = `Bearer ${userData.token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    // Check if response has the expected structure
    if (response.data && response.data.code === 0) {
      return response.data;
    }
    return response.data;
  },
  (error) => {
    // Handle errors
    if (error.response) {
      // Server responded with error
      const { status, data } = error.response;
      
      if (status === 401) {
        // Unauthorized - clear storage and redirect to login
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
      
      // Return error message from API
      const message = data?.message || error.message || 'Something went wrong';
      return Promise.reject(new Error(message));
    } else if (error.request) {
      // Request was made but no response
      return Promise.reject(new Error('No response from server'));
    } else {
      // Something else happened
      return Promise.reject(new Error(error.message || 'Request failed'));
    }
  }
);

export const authAPI = {
  login: async (email, password) => {
    const response = await apiClient.post('/api/auth/login', {
      email,
      password,
    });

    if (response.code !== 0) {
      throw new Error(response.message || 'Login failed');
    }

    return response.data;
  },
};

export const userAPI = {
  getAll: async () => {
    const response = await apiClient.get('/api/user/find');
    return response.data;
  },

  getById: async (id) => {
    const response = await apiClient.get(`/api/user/find/${id}`);
    return response.data;
  },

  create: async (userData) => {
    const response = await apiClient.post('/api/user/create', userData);
    return response.data;
  },

  update: async (id, userData) => {
    const response = await apiClient.put(`/api/user/update/${id}`, userData);
    return response.data;
  },

  delete: async (id) => {
    const response = await apiClient.delete(`/api/user/delete/${id}`);
    return response.data;
  },

  adminChangePassword: async (userId, newPassword) => {
    const response = await apiClient.put('/api/user/admin-change-password', {
      userId,
      newPassword,
    });
    return response.data;
  },

  changePassword: async (data) => {
    const response = await apiClient.put('/api/user/change-password', data);
    return response.data;
  },
};

export const roleAPI = {
  getAll: async () => {
    const response = await apiClient.get('/api/role/find');
    return response.data;
  },
};

export const wardAPI = {
  getAll: async () => {
    const response = await apiClient.get('/api/ward/find');
    return response.data;
  },

  getById: async (id) => {
    const response = await apiClient.get(`/api/ward/find/${id}`);
    return response.data;
  },

  create: async (wardData) => {
    const response = await apiClient.post('/api/ward/create', wardData);
    return response.data;
  },

  update: async (id, wardData) => {
    const response = await apiClient.put(`/api/ward/update/${id}`, wardData);
    return response.data;
  },

  delete: async (id) => {
    const response = await apiClient.delete(`/api/ward/delete/${id}`);
    return response.data;
  },
};

export const voterAPI = {
  getAll: async (filters = {}) => {
    const params = new URLSearchParams();
    
    if (filters.page) params.append('page', filters.page);
    if (filters.limit) params.append('limit', filters.limit);
    if (filters.wardId) params.append('wardId', filters.wardId);
    if (filters.gender) params.append('gender', filters.gender);
    if (filters.isPotentialVoter !== undefined) params.append('isPotentialVoter', filters.isPotentialVoter);
    if (filters.serialNumber) params.append('serialNumber', filters.serialNumber);
    if (filters.area) params.append('area', filters.area);
    if (filters.address) params.append('address', filters.address);
    if (filters.name) params.append('name', filters.name);
    if (filters.search) params.append('search', filters.search);
    
    const response = await apiClient.get(`/api/voter/paginated?${params.toString()}`);
    return response.data;
  },

  getById: async (id) => {
    const response = await apiClient.get(`/api/voter/find/${id}`);
    return response.data;
  },

  getByWard: async (wardId) => {
    const response = await apiClient.get(`/api/voter/ward/${wardId}`);
    return response.data;
  },

  getPotentialNotVotedByWard: async (wardId) => {
    const response = await apiClient.get(`/api/voter/potential-not-voted/ward/${wardId}`);
    return response.data;
  },

  create: async (voterData) => {
    const response = await apiClient.post('/api/voter/create', voterData);
    return response.data;
  },

  update: async (id, voterData) => {
    const response = await apiClient.put(`/api/voter/update/${id}`, voterData);
    return response.data;
  },

  delete: async (id) => {
    const response = await apiClient.delete(`/api/voter/delete/${id}`);
    return response.data;
  },

  uploadCSV: async (file, wardId) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('wardId', wardId);
    const response = await apiClient.post('/api/voter/upload-csv', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  updateCSV: async (file, wardId) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('wardId', wardId);
    const response = await apiClient.post('/api/voter/update-csv', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  deleteAll: async () => {
    const response = await apiClient.delete('/api/voter/delete-all');
    return response.data;
  },
};

export const voterCastAPI = {
  getDetailedStats: async (wardId) => {
    const params = wardId ? `?wardId=${wardId}` : '';
    const response = await apiClient.get(`/api/voter-cast/detailed-stats${params}`);
    return response.data;
  },

  markVote: async (data) => {
    const response = await apiClient.post('/api/voter-cast/mark', data);
    return response.data;
  },

  getMyCastedVoters: async () => {
    const response = await apiClient.get('/api/voter-cast/my-casted-voters');
    return response.data;
  },

  deleteAll: async () => {
    const response = await apiClient.delete('/api/voter-cast/delete-all');
    return response.data;
  },
};

export default apiClient;
