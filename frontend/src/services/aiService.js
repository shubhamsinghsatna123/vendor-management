import aiAPI from './aiApi';

const aiService = {
  parseResume: async (file, onUploadProgress) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await aiAPI.post('/api/v1/resume/parse', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onUploadProgress && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onUploadProgress(percentCompleted);
        }
      },
    });
    return response.data;
  },

  generateJD: async (data) => {
    const response = await aiAPI.post('/api/v1/job/generate', data);
    return response.data;
  },

  improveJD: async (data) => {
    const response = await aiAPI.post('/api/v1/job/improve', data);
    return response.data;
  },

  extractSkills: async (data) => {
    const response = await aiAPI.post('/api/v1/skills/extract', data);
    return response.data;
  },
};

export default aiService;
