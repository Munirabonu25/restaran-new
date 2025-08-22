import api from '@/services/api.service'

const ServiceTypeService = {
	get: id => {
		return api.get(`/api/service-type/get/${id}`)
	},
	list: payload => {
		return api.post('/api/service-type/list', payload)
	},
	create: payload => {
		return api.post('/api/service-type/create', payload)
	},
	update: payload => {
		return api.put('/api/service-type/update', payload)
	},
	delete: id => {
		return api.delete(`/api/service-type/delete/${id}`)
	},
	addExpendableItem: (id, payload) => {
		return api.post(`/api/service-type/add-expendable-item/${id}`, payload)
	},
}

export { ServiceTypeService }
