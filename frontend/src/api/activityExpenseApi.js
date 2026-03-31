import axios from 'axios';

export const activityExpenseApi = {
  getSummary: async (month) => {
    const params = month ? { month } : {};
    const res = await axios.get('/api/activity-expense/summary', { params });
    return res.data;
  },

  submitExpenses: async (submitRequest) => {
    const res = await axios.post('/api/activity-expense/submit', submitRequest, {
      responseType: 'blob',
    });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    const cd = res.headers['content-disposition'] || '';
    const match = cd.match(/filename\*=UTF-8''(.+)/);
    a.download = match ? decodeURIComponent(match[1]) : 'PM활동비.xlsx';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  sendViaOutlook: async (submitRequest) => {
    const res = await axios.post('/api/activity-expense/send-outlook', submitRequest);
    return res.data;
  },

  sendEmail: async (submitRequest) => {
    const res = await axios.post('/api/activity-expense/send-email', submitRequest);
    return res.data;
  },
};
