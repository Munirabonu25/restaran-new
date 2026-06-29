import api from '@/services/api.service'

const ContractorGroupService = {
  list: payload => {
    return api.post('/contractorGroup/list-search', payload)
  },
  create: payload => {
    return api.post('/contractorGroup/create', payload)
  },
  update: payload => {
    return api.put('/contractorGroup/update', payload)
  },
  delete: id => {
    return api.delete(`/contractorGroup/deleteById/${id}`)
  },
}

export { ContractorGroupService }
