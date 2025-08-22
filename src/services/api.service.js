import axios from 'axios';
import { TokenService } from '@/services/token.service';
import { useAuthStore } from '@/store/modules/auth';
import { getServiceBaseURL } from '@/utils/service';

const isHttpProxy = import.meta.env.DEV && import.meta.env.VITE_HTTP_PROXY === 'Y';
const { baseURL } = getServiceBaseURL(import.meta.env, isHttpProxy);

const api = axios.create({
  // timeout: 10000,
  baseURL
  // withCredentials: true,
  // validateStatus: status => status !== 401 && status <= 500,
});

api.interceptors.request.use(config => {
  const locale = TokenService.getLocale();

  config.headers.set('accept-language', locale?.toUpperCase(), true);

  if (useAuthStore().accessToken) {
    config.headers.set('Authorization', `Bearer ${useAuthStore().accessToken}`, true);
  }

  return config;
});

api.interceptors.response.use(
  response => {
    // const permissions = response.data?.permissions ?? {}

    return response;
  },
  error => {
    if (import.meta.env.DEV) {
      if (error.response?.headers?.['content-type']?.includes('application/json')) {
        const message = JSON.stringify(error.response.data, null, 3)
          .replace(/"(.+)":/g, '$1:')
          .replace(/:\s"(.+)"$/gm, ": '$1'");

        // eslint-disable-next-line no-console
        console.info(message);
      }
    }

    // toast.error(error.response?.data?.message)

    if (error.request?.status === 401 || error.request?.status === 403) {
      // auth().logout();

      const authStore = useAuthStore();

      authStore.resetStore();
    }

    return Promise.reject(error);
  }
);

export { api as default };
