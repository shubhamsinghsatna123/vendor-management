import API from './api';

const resumeService = {
  uploadResume: async (file, jobId, vendorId) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('jobId', jobId);
    formData.append('vendorId', vendorId);

    const response = await API.post('/api/resumes/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getResume: async (resumeCode) => {
    const response = await API.get(`/api/resumes/${resumeCode}`);
    return response.data;
  },

  getResumesByVendor: async (vendorId) => {
    const response = await API.get(`/api/resumes/vendor/${vendorId}`);
    return response.data;
  },

  getResumesByJob: async (jobId) => {
    const response = await API.get(`/api/resumes/job/${jobId}`);
    return response.data;
  },

  downloadResume: async (resumeCode) => {
    const response = await API.get(`/api/resumes/${resumeCode}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },
};

export default resumeService;
