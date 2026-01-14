import api from '@/services/api.service'

const DepartmentService = {
  get: id => {
    return api.get(`/department/get/${id}`)
  },
  list: payload => {
    return api.post('/department/list', payload)
  },
  warehouses: () => {
    return api.get('/department/warehouses')
  },
  create: payload => {
    return api.post('/department/create', payload)
  },
  update: payload => {
    return api.put(`/department/update`, payload)
  },
  delete: id => {
    return api.delete(`/department/delete/${id}`)
  },
}

export { DepartmentService }
