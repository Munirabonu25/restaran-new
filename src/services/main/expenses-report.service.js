import api from '@/services/api.service'

const ExpensesReportService = {
  searchExpense: payload => {
    return api.post('/expense/search-expense', payload)
  },
}

export { ExpensesReportService }
