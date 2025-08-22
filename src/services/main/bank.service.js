import api from '@/services/api.service'

const BankService = {
	get: id => {
		return api.get(`/api/bank/get/${id}`)
	},
	list: payload => {
		return api.post('/api/bank/list', payload)
	},
	create: payload => {
		return api.post('/api/bank/create', payload)
	},
	update: payload => {
		return api.put('/api/bank/update', payload)
	},
	delete: id => {
		return api.delete(`/api/bank/delete/${id}`)
	},
}

export { BankService }
