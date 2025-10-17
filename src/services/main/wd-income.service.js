import api from '@/services/api.service'

const WdIncomeService = {
	get: id => {
		return api.get('/wd-income/get/${id}`)
	},
	list: payload => {
		return api.post('/wd-income/list', payload)
	},
	create: payload => {
		return api.post('/wd-income/create', payload)
	},
	update: payload => {
		return api.put('/wd-income/update', payload)
	},
	delete: id => {
		return api.delete('/wd-income/delete/${id}`)
	},
}

export { WdIncomeService }
