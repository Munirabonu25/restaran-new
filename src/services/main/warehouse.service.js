import api from '@/services/api.service'

const WarehouseService = {
	list: (payload, activeTab) => {
		if (activeTab === 'department') {
			return api.post('/item-status/remaining-by-department', payload)
		} else if (activeTab === 'income-price') {
			return api.post('/item-status/remaining-by-income-price', payload)
		} else if (activeTab === 'price-sale') {
			return api.post('/item-status/remaining-by-price-sale', payload)
		}

		return api.post('/item-status/remaining-by-department', payload)
	},
}

export { WarehouseService }
