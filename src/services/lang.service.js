import api from './api.service';

const LangService = {
  getMessages() {
    return api.get(`/api/language/list-all`);
  },
  get: id => {
    return api.get(`/api/language/get/${id}`);
  },
  list(body) {
    return api.post(`/api/language/list`, body);
  },
  update(data) {
    return api.post(`/api/language/update`, data);
  },
  create(data) {
    return api.post(`/api/language/create`, data);
  },
  delete(id) {
    return api.delete(`/api/language/delete/${id}`);
  },
  getByCode(code) {
    return api.get(`/api/language/get-by-code?code=${code}`);
  }
};

export { LangService };
