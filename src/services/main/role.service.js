import api from '@/services/api.service';

const RoleService = {
  get: id => {
    return api.get('/role/get/${id}`);
  },
  list: payload => {
    return api.post('/role/list', payload);
  },
  create: payload => {
    return api.post('/role/create', payload);
  },
  update: payload => {
    return api.put('/role/update', payload);
  },
  delete: id => {
    return api.delete('/role/delete/${id}`);
  },
  permissionList: () => {
    return api.get('/permission/list');
  }
};

export { RoleService };
