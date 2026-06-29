import api from '@/services/api.service'

const SaldoReportService = {
  credits: payload => {
    return api.post('/saldo-report/credits', payload)
  },
  debits: payload => {
    return api.post('/saldo-report/debits', payload)
  },
  debitCredit: payload => {
    return api.post('/saldo/list-debit-and-credit', payload)
  },
}

export { SaldoReportService }
