import api from '@/services/api.service'

const RestaurantProductionService = {
  get: id => {
    return api.get(`/restaurant-product/get/${id}`)
  },
  list: payload => {
    return api.post('/restaurant-product/list-search', payload)
  },
  create: payload => {
    return api.post('/restaurant-product/create', payload)
  },
  update: payload => {
    return api.put('/restaurant-product/update', payload)
  },
  delete: id => {
    return api.delete(`/restaurant-product/delete/${id}`)
  },
  deleteItem: id => {
    return api.delete(`/restaurant-product/delete-restaurant-product/${id}`)
  },
  deleteFile: fileId => {
    return api.delete(`/restaurant-product/delete-file/${fileId}`)
  },
  changeStatus: (id, status) => {
    return api.get(`/restaurant-product/restaurantProductChange-isActive/${id}?isActive=${status}`)
  },
  cookingIds: restaurantProductId => {
    return api.get(`/restaurant-product/get-cooking-ids/${restaurantProductId}`)
  },
  createPermitted: (restaurantProductId, payload) => {
    return api.post(`/restaurant-product/create-permitted/${restaurantProductId}`, payload)
  },
}

export { RestaurantProductionService }
