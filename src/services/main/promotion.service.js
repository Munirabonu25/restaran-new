import api from '@/services/api.service'

const PromotionService = {
  list: payload => {
    return api.post('/promotion/list-search', payload)
  },
  create: payload => {
    return api.post('/promotion/create', payload)
  },
  update: payload => {
    return api.post('/promotion/update', payload)
  },
  edit: promotionId => {
    return api.get(`/promotion/edit/${promotionId}`)
  },
  searchItem: payload => {
    return api.post('/promotion/list-searchItem', payload)
  },
}

export { PromotionService }
