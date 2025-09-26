import api from '@/services/api.service'

const ContractorService = {
  get: id => {
    return api.get(`/api/contractor/get/${id}`)
  },
  list: payload => {
    return api.post('/api/contractor/list', payload)
  },
  create: payload => {
    return api.post('/api/contractor/create', payload)
  },
  update: payload => {
    return api.put('/api/contractor/update', payload)
  },
  delete: id => {
    return api.delete(`/api/contractor/delete/${id}`)
  },
  saldoBalanceTopUp: data => {
    return api.post(`/api/saldo/balance/top-up`, data)
  },
  saldoContractorBalanceHistory: data => {
    return api.post(`/api/saldo/contractor-balance-history`, data)
  },
}

export { ContractorService }
