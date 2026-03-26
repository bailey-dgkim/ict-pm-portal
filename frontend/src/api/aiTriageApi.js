import axios from 'axios';

const BASE = '/api/ai-triage';

export const aiTriageApi = {
  getAll: (params) => axios.get(BASE, { params }),
  getById: (id) => axios.get(`${BASE}/${id}`),
  createDraft: (data) => axios.post(`${BASE}/draft`, data),
  updateDraft: (id, data) => axios.put(`${BASE}/draft/${id}`, data),
  submit: (id) => axios.post(`${BASE}/submit/${id}`),
};
