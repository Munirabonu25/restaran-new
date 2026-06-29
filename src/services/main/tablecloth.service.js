import api from '@/services/api.service'

const TableclothService = {
  get: id => {
    return api.get(`/tablecloth/get/${id}`)
  },
  list: payload => {
    return api.post('/tablecloth/list-search', payload)
  },
  create: payload => {
    return api.post('/tablecloth/create', payload)
  },
  update: payload => {
    return api.put('/tablecloth/update', payload)
  },
  delete: id => {
    return api.delete(`/tablecloth/deleteById/${id}`)
  },
  listByHallId: hallId => {
    return api.post(`/tablecloth/list/${hallId}`)
  },
}

export { TableclothService }
