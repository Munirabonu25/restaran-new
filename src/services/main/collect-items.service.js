import api from '@/services/api.service'

const CollectItemsService = {
  get: documentId => {
    return api.get(`/wd-collect-items/get/${documentId}`)
  },
  list: payload => {
    return api.post('/wd-collect-items/list-search', payload)
  },
  byDepartmentId: departmentId => {
    return api.post(`/wd-collect-items/get/${departmentId}`)
  },
  create: (departmentId, payload) => {
    return api.post(`/wd-collect-items/collect-items/${departmentId}`, payload)
  },
}

export { CollectItemsService }
