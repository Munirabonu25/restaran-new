import api from '@/services/api.service'

const DistinctiveTraitsService = {
	get: id => {
		return api.get(`/api/distinctive-traits/get/${id}`)
	},
	list: payload => {
		return api.post('/api/distinctive-traits/list', payload)
	},
	create: payload => {
		return api.post('/api/distinctive-traits/create', payload)
	},
	update: payload => {
		return api.put('/api/distinctive-traits/update', payload)
	},
	delete: id => {
		return api.delete(`/api/distinctive-traits/delete/${id}`)
	},
}

export { DistinctiveTraitsService }
