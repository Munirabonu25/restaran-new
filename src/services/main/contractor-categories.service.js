import api from '@/services/api.service'

const ContractorCategoriesService = {
  list: payload => {
    return api.post('/contractorCategories/list-search', payload)
  },
  create: payload => {
    return api.post('/contractorCategories/create', payload)
  },
  update: payload => {
    return api.put('/contractorCategories/update', payload)
  },
  delete: id => {
    return api.delete(`/contractorCategories/deleteById/${id}`)
  },
}

export { ContractorCategoriesService }
