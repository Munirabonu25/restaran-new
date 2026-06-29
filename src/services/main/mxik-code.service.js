import api from '@/services/api.service'

const MxikCodeService = {
  list: payload => {
    return api.post('/mxik-code/list-search', payload)
  },
  create: payload => {
    return api.post('/mxik-code/create', payload)
  },
  update: payload => {
    return api.put('/mxik-code/update', payload)
  },
  delete: id => {
    return api.delete(`/mxik-code/delete/${id}`)
  },
}

export { MxikCodeService }
