import api from '@/services/api.service'

const TariffFeatureService = {
  get: id => {
    return api.get(`/tariff-feature/get/${id}`)
  },
  list: payload => {
    return api.post('/tariff-feature/list-search', payload)
  },
  create: payload => {
    return api.post('/tariff-feature/create', payload)
  },
  update: payload => {
    return api.put('/tariff-feature/update', payload)
  },
  delete: id => {
    return api.delete(`/tariff-feature/deleteById/${id}`)
  },
}

export { TariffFeatureService }
