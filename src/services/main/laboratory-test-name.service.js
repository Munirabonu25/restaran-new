import api from '@/services/api.service'

const LaboratoryTestNameService = {
	get: id => {
		return api.get(`/api/laboratory/test-name/get/${id}`)
	},
	list: payload => {
		return api.post('/api/laboratory/test-name/list', payload)
	},
	create: payload => {
		return api.post('/api/laboratory/test-name/create', payload)
	},
	update: payload => {
		return api.put('/api/laboratory/test-name/update', payload)
	},
	delete: id => {
		return api.delete(`/api/laboratory/test-name/delete/${id}`)
	},
	addExpendableItem: (id, payload) => {
		return api.post(`/api/laboratory/test-name/add-expendable-item/${id}`, payload)
	},
}

export { LaboratoryTestNameService }
