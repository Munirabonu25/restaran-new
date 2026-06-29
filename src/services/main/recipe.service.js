import api from '@/services/api.service'

const RecipeService = {
  get: id => {
    return api.get(`/recipe/get-by-id/${id}`)
  },
  list: payload => {
    return api.post('/recipe/list-search', payload)
  },
  create: payload => {
    return api.post('/recipe/save', payload)
  },
  suspend: payload => {
    return api.post('/recipe/save-suspend', payload)
  },
  delete: id => {
    return api.delete(`/recipe/delete-recipe-document/${id}`)
  },
  view: id => {
    return api.get(`/recipe/get-wh-doc-item-by-id/${id}`)
  },
  byDepartmentId: departmentId => {
    return api.get(`/recipe/collect-item/${departmentId}`)
  },
  suspendedToReady: (id, payload) => {
    return api.post(`/recipe/get-suspended-to-ready/${id}`, payload)
  },
}

export { RecipeService }
