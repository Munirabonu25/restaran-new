import api from '@/services/api.service'

const ItemService = {
  get: id => {
    return api.get(`/item/get/${id}`)
  },
  list: payload => {
    return api.post('/item/list', payload)
  },
  create: payload => {
    return api.post('/item/create', payload)
  },
  update: payload => {
    return api.put('/item/update', payload)
  },
  delete: id => {
    return api.delete(`/item/delete/${id}`)
  },
  minValues: payload => {
    return api.post(`/item-status/min-values`, payload)
  },
  maxValues: payload => {
    return api.post(`/item-status/max-values`, payload)
  },
  itemStatusHistory: payload => {
    return api.post('/item-status/history', payload)
  },
  remainingItems: payload => {
    return api.post('/item-status/remainingItemsFromDepartments', payload)
  },
  remainingItemsByIncomePrice: payload => {
    return api.post('/item-status/remaining-items-from-departments-by-income-price', payload)
  },
  remainingItemsBySalePrice: payload => {
    return api.post('/item-status/remaining-items-from-departments-by-sale-price', payload)
  },
  expiredItems: payload => {
    return api.post('/item-status/search/expired-items', payload)
  },
  discountRetailItems: (departmentId, value) => {
    return api.get(`/item-status/discount/retail/${departmentId}/${value}`)
  },
  searchWrappedItems: payload => {
    return api.post('/item-status/search-wrapped-items', payload)
  },
}

export { ItemService }
