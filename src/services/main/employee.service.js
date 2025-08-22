import api from '@/services/api.service'

const EmployeeService = {
	get: id => {
		return api.get(`/api/employee/get/${id}`)
	},
	list: payload => {
		return api.post('/api/employee/list', payload)
	},
	create: payload => {
		return api.post('/api/employee/create', payload)
	},
	update: payload => {
		return api.put('/api/employee/update', payload)
	},
	delete: id => {
		return api.delete(`/api/employee/delete/${id}`)
	},
}

export { EmployeeService }
