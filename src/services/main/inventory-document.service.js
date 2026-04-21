import api from '@/services/api.service'

const InventoryDocumentService = {
  get: id => {
    return api.get(`/inventory-document/get/${id}`)
  },
  list: payload => {
    return api.post('/inventory-document/list', payload)
  },
  create: payload => {
    return api.post('/inventory-document/create', payload)
  },
  update: payload => {
    return api.put('/inventory-document/update', payload)
  },
  delete: id => {
    return api.delete(`/inventory-document/delete/${id}`)
  },
  updateCounts: (id, payload) => {
    return api.put(`/inventory-document/update-counts/${id}`, payload)
  },
  finishCounting: (id, payload) => {
    return api.put(`/inventory-document/finish-counting/${id}`, payload)
  },
  reject: (id) => {
    return api.get(`/inventory-document/reject/${id}`)
  },
  accept: (id, payload) => {
    return api.put(`/inventory-document/accept/${id}`, payload)
  },
}

export { InventoryDocumentService }
