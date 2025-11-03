import api from './api.service';

const AuthService = {
  login: payload => {
    return api.post('/auth/login', payload);
  },
  authMe: () => {
    return api.get('/auth/me');
  }
};

export { AuthService };
