import api from '@/services/api.service'

const ContractService = {
  get: id => {
    return api.get(`/contract/get/${id}`)
  },
  list: payload => {
    return api.post('/contract/list', payload)
  },
  create: payload => {
    return api.post('/contract/create', payload)
  },
  update: payload => {
    return api.put('/contract/update', payload)
  },
  delete: id => {
    return api.delete(`/contract/delete/${id}`)
  }
}

export { ContractService }
