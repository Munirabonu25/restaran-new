import api from '@/services/api.service'

const WdTransferService = {
	get: id => {
		return api.get(`/api/wd-transfer/get/${id}`)
	},
	list: (payload, activeTab) => {
		if (activeTab === 'suspended') {
			return api.post('/api/wd-transfer/list-suspended', payload)
		} else if (activeTab === 'ready') {
			return api.post('/api/wd-transfer/list-ready', payload)
		} else if (activeTab === 'income-ready') {
			return api.post('/api/wd-transfer/list-income-ready', payload)
		} else if (activeTab === 'list-pending') {
			return api.post('/api/wd-transfer/list-pending', payload)
		}

		return api.post('/api/wd-transfer/list', payload)
	},
	create: payload => {
		return api.post('/api/wd-transfer/create', payload)
	},
	update: payload => {
		return api.put('/api/wd-transfer/update', payload)
	},
	delete: id => {
		return api.delete(`/api/wd-transfer/delete/${id}`)
	},
	searchItemForTransfer: (data) => {
		return api.post(`/api/item-status/search-item-for-transfer`, data)
	},
	receivePendingDocument: documentId => {
		return api.get(`/api/wd-transfer/receive-pending-document/${documentId}`)
	},
	returnPendingDocument: documentId => {
		return api.get(`/api/wd-transfer/return-pending-document/${documentId}`)
	},
}

export { WdTransferService }
