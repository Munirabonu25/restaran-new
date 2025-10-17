import api from '@/services/api.service'

const PaymentTypeService = {
	get: id => {
		return api.get('/payment-type/get/${id}`)
	},
	list: payload => {
		return api.post('/payment-type/list', payload)
	},
	create: payload => {
		return api.post('/payment-type/create', payload)
	},
	update: payload => {
		return api.put('/payment-type/update', payload)
	},
	delete: id => {
		return api.delete('/payment-type/delete/${id}`)
	},
}

export { PaymentTypeService }
