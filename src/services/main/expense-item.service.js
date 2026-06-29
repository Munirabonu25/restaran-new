import api from '@/services/api.service'

const ExpenseItemService = {
  get: documentId => {
    return api.get(`/expense/expense-doc-id/${documentId}`)
  },
  list: payload => {
    return api.post('/expense/list-search-expense', payload)
  },
  create: payload => {
    return api.post('/expense/create', payload)
  },
  delete: id => {
    return api.delete(`/expense/deleteById/${id}`)
  },
}

export { ExpenseItemService }
