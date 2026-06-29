import api from '@/services/api.service'

const AccountantReportService = {
  report31: payload => {
    return api.post('/report-accountant/report31', payload)
  },
  saleItemsWithGroups: payload => {
    return api.post('/report-accountant/report/sale-items/with-groups', payload)
  },
  saleBonusByCooking: payload => {
    return api.post('/restaurant-report/report-by-cooking', payload)
  },
  productItemsWithGroups: payload => {
    return api.post('/report-accountant/report/product-items/with-groups', payload)
  },
  saleItemsWithoutDate: payload => {
    return api.post('/report-accountant/report/sale-items/with-exel-not-reg-date', payload)
  },
  report49: payload => {
    return api.post('/report-accountant/report49', payload)
  },
  report30: payload => {
    return api.post('/report-accountant/report30', payload)
  },
  remainingByProduct: payload => {
    return api.post('/restaurant-product/report-remaining-by-product', payload)
  },
  writeOffItemsWithGroups: payload => {
    return api.post('/report-accountant/report/write-off-items/with-groups', payload)
  },
  profitAndLoss: payload => {
    return api.post('/report-accountant/profit-and-loss', payload)
  },
  productTurnoverByParty: payload => {
    return api.post('/report-accountant/product-turnover-by-party', payload)
  },
  productTurnover: payload => {
    return api.post('/report-accountant/product-turnover', payload)
  },
}

export { AccountantReportService }
