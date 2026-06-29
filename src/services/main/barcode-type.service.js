import api from '@/services/api.service'

const BarcodeTypeService = {
  list: payload => {
    return api.post('/barcode-type/list-search', payload)
  },
  create: payload => {
    return api.post('/barcode-type/create', payload)
  },
  update: payload => {
    return api.put('/barcode-type/update', payload)
  },
  delete: id => {
    return api.delete(`/barcode-type/delete/${id}`)
  },
}

export { BarcodeTypeService }
