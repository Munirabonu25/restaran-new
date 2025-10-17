import api from '@/services/api.service'

const CashBoxService = {
	get: id => {
		return api.get('/cash-box/get/${id}`)
	},
	list: payload => {
		return api.post('/cash-box/list', payload)
	},
	create: payload => {
		return api.post('/cash-box/create', payload)
	},
	update: payload => {
		return api.put('/cash-box/update', payload)
	},
	delete: id => {
		return api.delete('/cash-box/delete/${id}`)
	},
}

export { CashBoxService }
