import api from '@/services/api.service'

const ContractorService = {
  get: id => {
    return api.get(`/contractor/get/${id}`)
  },
  list: payload => {
    return api.post('/contractor/list', payload)
  },
  create: payload => {
    return api.post('/contractor/create', payload)
  },
  update: payload => {
    return api.put('/contractor/update', payload)
  },
  delete: id => {
    return api.delete(`/contractor/delete/${id}`)
  },
  saldoBalanceTopUp: data => {
    return api.post(`/saldo/balance/top-up`, data)
  },
  saldoContractorBalanceHistory: data => {
    return api.post(`/saldo/contractor-balance-history`, data)
  },
  reconciliationActHistory: id => {
    return api.get(`/contractor/reconciliation-act-history/${id}`)
  },
  reconciliationActView: data => {
    return api.post(`/contractor/reconciliation-act-view`, data)
  },
  searchByCategoryId: (categoryId, value) => {
    return api.get(`/contractor/search/${categoryId}/${value}`)
  },
  listLegalTrue: payload => {
    return api.post('/contractor/list-searchLegalTrue', payload)
  },
  listLegalFalse: payload => {
    return api.post('/contractor/list-searchLegalFalse', payload)
  },
  getPrice: (departmentId, contractorId) => {
    return api.get(`/saldo/get-total-debit-credit/${departmentId}/${contractorId}`)
  },
}

export { ContractorService }
