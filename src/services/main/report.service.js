import api from '@/services/api.service'

const ReportService = {
  serviceUsage: data => {
    return api.post(`/report/service-usage`, data)
  },
  serviceUsageCount: data => {
    return api.post(`/report/service-usage-count`, data)
  },
  certificateExpiring: data => {
    return api.post(`/report/certificate/expiring`, data)
  },
  certificateExpired: data => {
    return api.post(`/report/certificate/expired`, data)
  },
  report30: data => {
    return api.post(`/report/report30`, data)
  },
}

export { ReportService }
