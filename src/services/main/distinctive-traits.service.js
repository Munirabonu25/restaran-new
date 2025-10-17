import api from '@/services/api.service'

const DistinctiveTraitsService = {
	get: id => {
		return api.get(`/distinctive-traits/get/${id}`)
	},
	list: payload => {
		return api.post('/distinctive-traits/list', payload)
	},
	create: payload => {
		return api.post('/distinctive-traits/create', payload)
	},
	update: payload => {
		return api.put('/distinctive-traits/update', payload)
	},
	delete: id => {
		return api.delete(`/distinctive-traits/delete/${id}`)
	},
}

export { DistinctiveTraitsService }
