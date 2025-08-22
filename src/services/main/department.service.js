import api from '@/services/api.service'

const DepartmentService = {
	get: id => {
		return api.get(`/api/department/get/${id}`)
	},
	list: payload => {
		return api.post('/api/department/list', payload)
	},
	create: payload => {
		return api.post('/api/department/create', payload)
	},
	update: payload => {
		return api.put('/api/department/update', payload)
	},
	delete: id => {
		return api.delete(`/api/department/delete/${id}`)
	},
}

export { DepartmentService }
