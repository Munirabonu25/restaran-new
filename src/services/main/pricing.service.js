import api from '@/services/api.service'

const PricingService = {
  list: payload => {
    return api.post('/pricing/list-search', payload)
  },
  create: payload => {
    return api.post('/pricing/create-pricing', payload)
  },
  delete: id => {
    return api.delete(`/pricing/delete/${id}`)
  },
  itemDifferentPrice: payload => {
    return api.post('/pricing/item-different-price', payload)
  },
  changePricingItem: payload => {
    return api.post('/pricing/change-pricing-item', payload)
  },
  editPricing: pricingId => {
    return api.get(`/pricing/get-editPricing/${pricingId}`)
  },
  allPricing: pricingId => {
    return api.get(`/pricing/get-getAllPricing/${pricingId}`)
  },
  searchItemByDepartment: payload => {
    return api.post('/pricing-item/search-pricingItem', payload)
  },
  searchDishByDepartment: payload => {
    return api.post('/pricing-item/search-pricing-dish', payload)
  },
  searchDishByDepartmentPrice: payload => {
    return api.post('/pricing-item/list-manage-item', payload)
  },
  pendingWhDocumentCheck: payload => {
    return api.post('/pricing/pending-wh-document-with-pricing', payload)
  },
}

export { PricingService }
