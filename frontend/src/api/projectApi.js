import axios from 'axios';

const BASE = '/api/projects';

export const projectApi = {
  getAll: (status) => axios.get(BASE, { params: status ? { status } : undefined }),
  getById: (id) => axios.get(`${BASE}/${id}`),
  create: (data) => axios.post(BASE, data),
  update: (id, data) => axios.put(`${BASE}/${id}`, data),
  delete: (id) => axios.delete(`${BASE}/${id}`),
  addRisk: (id, data) => axios.post(`${BASE}/${id}/risks`, data),
};
