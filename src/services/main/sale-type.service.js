import api from '@/services/api.service'

const SaleTypeService = {
  list: payload => {
    return api.post('/saleType/list-search', payload)
  },
  create: payload => {
    return api.post('/saleType/create', payload)
  },
  update: payload => {
    return api.put('/saleType/update', payload)
  },
  delete: id => {
    return api.delete(`/saleType/deleteById/${id}`)
  },
}

export { SaleTypeService }
