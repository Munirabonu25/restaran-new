import api from '@/services/api.service'

const DepartmentSynchronizeService = {
  list: payload => {
    return api.post('/dep-synch/get-list', payload)
  },
  createOrUpdate: payload => {
    return api.post('/dep-synch/create-or-update', payload)
  },
  delete: id => {
    return api.delete(`/dep-synch/delete/${id}`)
  },
  getByDepartmentId: departmentId => {
    return api.get(`/department/get/list-parent-is-not-null/${departmentId}`)
  },
}

export { DepartmentSynchronizeService }
