import api from '@/services/api.service'

const DiseaseTypeService = {
	get: id => {
		return api.get(`/api/disease-type/get/${id}`)
	},
	list: payload => {
		return api.post('/api/disease-type/list', payload)
	},
	create: payload => {
		return api.post('/api/disease-type/create', payload)
	},
	update: payload => {
		return api.put('/api/disease-type/update', payload)
	},
	delete: id => {
		return api.delete(`/api/disease-type/delete/${id}`)
	},
}

export { DiseaseTypeService }
