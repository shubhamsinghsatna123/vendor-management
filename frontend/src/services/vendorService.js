import API from './api';

const vendorService = {
  createVendor: async (data) => {
    const response = await API.post('/api/vendors', data);
    return response.data;
  },

  getVendors: async (page = 0, size = 10, sortBy = 'id', direction = 'desc') => {
    const response = await API.get('/api/vendors', {
      params: { page, size, sortBy, direction },
    });
    return response.data;
  },

  getVendor: async (id) => {
    const response = await API.get(`/api/vendors/${id}`);
    return response.data;
  },

  updateVendor: async (id, data) => {
    const response = await API.put(`/api/vendors/${id}`, data);
    return response.data;
  },

  deleteVendor: async (id) => {
    const response = await API.delete(`/api/vendors/${id}`);
    return response.data;
  },

  activateVendor: async (id) => {
    const response = await API.patch(`/api/vendors/${id}/activate`);
    return response.data;
  },

  deactivateVendor: async (id) => {
    const response = await API.patch(`/api/vendors/${id}/deactivate`);
    return response.data;
  },

  searchVendors: async (query, page = 0, size = 10, sortBy = 'id', direction = 'desc') => {
    const response = await API.get('/api/vendors/search', {
      params: { query, page, size, sortBy, direction },
    });
    return response.data;
  },
};

export default vendorService;
