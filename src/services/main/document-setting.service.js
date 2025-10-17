import api from '@/services/api.service'

const DocumentSettingService = {
	get: id => {
		return api.get('/document/setting/get/${id}`)
	},
	list: payload => {
		return api.post('/document/setting/list', payload)
	},
	create: payload => {
		return api.post('/document/setting/create', payload)
	},
	update: payload => {
		return api.put('/document/setting/update', payload)
	},
	delete: id => {
		return api.delete('/document/setting/delete/${id}`)
	},
	listDataType: () => {
		return api.get('/document/setting/list-date-type`)
	},
	listDocumentType: () => {
		return api.get('/document/setting/list-document-type`)
	},
}

export { DocumentSettingService }
