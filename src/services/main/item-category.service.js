import api from '@/services/api.service'

const ItemCategoryService = {
	get: id => {
		return api.get('/item-category/get/${id}`)
	},
	list: payload => {
		return api.post('/item-category/list', payload)
	},
	create: payload => {
		return api.post('/item-category/create', payload)
	},
	update: payload => {
		return api.put('/item-category/update', payload)
	},
	delete: id => {
		return api.delete('/item-category/delete/${id}`)
	},
}

export { ItemCategoryService }
