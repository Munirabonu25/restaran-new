import api from '@/services/api.service'

const CurrencyRateService = {
  list: payload => {
    return api.post('/currencyRate/list-search', payload)
  },
  create: payload => {
    return api.post('/currencyRate/create', payload)
  },
  update: payload => {
    return api.put('/currencyRate/update', payload)
  },
  delete: id => {
    return api.delete(`/currencyRate/deleteById/${id}`)
  },
  getByDateAndCurrency: (date, toCurrencyId) => {
    return api.get(`/currencyRate/department/${toCurrencyId}?date=${date}`)
  },
}

export { CurrencyRateService }
