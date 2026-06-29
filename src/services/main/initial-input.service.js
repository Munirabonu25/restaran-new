import api from '@/services/api.service'

const InitialInputService = {
  list: payload => {
    return api.post('/wd-income/search-initial-input', payload)
  },
}

export { InitialInputService }
