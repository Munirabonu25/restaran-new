import api from '@/services/api.service'

const CandidateService = {
  get: id => {
    return api.get(`/api/candidate/get/${id}`)
  },
  list: payload => {
    return api.post('/api/candidate/list', payload)
  },
  create: payload => {
    return api.post('/api/candidate/create', payload)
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
  medicalDocumentUpload: (serviceId, data) => {
    return api.post(`/api/candidate/medical-document-upload/${serviceId}`, data)
  },
  uploadLaboratoryAnswer: (serviceId, data) => {
    return api.post(`/api/candidate/upload-laboratory-answer/${serviceId}`, data)
  },
  diagnosedIllness: (serviceId, data) => {
    return api.post(`/api/candidate/diagnosed-illness/${serviceId}`, data)
  },
  uploadAndIssued: (serviceId, data) => {
    return api.post(`/api/candidate/upload-and-issued/${serviceId}`, data)
  },
  serviceUsageList: payload => {
    return api.post('/api/candidate-service-usage/list', payload)
  },
  certificateIssued: (data) => {
    return api.post(`/api/candidate/certificate-issued`, data)
  },
  serviceUsageByCashBox: (data) => {
    return api.post(`/api/candidate-service-usage/by-cash-box`, data)
  },
}

export { CandidateService }
