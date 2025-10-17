import api from '@/services/api.service'

const EmployeeService = {
	get: id => {
		return api.get('/employee/get/${id}`)
	},
	list: payload => {
		return api.post('/employee/list', payload)
	},
	create: payload => {
		return api.post('/employee/create', payload)
	},
	update: payload => {
		return api.put('/employee/update', payload)
	},
	delete: id => {
		return api.delete('/employee/delete/${id}`)
	},
}

export { EmployeeService }
