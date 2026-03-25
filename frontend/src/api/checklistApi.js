import axios from 'axios';

export const checklistApi = {
  getTemplate: () => axios.get('/api/checklist/template'),
  getProjectChecklist: (projectId) => axios.get(`/api/projects/${projectId}/checklist`),
  saveAnswers: (projectId, answers) => axios.put(`/api/projects/${projectId}/checklist/answers`, { answers }),
  getProgress: (projectId) => axios.get(`/api/projects/${projectId}/checklist/progress`),
};
