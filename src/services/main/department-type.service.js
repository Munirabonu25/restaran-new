import api from '@/services/api.service'

const DepartmentTypeService = {
  get: id => {
    return api.get(`/departmentType/get/${id}`)
  },
  list: payload => {
    return api.post('/departmentType/list-search', payload)
  },
  create: payload => {
    return api.post('/departmentType/create', payload)
  },
  update: payload => {
    return api.put('/departmentType/update', payload)
  },
  delete: id => {
    return api.delete(`/departmentType/deleteById/${id}`)
  },
}

export { DepartmentTypeService }
