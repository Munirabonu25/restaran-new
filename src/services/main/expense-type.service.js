import api from '@/services/api.service'

const ExpenseTypeService = {
  get: id => {
    return api.get(`/expense-type/get/${id}`)
  },
  list: payload => {
    return api.post('/expense-type/list-expense-type', payload)
  },
  createOrUpdate: payload => {
    return api.post('/expense-type/create-or-update', payload)
  },
  delete: id => {
    return api.delete(`/expense-type/deleteById/${id}`)
  },
}

export { ExpenseTypeService }
