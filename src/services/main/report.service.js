import api from '@/services/api.service'

const ReportService = {
  serviceUsage: data => {
    return api.post(`/report/service-usage`, data)
  },
  serviceUsageCount: data => {
    return api.post(`/report/service-usage-count`, data)
  },
  registryDaily: data => {
    return api.post(`/report/registry-daily`, data)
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
  serviceSummaryByPeriod: data => {
    return api.post(`/report/service-summary-by-period`, data)
  },
  serviceSummaryByDepartments: data => {
    return api.post(`/report/service-summary-by-departments`, data)
  },
  byZetReport: data => {
    return api.post(`/report/by-zet-report`, data)
  },
  laboratoryCount: data => {
    return api.post(`/report/laboratory-count`, data)
  },
  contractorSummary: data => {
    return api.post(`/report/contractor-summary`, data)
  },
  contractorCandidates: data => {
    return api.post(`/report/contractor-candidates`, data)
  }
}

export { ReportService }
