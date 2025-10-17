import api from '@/services/api.service'

const DiseaseTypeService = {
	get: id => {
		return api.get(`/disease-type/get/${id}`)
	},
	list: payload => {
		return api.post('/disease-type/list', payload)
	},
	create: payload => {
		return api.post('/disease-type/create', payload)
	},
	update: payload => {
		return api.put('/disease-type/update', payload)
	},
	delete: id => {
		return api.delete(`/disease-type/delete/${id}`)
	},
}

export { DiseaseTypeService }
