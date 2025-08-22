import api from '@/services/api.service'

const ItemCategoryService = {
	get: id => {
		return api.get(`/api/item-category/get/${id}`)
	},
	list: payload => {
		return api.post('/api/item-category/list', payload)
	},
	create: payload => {
		return api.post('/api/item-category/create', payload)
	},
	update: payload => {
		return api.put('/api/item-category/update', payload)
	},
	delete: id => {
		return api.delete(`/api/item-category/delete/${id}`)
	},
}

export { ItemCategoryService }
