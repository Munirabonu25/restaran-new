import api from '@/services/api.service'

const WholeSaleService = {
  list: payload => {
    return api.post('/sale/list-search-for-wholesale', payload)
  },
  listSuspended: payload => {
    return api.post('/sale/list-search-suspended-for-wholesale', payload)
  },
  listForItem: payload => {
    return api.post('/sale-item/list-search-for-wholesale', payload)
  },
  searchItem: (departmentId, keyword) => {
    return api.get(`/sale-item/searchItemForWholesale/${departmentId}/${keyword}`)
  },
  create: payload => {
    return api.post('/sale/createSaleSuspendedForWholeSale', payload)
  },
  finishSale: payload => {
    return api.post('/sale/finishWholeSale', payload)
  },
  get: saleId => {
    return api.get(`/sale/getWholeSale/${saleId}`)
  },
  getView: saleId => {
    return api.get(`/sale/getWholeSaleForView/${saleId}`)
  },
  searchItemForReturn: (departmentId, cashboxId, keyword) => {
    return api.get(`/sale/searchForWholesaleReturn/${departmentId}/${cashboxId}?keyword=${keyword}`)
  },
  returnSale: payload => {
    return api.post('/sale/returnWholeSale', payload)
  },
}

export { WholeSaleService }
