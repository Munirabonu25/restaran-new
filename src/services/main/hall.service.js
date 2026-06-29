import api from '@/services/api.service'

const HallService = {
  get: id => {
    return api.get(`/hall/get/${id}`)
  },
  list: payload => {
    return api.post('/hall/list-search', payload)
  },
  create: payload => {
    return api.post('/hall/create', payload)
  },
  update: payload => {
    return api.put('/hall/update', payload)
  },
  delete: id => {
    return api.delete(`/hall/deleteById/${id}`)
  },
  listByDepartmentId: departmentId => {
    return api.post(`/hall/list/${departmentId}`)
  },
}

export { HallService }
