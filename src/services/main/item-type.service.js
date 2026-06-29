import api from '@/services/api.service'

const ItemTypeService = {
  get: id => {
    return api.get(`/item-type/get/${id}`)
  },
  list: payload => {
    return api.post('/item-type/list', payload)
  },
  create: payload => {
    return api.post('/item-type/create', payload)
  },
  update: payload => {
    return api.put('/item-type/update', payload)
  },
  delete: id => {
    return api.delete(`/item-type/delete/${id}`)
  },
}

export { ItemTypeService }
