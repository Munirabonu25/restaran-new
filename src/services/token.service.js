import { localStg } from '@/utils/storage';

const LAST_LOGIN_USER_ID_KEY = 'lastLoginUserId';
const DEPARTMENT_ID_KEY = 'departmentId';
const REFRESH_TOKEN_KEY = 'refreshToken';
const ZET_REPORT_ID_KEY = 'zetReportId';
const ACCES_TOKEN_KEY = 'accessToken';
const PERMISSIONS_KEY = 'permissions';
const GLOBAL_TABS_KEY = 'globalTabs';
const USER_INFO_KEY = 'userInfo';
const CASH_BOX_KEY = 'cashBox';
const LOCALE_KEY = 'locale';

/**
 * Manage the how Access Tokens are being stored and retreived from storage.
 *
 * Current implementation stores to localStorage. Local Storage should always be
 * accessed through this instace.
 **/
const TokenService = {
  removeRefreshToken() {
    localStg.remove(REFRESH_TOKEN_KEY);
  },
  getRefreshToken() {
    return localStg.get(REFRESH_TOKEN_KEY);
  },
  setRefreshToken(refreshToken) {
    localStg.set(REFRESH_TOKEN_KEY, refreshToken);
  },

  removeGlobalTabs() {
    localStg.remove(GLOBAL_TABS_KEY);
  },
  getGlobalTabs() {
    return localStg.get(GLOBAL_TABS_KEY);
  },
  setGlobalTabs(data) {
    localStg.set(GLOBAL_TABS_KEY, data);
  },

  removeDepartmentId() {
    localStg.remove(DEPARTMENT_ID_KEY);
  },
  getDepartmentId() {
    return localStg.get(DEPARTMENT_ID_KEY);
  },
  setDepartmentId(data) {
    localStg.set(DEPARTMENT_ID_KEY, data);
  },


  removeCashBox() {
    localStg.remove(CASH_BOX_KEY);
  },
  getCashBox() {
    return JSON.parse(localStg.get(CASH_BOX_KEY));
  },
  setCashBox(data) {
    localStg.set(CASH_BOX_KEY, JSON.stringify(data));
  },

  removeZetReportId() {
    localStg.remove(ZET_REPORT_ID_KEY);
  },
  getZetReportId() {
    return localStg.get(ZET_REPORT_ID_KEY);
  },
  setZetReportId(data) {
    localStg.set(ZET_REPORT_ID_KEY, data);
  },

  removeLastLoginUserId() {
    localStg.remove(LAST_LOGIN_USER_ID_KEY);
  },
  getLastLoginUserId() {
    return localStg.get(LAST_LOGIN_USER_ID_KEY);
  },
  setLastLoginUserId(id) {
    localStg.set(LAST_LOGIN_USER_ID_KEY, id);
  },

  removePermissions() {
    localStg.remove(PERMISSIONS_KEY);
  },
  getPermissions() {
    return JSON.parse(localStg.get(PERMISSIONS_KEY));
  },
  setPermissions(permissions) {
    localStg.set(PERMISSIONS_KEY, JSON.stringify(permissions));
  },

  removeToken() {
    localStg.remove(ACCES_TOKEN_KEY);
  },
  getToken() {
    return localStg.get(ACCES_TOKEN_KEY);
  },
  setToken(accessToken) {
    localStg.set(ACCES_TOKEN_KEY, accessToken);
  },

  removeLocale() {
    localStorage.removeItem(LOCALE_KEY);
  },
  setLocale(lang) {
    localStorage.setItem(LOCALE_KEY, lang);
  },
  getLocale() {
    const locale = localStorage.getItem(LOCALE_KEY);

    if (locale && locale !== 'undefined') {
      return locale;
    }
    return 'uz';
  },

  removeUserInfo() {
    localStg.remove(USER_INFO_KEY);
  },
  getUserInfo() {
    return JSON.parse(localStg.get(USER_INFO_KEY));
  },
  setUserInfo(data) {
    localStg.set(USER_INFO_KEY, JSON.stringify(data));
  }
};

export { TokenService };
