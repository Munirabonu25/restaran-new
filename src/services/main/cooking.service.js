import api from '@/services/api.service'

const CookingService = {
  get: id => {
    return api.get(`/cooking/get/${id}`)
  },
  list: payload => {
    return api.post('/cooking/list-search', payload)
  },
  create: payload => {
    return api.post('/cooking/create', payload)
  },
  update: payload => {
    return api.put('/cooking/update', payload)
  },
  delete: id => {
    return api.delete(`/cooking/deleteById/${id}`)
  },
  listByDepartmentId: departmentId => {
    return api.get(`/cooking/get-by-department-id/${departmentId}`)
  },
  getByEmployeeId: employeeId => {
    return api.get(`/cooking/get-by-employee-id/${employeeId}`)
  },
  groupList: payload => {
    return api.post('/cooking-group/list-search', payload)
  },
  createGroup: payload => {
    return api.post('/cooking-group/create-or-update', payload)
  },
  deleteGroup: id => {
    return api.delete(`/cooking-group/delete/${id}`)
  },
}

export { CookingService }
