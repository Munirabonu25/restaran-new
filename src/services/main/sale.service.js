import api from '@/services/api.service'

const SaleService = {
  get: saleId => {
    return api.get(`/sale/getSale/${saleId}`)
  },
  list: payload => {
    return api.post('/sale/list-search', payload)
  },
  delete: id => {
    return api.delete(`/sale/deleteById/${id}`)
  },
  openOrCloseZetReport: (departmentId, cashboxId) => {
    return api.get(`/sale/openOrCloseZetRepost/${departmentId}/${cashboxId}`)
  },
  searchItem: (departmentId, keyword) => {
    return api.get(`/sale-item/searchItemForPos/${departmentId}/${keyword}`)
  },
  searchCard: keyword => {
    return api.get(`/card/getForPos/${keyword}`)
  },
  suspendedById: id => {
    return api.get(`/sale/editSaleSuspended/${id}`)
  },
  searchSuspended: (payload, cashboxId) => {
    return api.post(`/sale/list-searchSaleSuspended/${cashboxId}`, payload)
  },
  createSuspended: payload => {
    return api.post('/sale/createSaleSuspended', payload)
  },
  finishSale: payload => {
    return api.post('/sale/finishSale', payload)
  },
  searchForReturn: (departmentId, cashboxId, keyword) => {
    return api.get(`/sale/searchForSaleReturn/${departmentId}/${cashboxId}?keyword=${keyword}`)
  },
  returnSale: payload => {
    return api.post('/sale/returnSale', payload)
  },
  listItems: payload => {
    return api.post('/sale-item/list-search', payload)
  },
}

export { SaleService }
