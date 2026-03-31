import axios from 'axios';

export const personApi = {
  getAll: () => axios.get('/api/persons'),
  getById: (id) => axios.get(`/api/persons/${id}`),
  updateDepartureStatus: (id, data) => axios.put(`/api/persons/${id}/departure-status`, data),
};

export const milestoneApi = {
  init: (data) => axios.post('/api/persons/init', data),
  fromEmail: (data) => axios.post('/api/persons/from-email', data),
  parseEmail: (personId, emailContent, milestone = 1) =>
    axios.post(`/api/persons/${personId}/milestone/${milestone}/parse-email`, { email_content: emailContent }),

  updateM1S1: (personId, data) => axios.post(`/api/persons/${personId}/milestone/1/step/1`, data),
  updateM1S2: (personId, data) => axios.post(`/api/persons/${personId}/milestone/1/step/2`, data),
  updateM2S1: (personId, data) => axios.post(`/api/persons/${personId}/milestone/2/step/1`, data),
  updateM2S2: (personId, data) => axios.post(`/api/persons/${personId}/milestone/2/step/2`, data),
  updateM2S3: (personId, data) => axios.post(`/api/persons/${personId}/milestone/2/step/3`, data),
  sendNotification: (personId, data) => axios.post(`/api/persons/${personId}/notification`, data),
  updateM3S1: (personId, data) => axios.post(`/api/persons/${personId}/milestone/3/step/1`, data),
  updateM3S2: (personId, data) => axios.post(`/api/persons/${personId}/milestone/3/step/2`, data),
  updateM3S3: (personId, data) => axios.post(`/api/persons/${personId}/milestone/3/step/3`, data),
};

export const pendingEmailApi = {
  getPending: () => axios.get('/api/m1/pending-emails'),
  confirm: (id) => axios.post(`/api/m1/confirm-email/${id}`),
  reject: (id) => axios.delete(`/api/m1/pending-emails/${id}`),
  submit: (data) => axios.post('/api/m1/incoming-email', data),
};
