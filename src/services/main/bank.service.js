import api from '@/services/api.service'

const BankService = {
	get: id => {
		return api.get('/bank/get/${id}`)
	},
	list: payload => {
		return api.post('/bank/list', payload)
	},
	create: payload => {
		return api.post('/bank/create', payload)
	},
	update: payload => {
		return api.put('/bank/update', payload)
	},
	delete: id => {
		return api.delete('/bank/delete/${id}`)
	},
}

export { BankService }
