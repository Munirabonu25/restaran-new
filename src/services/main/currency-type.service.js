import api from '@/services/api.service'

const CurrencyTypeService = {
  list: payload => {
    return api.post('/directoryCurrencyType/list-search', payload)
  },
  create: payload => {
    return api.post('/directoryCurrencyType/create', payload)
  },
  update: payload => {
    return api.put('/directoryCurrencyType/update', payload)
  },
  delete: id => {
    return api.delete(`/directoryCurrencyType/deleteById/${id}`)
  },
}

export { CurrencyTypeService }
