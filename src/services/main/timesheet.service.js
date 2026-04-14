import api from '@/services/api.service'

const TimesheetService = {
	get: id => {
		return api.get(`/timesheet/get/${id}`)
	},
	list: payload => {
		return api.post('/timesheet/list', payload)
	},
	create: payload => {
		return api.post('/timesheet/create', payload)
	},
	update: payload => {
		return api.put('/timesheet/update', payload)
	},
	delete: id => {
		return api.delete(`/timesheet/delete/${id}`)
	},
	accept: id => {
		return api.get(`/timesheet/accept/${id}`)
	}
}

export { TimesheetService }
