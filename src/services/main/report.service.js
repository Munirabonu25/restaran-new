import api from '@/services/api.service'

const ReportService = {
  serviceUsageCount: data => {
    return api.post(`/api/report/service-usage-count`, data)
  },
}

export { ReportService }
