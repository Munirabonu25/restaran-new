import api from '@/services/api.service'

const PositionService = {
	get: id => {
		return api.get('/position/get/${id}`)
	},
	list: payload => {
		return api.post('/position/list', payload)
	},
	create: payload => {
		return api.post('/position/create', payload)
	},
	update: payload => {
		return api.put('/position/update', payload)
	},
	delete: id => {
		return api.delete('/position/delete/${id}`)
	},
}

export { PositionService }
