import api from '@/services/api.service'

const PaymentTypeService = {
	get: id => {
		return api.get(`/api/payment-type/get/${id}`)
	},
	list: payload => {
		return api.post('/api/payment-type/list', payload)
	},
	create: payload => {
		return api.post('/api/payment-type/create', payload)
	},
	update: payload => {
		return api.put('/api/payment-type/update', payload)
	},
	delete: id => {
		return api.delete(`/api/payment-type/delete/${id}`)
	},
}

export { PaymentTypeService }
