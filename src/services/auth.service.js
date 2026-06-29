import api from './api.service';

const AuthService = {
  login: payload => {
    return api.post('/auth-payload?lang=uz', payload);
  },
  authMe: () => {
    return api.get('/auth/me');
  }
};

export { AuthService };
