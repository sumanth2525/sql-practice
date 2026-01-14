import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Questions API
export const questionsApi = {
  getAll: (filters = {}) => api.get('/questions', { params: filters }),
  getById: (id) => api.get(`/questions/${id}`),
  generate: (data) => api.post('/questions/generate', data),
  run: (id, query) => api.post(`/questions/${id}/run`, { query }),
  submit: (id, query, userId) => api.post(`/questions/${id}/submit`, { query, userId }),
  getHint: (id) => api.get(`/questions/${id}/hint`),
  explain: (id, query) => api.post(`/questions/${id}/explain`, { query }),
  getTopics: (filters = {}) => api.get('/questions/topics/list', { params: filters }),
  getRandomTopic: (difficulty) => api.get('/questions/topics/random', { params: { difficulty } })
};

// Users API
export const usersApi = {
  create: (email, name) => api.post('/users', { email, name }),
  getStats: (id) => api.get(`/users/${id}/stats`)
};

export default api;

