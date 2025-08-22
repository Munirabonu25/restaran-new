import api from '../api.service';

/** get constant routes */
function fetchGetConstantRoutes() {
  return api.get('/route/getConstantRoutes');
}

/** get user routes */
function fetchGetUserRoutes() {
  return api.get('/route/getUserRoutes');
}

/**
 * whether the route is exist
 *
 * @param routeName route name
 */
function fetchIsRouteExist(routeName) {
  return api.post('/route/isRouteExist', { params: routeName });
}

export { fetchGetConstantRoutes, fetchGetUserRoutes, fetchIsRouteExist };
