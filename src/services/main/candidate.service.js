import api from '@/services/api.service'

const CandidateService = {
  get: id => {
    return api.get(`/candidate/get/${id}`)
  },
  list: payload => {
    return api.post(`/candidate/list`, payload)
  },
  create: payload => {
    return api.post(`/candidate/create`, payload)
  },
  registration: payload => {
    return api.post(`/candidate/registration`, payload)
  },
  byPinfl: pinfl => {
    return api.get(`/candidate/by-pinfl?pinfl=${pinfl}`)
  },
  delete: id => {
    return api.delete(`/candidate/delete/${id}`)
  },
  getUsageService: serviceId => {
    return api.get(`/candidate/get-usage-service/${serviceId}`)
  },
  recordPayment: data => {
    return api.post(`/candidate/record-payment`, data)
  },
  medicalDocumentUpload: (serviceId, data) => {
    return api.post(`/candidate/medical-document-upload/${serviceId}`, data)
  },
  uploadLaboratoryAnswer: (serviceId, data) => {
    return api.post(`/candidate/upload-laboratory-answer/${serviceId}`, data)
  },
  diagnosedIllness: (serviceId, data) => {
    return api.post(`/candidate/diagnosed-illness/${serviceId}`, data)
  },
  uploadAndIssued: (serviceId, data) => {
    return api.post(`/candidate/upload-and-issued/${serviceId}`, data)
  },
  serviceUsageList: payload => {
    return api.post(`/candidate-service-usage/list`, payload)
  },
  certificateIssued: (data) => {
    return api.post(`/candidate/certificate-issued`, data)
  },
  serviceUsageByCashBox: (data) => {
    return api.post(`/candidate-service-usage/by-cash-box`, data)
  },
}

export { CandidateService }
