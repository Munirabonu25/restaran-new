import api from '@/services/api.service'

const AttachmentService = {
  create: payload => {
    return api.post('/attachment/create', payload)
  },
  delete: id => {
    return api.delete(`/attachment/delete/${id}`)
  },
  download: id => {
    return api.get(`/file/download?path=${id?.replace('images/', '')}`, {
      responseType: "blob",
    })
  }
}

export { AttachmentService }
