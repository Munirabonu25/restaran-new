import api from '@/services/api.service'

const AttachmentService = {
	create: payload => {
		return api.post('/api/attachment/create', payload)
	},
	delete: id => {
		return api.delete(`/api/attachment/delete/${id}`)
	},
}

export { AttachmentService }
