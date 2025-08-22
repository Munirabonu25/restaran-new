import api from '@/services/api.service'

const CandidateService = {
  get: id => {
    return api.get(`/api/candidate/get/${id}`)
  },
  list: payload => {
    return api.post('/api/candidate/list', payload)
  },
  registration: payload => {
    return api.post('/api/candidate/registration', payload)
  },
  byPinfl: pinfl => {
    return api.get(`/api/candidate/by-pinfl?pinfl=${pinfl}`)
  },
  delete: id => {
    return api.delete(`/api/candidate/delete/${id}`)
  },
  getUsageService: serviceId => {
    return api.get(`/api/candidate/get-usage-service/${serviceId}`)
  },
  recordPayment: data => {
    return api.post(`/api/candidate/record-payment`, data)
  },
  uploadCertificate: (serviceId, data) => {
    return api.post(`/api/candidate/upload-certificate/${serviceId}`, data)
  },
  uploadAndIssued: (serviceId, data) => {
    return api.post(`/api/candidate/upload-and-issued/${serviceId}`, data)
  },
  listServiceUsages: payload => {
    return api.post('/api/candidate/list-service-usages', payload)
  },
  certificateIssued: (data) => {
    return api.post(`/api/candidate/certificate-issued`, data)
  },
}

export { CandidateService }
