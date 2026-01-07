import api from '@/services/api.service'

const ItemUnitService = {
	get: id => {
		return api.get(`/item-unit/get/${id}`)
	},
	list: payload => {
		return api.post(`/item-unit/list`, payload)
	},
	create: payload => {
		return api.post(`/item-unit/create`, payload)
	},
	update: payload => {
		return api.put(`/item-unit/update`, payload)
	},
	delete: id => {
		return api.delete(`/item-unit/delete/${id}`)
	},
}

export { ItemUnitService }
