import api from '@/services/api.service'

const AttendanceService = {
  get: id => {
    return api.get(`/attendance/get/${id}`)
  },
  list: payload => {
    return api.post('/attendance/list-search', payload)
  },
  createOrUpdate: payload => {
    return api.post('/attendance/create-or-update', payload)
  },
  delete: id => {
    return api.delete(`/attendance/deleteById/${id}`)
  },
}

export { AttendanceService }
