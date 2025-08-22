import api from '@/services/api.service';

const UserService = {
  get: id => {
    return api.get(`/api/user/get/${id}`);
  },
  list: payload => {
    return api.post('/api/user/list', payload);
  },
  create: payload => {
    return api.post('/api/user/create', payload);
  },
  update: payload => {
    return api.put('/api/user/update', payload);
  },
  delete: id => {
    return api.delete(`/api/user/delete/${id}`);
  }
};

export { UserService };
