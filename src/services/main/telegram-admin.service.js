import api from '@/services/api.service'

const TelegramAdminService = {
  get: id => {
    return api.get(`/telegram-admin/get/${id}`)
  },
  list: payload => {
    return api.post('/telegram-admin/list-search', payload)
  },
  create: payload => {
    return api.post('/telegram-admin/create', payload)
  },
  update: payload => {
    return api.put('/telegram-admin/update', payload)
  },
  delete: id => {
    return api.delete(`/telegram-admin/delete/${id}`)
  },
}

export { TelegramAdminService }
