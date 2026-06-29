import api from '@/services/api.service'

const SupersetLinkService = {
  list: payload => {
    return api.post('/supersetLink/list-search', payload)
  },
  create: payload => {
    return api.post('/supersetLink/create', payload)
  },
  update: payload => {
    return api.put('/supersetLink/update', payload)
  },
  delete: id => {
    return api.delete(`/supersetLink/deleteById/${id}`)
  },
}

export { SupersetLinkService }
