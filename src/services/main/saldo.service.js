import api from '@/services/api.service'

const SaldoService = {
  get: id => {
    return api.get(`/saldo/get-saldo/${id}`)
  },
  create: payload => {
    return api.post('/saldo/money-transfer', payload)
  },
  update: payload => {
    return api.post('/saldo/update-money-transfer', payload)
  },
  delete: id => {
    return api.delete(`/saldo/delete-money-transfer/${id}`)
  },
  list: payload => {
    return api.post('/saldo/list-search-money-transaction', payload)
  },
  listCashbox: payload => {
    return api.post('/saldo/list-search-cashBox-operations', payload)
  },
  debtsAndCredits: payload => {
    return api.post('/saldo/get-debts-and-credits', payload)
  },
  sumDebtsAndCredits: payload => {
    return api.post('/saldo/get-sum-debts-and-credits', payload)
  },
  uploadFile: payload => {
    return api.post('/excel-parser/money-transfers', payload)
  },
}

export { SaldoService }
