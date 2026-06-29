import api from '@/services/api.service'

const MoneyReportService = {
  incomeExpense: payload => {
    return api.post('/report-accountant/money-income-expense', payload)
  },
  logMoneyIncomeExpense: payload => {
    return api.post('/report-accountant/log-money-income-expense', payload)
  },
}

export { MoneyReportService }
