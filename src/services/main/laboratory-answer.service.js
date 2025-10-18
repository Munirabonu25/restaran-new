import api from '@/services/api.service'

const LaboratoryAnswerService = {
	get: id => {
		return api.get(`/laboratory-answer/get/${id}`)
	},
	list: payload => {
		return api.post(`/laboratory-answer/list`, payload)
	},
	create: payload => {
		return api.post(`/laboratory-answer/create`, payload)
	},
	update: payload => {
		return api.put(`/laboratory-answer/update`, payload)
	},
	delete: id => {
		return api.delete(`/laboratory-answer/delete/${id}`)
	},
}

export { LaboratoryAnswerService }
