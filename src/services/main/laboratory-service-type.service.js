import api from '@/services/api.service'

const LaboratoryServiceTypeService = {
	get: id => {
		return api.get(`/api/laboratory/service-type/get/${id}`)
	},
	list: payload => {
		return api.post('/api/laboratory/service-type/list', payload)
	},
	create: payload => {
		return api.post('/api/laboratory/service-type/create', payload)
	},
	update: payload => {
		return api.put('/api/laboratory/service-type/update', payload)
	},
	delete: id => {
		return api.delete(`/api/laboratory/service-type/delete/${id}`)
	},
	addExpendableItem: (id, payload) => {
		return api.post(`/api/laboratory/service-type/add-expendable-item/${id}`, payload)
	},
}

export { LaboratoryServiceTypeService }
