import api from '@/services/api.service'

const ItemService = {
	get: id => {
		return api.get(`/api/item/get/${id}`)
	},
	list: payload => {
		return api.post('/api/item/list', payload)
	},
	create: payload => {
		return api.post('/api/item/create', payload)
	},
	update: payload => {
		return api.put('/api/item/update', payload)
	},
	delete: id => {
		return api.delete(`/api/item/delete/${id}`)
	},
}

export { ItemService }
