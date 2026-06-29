import api from '@/services/api.service'

const TelegramService = {
  get: id => {
    return api.get(`/telegram/get/${id}`)
  },
  list: payload => {
    return api.post('/telegram/list-search', payload)
  },
  createAndStart: payload => {
    return api.post('/telegram/create/and/start', payload)
  },
  delete: id => {
    return api.delete(`/telegram/delete/${id}`)
  },
}

export { TelegramService }
