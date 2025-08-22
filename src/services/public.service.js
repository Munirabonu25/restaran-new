import api from './api.service';

const PublicService = {
  verifyDocument: data => {
    return api.get(`/api/public/verify-document`, { params: data })
  },
};

export { PublicService };
