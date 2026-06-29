import api from '@/services/api.service'

const ProductCuttingService = {
  get: id => {
    return api.get(`/wd-divide-items/get/${id}`)
  },
  list: payload => {
    return api.post('/wd-divide-items/search-divide', payload)
  },
  create: payload => {
    return api.post('/wd-divide-items/create', payload)
  },
  createEnd: payload => {
    return api.post('/wd-divide-items/divide-items', payload)
  },
  delete: id => {
    return api.post(`/wd-divide-items/delete/${id}`)
  },
}

export { ProductCuttingService }
