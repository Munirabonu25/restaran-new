import api from './api.service';

const LangService = {
  getMessages() {
    return api.get(`/language/list-all`);
  },
  get: id => {
    return api.get(`/language/get/${id}`);
  },
  list(body) {
    return api.post(`/language/list`, body);
  },
  update(data) {
    return api.post(`/language/update`, data);
  },
  create(data) {
    return api.post(`/language/create`, data);
  },
  delete(id) {
    return api.delete(`/language/delete/${id}`);
  },
  getByCode(code) {
    return api.get(`/language/get-by-code?code=${code}`);
  }
};

export { LangService };
