import axios from 'axios'

const eImzoApi = axios.create({ baseURL: '/imzo', withCredentials: false })

const EImzoService = {
  mobileAuth() {
    return eImzoApi.post(`/api/auth/MobileAuth`);
  },
  mobileSign: () => {
    return eImzoApi.post(`/api/auth/MobileSign`);
  },
  mobileStatus(params) {
    return eImzoApi.post(`/api/auth/MobileStatus`, {}, { params });
  },
};

export { eImzoApi, EImzoService }
