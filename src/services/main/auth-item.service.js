import api from '@/services/api.service'

const AuthItemService = {
  list: payload => {
    return api.post('/admin/auth-item/list', payload)
  },
  create: payload => {
    return api.post('/admin/auth-item/list', payload)
  },
  update: payload => {
    return api.put('/admin/auth-item/list', payload)
  },
}

export { AuthItemService }
