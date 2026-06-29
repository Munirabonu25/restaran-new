import api from '@/services/api.service'

const ExtraCostService = {
  list: payload => {
    return api.post('/extra-cost/list-search', payload)
  },
  create: payload => {
    return api.post('/extra-cost/create', payload)
  },
  update: payload => {
    return api.put('/extra-cost/update', payload)
  },
  delete: id => {
    return api.delete(`/extra-cost/deleteById/${id}`)
  },
  listByDocument: documentId => {
    return api.get(`/extra-cost/list-by-document/${documentId}`)
  },
}

export { ExtraCostService }
