import api from '@/services/api.service';

const RoleService = {
  get: id => {
    return api.get(`/api/role/get/${id}`);
  },
  list: payload => {
    return api.post('/api/role/list', payload);
  },
  create: payload => {
    return api.post('/api/role/create', payload);
  },
  update: payload => {
    return api.put('/api/role/update', payload);
  },
  delete: id => {
    return api.delete(`/api/role/delete/${id}`);
  },
  permissionList: () => {
    return api.get('/api/permission/list');
  }
};

export { RoleService };
