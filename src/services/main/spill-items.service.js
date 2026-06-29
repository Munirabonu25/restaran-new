import api from '@/services/api.service'

const SpillItemsService = {
  get: documentId => {
    return api.get(`/wd-spill-items/get/${documentId}`)
  },
  list: payload => {
    return api.post('/wd-spill-items/list-search', payload)
  },
  spillingItems: (departmentId, payload) => {
    return api.post(`/wd-spill-items/spilling-items/${departmentId}`, payload)
  },
}

export { SpillItemsService }
