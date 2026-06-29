import api from '@/services/api.service'

const PayIntegrationService = {
  get: id => {
    return api.get(`/payIntegration/get/${id}`)
  },
  list: payload => {
    return api.post('/payIntegration/list-search', payload)
  },
  create: payload => {
    return api.post('/payIntegration/create', payload)
  },
  update: payload => {
    return api.put('/payIntegration/update', payload)
  },
  delete: id => {
    return api.delete(`/payIntegration/deleteById/${id}`)
  },
}

export { PayIntegrationService }
