import api from '@/services/api.service'

const WdTransferService = {
  get: id => {
    return api.get(`/wd-transfer/get/${id}`)
  },
  list: (payload, activeTab) => {
    if (activeTab === 'suspended') {
      return api.post('/wd-transfer/list-suspended', payload)
    } else if (activeTab === 'warehouse') {
      return api.post('/wd-transfer/list-waiting-for-warehouse', payload)
    } else if (activeTab === 'ready') {
      return api.post('/wd-transfer/list-ready', payload)
    } else if (activeTab === 'income-ready') {
      return api.post('/wd-transfer/list-income-ready', payload)
    } else if (activeTab === 'list-pending') {
      return api.post('/wd-transfer/list-pending', payload)
    }

    return api.post('/wd-transfer/list', payload)
  },
  create: payload => {
    return api.post('/wd-transfer/create', payload)
  },
  update: payload => {
    return api.put('/wd-transfer/update', payload)
  },
  delete: id => {
    return api.delete(`/wd-transfer/delete/${id}`)
  },
  searchItemForTransfer: (data) => {
    return api.post(`/item-status/search-item-for-transfer`, data)
  },
  receivePendingDocument: documentId => {
    return api.get(`/wd-transfer/receive-pending-document/${documentId}`)
  },
  returnPendingDocument: documentId => {
    return api.get(`/wd-transfer/return-pending-document/${documentId}`)
  },
}

export { WdTransferService }
