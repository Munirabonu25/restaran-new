import { TokenService } from '@/services/token.service';
import { useAuthStore } from '@/store/modules/auth';

const checkPermission = url => {
  if (!import.meta.env.VITE_CHECK_PERM) {
    return true
  }

  const authStore = useAuthStore();

  const permissions = authStore.permissions

  if (typeof url !== 'string') {
    return Boolean(url.find(perm => permissions.includes(perm)))
  }

  return permissions?.includes(url)
}

export { checkPermission }
