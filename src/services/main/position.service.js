import api from '@/services/api.service'

const PositionService = {
	get: id => {
		return api.get(`/api/position/get/${id}`)
	},
	list: payload => {
		return api.post('/api/position/list', payload)
	},
	create: payload => {
		return api.post('/api/position/create', payload)
	},
	update: payload => {
		return api.put('/api/position/update', payload)
	},
	delete: id => {
		return api.delete(`/api/position/delete/${id}`)
	},
}

export { PositionService }
