import api from '@/services/api.service'

const CashBoxService = {
	get: id => {
		return api.get(`/api/cash-box/get/${id}`)
	},
	list: payload => {
		return api.post('/api/cash-box/list', payload)
	},
	create: payload => {
		return api.post('/api/cash-box/create', payload)
	},
	update: payload => {
		return api.put('/api/cash-box/update', payload)
	},
	delete: id => {
		return api.delete(`/api/cash-box/delete/${id}`)
	},
}

export { CashBoxService }
