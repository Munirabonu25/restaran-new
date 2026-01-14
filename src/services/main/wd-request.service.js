import api from '@/services/api.service'

const WdRequestService = {
  get: id => {
    return api.get(`/warehouse-request/get/${id}`)
  },
  list: (payload) => {
    return api.post('/warehouse-request/list', payload)
  },
  create: payload => {
    return api.post('/warehouse-request/create', payload)
  },
  update: payload => {
    return api.put('/warehouse-request/update', payload)
  },
  delete: id => {
    return api.delete(`/warehouse-request/delete/${id}`)
  },
  accept: documentId => {
    return api.get(`/warehouse-request/accept/${documentId}`)
  },
  reject: data => {
    return api.post(`/warehouse-request/reject`, data)
  },
}

export { WdRequestService }
