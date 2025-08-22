import api from '@/services/api.service'

const DocumentSettingService = {
	get: id => {
		return api.get(`/api/document/setting/get/${id}`)
	},
	list: payload => {
		return api.post('/api/document/setting/list', payload)
	},
	create: payload => {
		return api.post('/api/document/setting/create', payload)
	},
	update: payload => {
		return api.put('/api/document/setting/update', payload)
	},
	delete: id => {
		return api.delete(`/api/document/setting/delete/${id}`)
	},
	listDataType: () => {
		return api.get(`/api/document/setting/list-date-type`)
	},
	listDocumentType: () => {
		return api.get(`/api/document/setting/list-document-type`)
	},
}

export { DocumentSettingService }
