import api from '@/services/api.service'

const MenuService = {
  get: id => {
    return api.get(`/menu/get/${id}`)
  },
  list: payload => {
    return api.post('/menu/list-search', payload)
  },
  create: payload => {
    return api.post('/menu/create', payload)
  },
  update: payload => {
    return api.put('/menu/update', payload)
  },
  delete: id => {
    return api.delete(`/menu/deleteById/${id}`)
  },
  parentList: () => {
    return api.get('/menu/list-parentMenu')
  },
  deletePhoto: (menuId, fileId) => {
    return api.delete(`/menu/delete-menu-photo/${menuId}/${fileId}`)
  },
  uploadPhoto: (menuId, payload) => {
    return api.post(`/menu/upload-menu-photo/${menuId}`, payload)
  },
  photos: id => {
    return api.get(`/item/list-menu-photo/${id}`)
  },
}

export { MenuService }
