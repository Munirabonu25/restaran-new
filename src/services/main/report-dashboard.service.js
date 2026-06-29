import api from '@/services/api.service'

const ReportDashboardService = {
  getAllSum: payload => {
    return api.post('/new-report/get-all-sum', payload)
  },
  getSaleAmount: payload => {
    return api.post('/new-report/average-check', payload)
  },
  getCountSale: payload => {
    return api.post('/new-report/count-sales', payload)
  },
  getAverageWaiter: payload => {
    return api.post('/new-report/average-waiter-price', payload)
  },
  saleWeekly: payload => {
    return api.post('/new-report/sale-weekly-items', payload)
  },
  getCashbox: (startDate, endDate) => {
    return api.post(`/report-dashboard/get-cashbox-dashboard?startDate=${startDate}&endDate=${endDate}`)
  },
  totalByContractor: (startDate, endDate) => {
    return api.post(`/report-dashboard/get-total-by-contractors?startDate=${startDate}&endDate=${endDate}`)
  },
  dailyTurnover: payload => {
    return api.post('/new-report/total-turnover', payload)
  },
  totalAmountByPayment: (startDate, endDate) => {
    return api.post(`/report-dashboard/get-total-amount-by-payment-type?startDate=${startDate}&endDate=${endDate}`)
  },
  saleByType: (startDate, endDate, isService) => {
    return api.post('/report-dashboard/sale-by-type', { startDate, endDate, isService })
  },
  saleByTypeOfContractor: (startDate, endDate, isLegal) => {
    return api.post('/report-dashboard/sale-by-type-of-contractor', { startDate, endDate, isLegal })
  },
  orders: (startDate, endDate) => {
    return api.get(`/report-dashboard/orders?startDate=${startDate}&endDate=${endDate}`)
  },
  mostPopular: payload => {
    return api.post('/new-report/sale-cashiers', payload)
  },
  topWaiters: payload => {
    return api.post('/new-report/top-waiters', payload)
  },
  saleWeeklyAmount: payload => {
    return api.post('/new-report/sale-weekly-amount', payload)
  },
  salePayments: payload => {
    return api.post('/new-report/sale-payments', payload)
  },
  saleByTypeOfDepartment: (startDate, endDate, isService) => {
    return api.post('/report-dashboard/sale-by-type-of-department', { startDate, endDate, isService })
  },
  totalTurnover: (startDate, endDate) => {
    return api.post('/report-dashboard/total-turnover', { startDate, endDate })
  },
  totalBySeller: (startDate, endDate) => {
    return api.post(`/report-dashboard/get-total-by-seller?startDate=${startDate}&endDate=${endDate}`)
  },
  totalCountByProduct: (startDate, endDate) => {
    return api.post(`/report-dashboard/get-total-count-by-product-sold?startDate=${startDate}&endDate=${endDate}`)
  },
  byDepartment: () => {
    return api.post('/report-dashboard/by-department')
  },
  serviceByTypeOfDepartment: (startDate, endDate) => {
    return api.post('/report-dashboard/services-by-type-of-department', { startDate, endDate })
  },
  departmentsServiceRevenueTotal: (startDate, endDate) => {
    return api.post(`/report-dashboard/get-departments-service-revenue-total?startDate=${startDate}&endDate=${endDate}`)
  },
  serviceDailyCountAmount: (startDate, endDate) => {
    return api.post(`/report-dashboard/get-service-daily-count-amount?startDate=${startDate}&endDate=${endDate}`)
  },
  countAmountAvgServices: (startDate, endDate) => {
    return api.post(`/report-dashboard/get-count-amount-avg-services?startDate=${startDate}&endDate=${endDate}`)
  },
  itemBalance: (type, payload) => {
    return api.post(`/report-dashboard/item-${type}-balance`, payload)
  },
  topSellers: (type, payload) => {
    return api.post(`/report-dashboard/sale-${type}-cashiers`, payload)
  },
  saleItem: (type, payload) => {
    return api.post(`/report-dashboard/sale-${type}-item`, payload)
  },
  payments: (type, payload) => {
    return api.post(`/report-dashboard/sale-${type}-payment`, payload)
  },
  itemAmount: (type, payload) => {
    return api.post(`/report-dashboard/item-${type}-amount`, payload)
  },
}

export { ReportDashboardService }
