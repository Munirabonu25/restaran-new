import api from '@/services/api.service'

const DeliveryItemService = {
  get: id => {
    return api.get(`/crm/get/${id}`)
  },
  list: payload => {
    return api.post('/crm/delivery-client', payload)
  },
  update: payload => {
    return api.put('/crm/update', payload)
  },
}

export { DeliveryItemService }
