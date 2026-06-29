import api from '@/services/api.service'

const ExtraCostTypeService = {
  list: payload => {
    return api.post('/directoryExtraCostType/list-search', payload)
  },
  create: payload => {
    return api.post('/directoryExtraCostType/create', payload)
  },
  update: payload => {
    return api.put('/directoryExtraCostType/update', payload)
  },
  delete: id => {
    return api.delete(`/directoryExtraCostType/deleteById/${id}`)
  },
}

export { ExtraCostTypeService }
