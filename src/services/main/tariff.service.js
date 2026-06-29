import api from '@/services/api.service'

const TariffService = {
  get: id => {
    return api.get(`/tariff/get/${id}`)
  },
  list: payload => {
    return api.post('/tariff/list-search', payload)
  },
  create: payload => {
    return api.post('/tariff/create', payload)
  },
  update: payload => {
    return api.put('/tariff/update', payload)
  },
  delete: id => {
    return api.delete(`/tariff/deleteById/${id}`)
  },
}

export { TariffService }
