import API from './api';

const jobService = {
  createJob: async (data) => {
    const response = await API.post('/api/jobs', data);
    return response.data;
  },

  getJob: async (jobCode) => {
    const response = await API.get(`/api/jobs/${jobCode}`);
    return response.data;
  },

  getAllJobs: async () => {
    const response = await API.get('/api/jobs');
    return response.data;
  },

  getMyJobs: async () => {
    const response = await API.get('/api/jobs/my');
    return response.data;
  },

  publishJob: async (jobCode) => {
    const response = await API.patch(`/api/jobs/${jobCode}/publish`);
    return response.data;
  },

  updateJob: async (jobCode, data) => {
    const response = await API.put(`/api/jobs/${jobCode}`, data);
    return response.data;
  },

  deleteJob: async (jobCode) => {
    const response = await API.delete(`/api/jobs/${jobCode}`);
    return response.data;
  },

  closeJob: async (jobCode) => {
    const response = await API.patch(`/api/jobs/${jobCode}/close`);
    return response.data;
  },

  getSubmissionsByJob: async (jobCode) => {
    const response = await API.get(`/api/submissions/job/${jobCode}`);
    return response.data;
  },

  uploadSubmission: async (file, jobCode, vendorId, resumeCode) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('jobCode', jobCode);
    formData.append('vendorId', vendorId);
    formData.append('resumeCode', resumeCode);

    const response = await API.post('/api/submissions/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getSubmission: async (submissionCode) => {
    const response = await API.get(`/api/submissions/${submissionCode}`);
    return response.data;
  },

  getSubmissionsByVendor: async (vendorId) => {
    const response = await API.get(`/api/submissions/vendor/${vendorId}`);
    return response.data;
  },
};

export default jobService;
