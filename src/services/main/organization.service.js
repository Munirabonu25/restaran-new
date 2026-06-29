import api from '@/services/api.service'

const OrganizationService = {
  get: id => {
    return api.get(`/organization/get/${id}`)
  },
  list: payload => {
    return api.post('/organization/list-search', payload)
  },
  create: payload => {
    return api.post('/organization/create', payload)
  },
  createClient: payload => {
    return api.post('/organization/create-client', payload)
  },
  update: payload => {
    return api.put('/organization/update', payload)
  },
  delete: id => {
    return api.delete(`/organization/deleteById/${id}`)
  },
  listForAdmin: payload => {
    return api.post('/organization/list-search-for-admin', payload)
  },
  statusList: () => {
    return api.get('/organization/get-organizationStatus')
  },
}

export { OrganizationService }
