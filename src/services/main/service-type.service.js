import api from '@/services/api.service'

const ServiceTypeService = {
	get: id => {
		return api.get('/service-type/get/${id}`)
	},
	list: payload => {
		return api.post('/service-type/list', payload)
	},
	create: payload => {
		return api.post('/service-type/create', payload)
	},
	update: payload => {
		return api.put('/service-type/update', payload)
	},
	delete: id => {
		return api.delete('/service-type/delete/${id}`)
	},
	addExpendableItem: (id, payload) => {
		return api.post('/service-type/add-expendable-item/${id}`, payload)
	},
}

export { ServiceTypeService }
