import api from '@/services/api.service'

const ReportService = {
  serviceUsageCount: data => {
    return api.post('/report/service-usage-count`, data)
  },
  certificateExpiring: data => {
    return api.post('/report/certificate/expiring`, data)
  },
  certificateExpired: data => {
    return api.post('/report/certificate/expired`, data)
  },
}

export { ReportService }
