import api from '@/services/api.service'

const WdIncomeService = {
	get: id => {
		return api.get(`/api/wd-income/get/${id}`)
	},
	list: payload => {
		return api.post('/api/wd-income/list', payload)
	},
	create: payload => {
		return api.post('/api/wd-income/create', payload)
	},
	update: payload => {
		return api.put('/api/wd-income/update', payload)
	},
	delete: id => {
		return api.delete(`/api/wd-income/delete/${id}`)
	},
}

export { WdIncomeService }
