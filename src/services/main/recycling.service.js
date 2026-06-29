import api from '@/services/api.service'

const RecyclingService = {
  get: documentId => {
    return api.get(`/recycle/get-by-id/${documentId}`)
  },
  list: payload => {
    return api.post('/recycle/list-search-recycling', payload)
  },
  create: payload => {
    return api.post('/recycle/create-recycling', payload)
  },
  suspend: payload => {
    return api.post('/recycle/create-suspend', payload)
  },
  delete: id => {
    return api.delete(`/recycle/delete-recycling-document/${id}`)
  },
  view: id => {
    return api.get(`/recycle/get-recycle-doc-id/${id}`)
  },
  byDepartmentId: (departmentId, keyword) => {
    return api.post(`/recycle/search-by-keyword-recycle?keyword=${keyword}&departmentId=${departmentId}`)
  },
  suspendedToReady: (id, payload) => {
    return api.post(`/recycle/get-recycle-suspended-to-ready/${id}`, payload)
  },
}

export { RecyclingService }
