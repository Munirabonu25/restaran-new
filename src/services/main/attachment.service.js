import api from '@/services/api.service'

const AttachmentService = {
  create: payload => {
    return api.post('/attachment/create', payload)
  },
  delete: id => {
    return api.delete(`/attachment/delete/${id}`)
  },
  download: id => {
    return api.get(`/attachment/download/${id}`, {
      responseType: "blob",
    })
  },
  convertPdf: data => {
    return api.post(`/attachment/convert-pdf`, data)
  },
}

export { AttachmentService }
