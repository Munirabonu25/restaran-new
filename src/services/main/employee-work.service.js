import api from '@/services/api.service'

const EmployeeWorkService = {
  get: id => {
    return api.get(`/employeeWork/get/${id}`)
  },
  list: payload => {
    return api.post('/employeeWork/list-search', payload)
  },
  create: payload => {
    return api.post('/employeeWork/create', payload)
  },
  update: payload => {
    return api.put('/employeeWork/update', payload)
  },
  delete: id => {
    return api.delete(`/employeeWork/deleteById/${id}`)
  },
  terminate: (id, payload) => {
    return api.post(`/employeeWork/terminateById/${id}`, payload)
  },
  transfer: (id, payload) => {
    return api.post(`/employeeWork/transferEmployee/${id}`, payload)
  },
  changePassword: payload => {
    return api.put(`/user/update-password`, payload)
  },
}

export { EmployeeWorkService }
