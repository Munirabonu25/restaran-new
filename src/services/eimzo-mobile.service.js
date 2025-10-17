import axios from 'axios'

const eImzoApi = axios.create({ baseURL: '/imzo', withCredentials: false })

const EImzoService = {
  mobileAuth() {
    return eImzoApi.post(`/auth/MobileAuth`);
  },
  mobileSign: () => {
    return eImzoApi.post(`/auth/MobileSign`);
  },
  mobileStatus(params) {
    return eImzoApi.post(`/auth/MobileStatus`, {}, { params });
  },
};

export { eImzoApi, EImzoService }
