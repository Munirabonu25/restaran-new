import api from '@/services/api.service'

const WriteOffService = {
	get: id => {
		return api.get(`/write-off/get/${id}`)
	},
	list: payload => {
		return api.post('/write-off/list', payload)
	},
	create: payload => {
		return api.post('/write-off/create', payload)
	},
	update: payload => {
		return api.put('/write-off/update', payload)
	},
	delete: id => {
		return api.delete(`/write-off/delete/${id}`)
	},
}

export { WriteOffService }
