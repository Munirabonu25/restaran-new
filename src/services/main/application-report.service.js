import api from '@/services/api.service'

const ApplicationReportService = {
  bidProduct: payload => {
    return api.post(`/report-accountant/bidProduct/${payload.departmentId}`, payload)
  },
}

export { ApplicationReportService }
