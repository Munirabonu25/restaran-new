import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { defineStore } from 'pinia';
import { useLoading } from '@sa/hooks';
import { TokenService } from '@/services/token.service';
import { AuthService } from '@/services/auth.service';
import { useRouterPush } from '@/hooks/common/router';
import { SetupStoreId } from '@/enum';
import { $t } from '@/locales';
import { useRouteStore } from '../route';
import { useTabStore } from '../tab';

export const useAuthStore = defineStore(SetupStoreId.Auth, () => {
  const routeStore = useRouteStore();
  const authStore = useAuthStore();
  const tabStore = useTabStore();
  const route = useRoute();

  const { loading: loginLoading, startLoading, endLoading } = useLoading();
  const { toLogin, redirectFromLogin } = useRouterPush(false);

  const permissions = ref(TokenService.getPermissions() || []);
  const accessToken = ref(TokenService.getToken() || '');
  const userInfo = ref(TokenService.getUserInfo());

  /** Is login */
  const isLogin = computed(() => Boolean(accessToken.value));

  /** Reset auth store */
  async function resetStore() {
    if (userInfo.value?.id) {
      TokenService.setLastLoginUserId(userInfo.value?.id);
    }

    TokenService.removeToken();
    // TokenService.removeCashBox();
    TokenService.removeUserInfo();
    TokenService.removePermissions();
    TokenService.removeRefreshToken();

    userInfo.value = null;
    permissions.value = [];
    accessToken.value = '';

    authStore.$reset();

    if (!route.meta.constant) {
      await toLogin();
    }

    tabStore.cacheTabs();
    routeStore.resetStore();
  }

  /**
   * Check if current login user is different from previous login user If different, clear all tabs
   *
   * @returns {boolean} Whether to clear all tabs
   */
  function checkTabClear() {
    if (!userInfo.value?.id) {
      return false;
    }

    const lastLoginUserId = TokenService.getLastLoginUserId();

    // Clear all tabs if current user is different from previous user
    if (!lastLoginUserId || lastLoginUserId !== userInfo.value?.id) {
      TokenService.removeGlobalTabs();
      tabStore.clearTabs();

      TokenService.removeLastLoginUserId();
      return true;
    }

    TokenService.removeLastLoginUserId();
    return false;
  }

  const loginSuccess = (data, withToken = true) => {
    userInfo.value = { id: data?.id, username: data.username };

    permissions.value = data.permissions;

    TokenService.setUserInfo(userInfo.value);
    TokenService.setPermissions(data.permissions);
    TokenService.setDepartmentId(data.departmentId);

    if (withToken) {
      accessToken.value = data.token;
      TokenService.setToken(data.token);
    }
  };

  const login = async (payload, redirect = true) => {
    try {
      startLoading();

      const { data: response } = await AuthService.login(payload);

      loginSuccess(response.data);

      const isClear = checkTabClear();
      let needRedirect = redirect;

      if (isClear) {
        // If the tab needs to be cleared,it means we don't need to redirect.
        needRedirect = false;
      }

      await redirectFromLogin(needRedirect);

      window.$notification?.success({
        title: $t('page.login.common.loginSuccess'),
        content: $t('page.login.common.welcomeBack', { userName: userInfo.userName }),
        duration: 4500
      });
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log(error);

      window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
    } finally {
      endLoading();
    }
  };

  const authMe = async () => {
    try {
      const { data: response } = await AuthService.authMe();

      loginSuccess(response.data, false);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log(error);

      window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
    }
  };

  return {
    login,
    authMe,
    isLogin,
    userInfo,
    resetStore,
    permissions,
    accessToken,
    loginLoading,
  };
});
