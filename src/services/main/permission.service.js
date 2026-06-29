import api from '@/services/api.service'

const PermissionService = {
  list: payload => {
    return api.post('/permission/list-search', payload)
  },
  listForRole: () => {
    return api.get('/permission/list')
  },
  create: payload => {
    return api.post('/permission/create', payload)
  },
  update: payload => {
    return api.put('/permission/update', payload)
  },
  delete: id => {
    return api.delete(`/permission/delete/${id}`)
  },
}

export { PermissionService }
