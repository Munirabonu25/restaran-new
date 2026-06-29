import api from '@/services/api.service'

const CashboxTypeService = {
  list: payload => {
    return api.post('/directory/cashbox-type/list-search', payload)
  },
  create: payload => {
    return api.post('/directory/cashbox-type/create', payload)
  },
  update: payload => {
    return api.put('/directory/cashbox-type/update', payload)
  },
  delete: id => {
    return api.delete(`/directory/cashbox-type/deleteById/${id}`)
  },
}

export { CashboxTypeService }
