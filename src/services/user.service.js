import api from './api.service';

const UserService = {
  login: payload => {
    return api.post('/api/auth/login', payload);
  }
};

export { UserService };
