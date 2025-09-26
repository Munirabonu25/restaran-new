import api from '@/services/api.service'

const ReportService = {
  serviceUsageCount: data => {
    return api.post(`/api/report/service-usage-count`, data)
  },
  certificateExpiring: data => {
    return api.post(`/api/report/certificate/expiring`, data)
  },
  certificateExpired: data => {
    return api.post(`/api/report/certificate/expired`, data)
  },
}

export { ReportService }
