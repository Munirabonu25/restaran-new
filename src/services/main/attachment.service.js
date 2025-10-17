import api from '@/services/api.service'

const AttachmentService = {
	create: payload => {
		return api.post('/attachment/create', payload)
	},
	delete: id => {
		return api.delete(`/attachment/delete/${id}`)
	},
}

export { AttachmentService }
