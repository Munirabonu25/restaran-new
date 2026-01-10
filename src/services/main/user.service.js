import api from '@/services/api.service';

const UserService = {
  get: id => {
    return api.get(`/user/get/${id}`);
  },
  list: payload => {
    return api.post('/user/list', payload);
  },
  create: payload => {
    return api.post('/user/create', payload);
  },
  update: payload => {
    return api.put('/user/update', payload);
  },
  delete: id => {
    return api.delete(`/user/delete/${id}`);
  },
  setDepartmentAccess: (id, payload) => {
    return api.post(`/user/set-department-access/${id}`, payload);
  }
};

export { UserService };
