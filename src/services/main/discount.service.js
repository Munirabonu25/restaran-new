import api from '@/services/api.service'

const DiscountService = {
  get: id => {
    return api.get(`/wd-discount/get/${id}`)
  },
  list: payload => {
    return api.post('/wd-discount/list-search', payload)
  },
  createOrUpdate: payload => {
    return api.post('/wd-discount/create-or-update', payload)
  },
  delete: id => {
    return api.delete(`/wd-discount/delete/${id}`)
  },
}

export { DiscountService }
