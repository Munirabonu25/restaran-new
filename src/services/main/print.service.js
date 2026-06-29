import api from '@/services/api.service'

const PrintService = {
  get: id => {
    return api.get(`/directory/printer/get/${id}`)
  },
  list: payload => {
    return api.post('/directory/printer/list-search', payload)
  },
  create: payload => {
    return api.post('/directory/printer/create', payload)
  },
  update: payload => {
    return api.put('/directory/printer/update', payload)
  },
  delete: id => {
    return api.delete(`/directory/printer/deleteById/${id}`)
  },
  listAllByDepartmentId: departmentId => {
    return api.get(`/directory/printer/list-all-by-department-id/${departmentId}`)
  },
}

export { PrintService }
