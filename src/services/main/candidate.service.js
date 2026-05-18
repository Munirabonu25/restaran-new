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
  update: payload => {
    return api.put(`/candidate/update`, payload)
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
  serviceUsageListMedicalExamination: payload => {
    return api.post(`/candidate-service-usage/list-medical-examination`, payload)
  },
  listPreparedCertificate: payload => {
    return api.post(`/candidate-service-usage/list-prepared-certificate`, payload)
  },
  listProcessCertificate: payload => {
    return api.post(`/candidate-service-usage/list-process-certificate`, payload)
  },
  changeExaminationStatus: (id, medicalExaminationStatus) => {
    return api.get(`/candidate-service-usage/change-examination-status/${id}?medicalExaminationStatus=${medicalExaminationStatus}`)
  },
  serviceUsageDelete: id => {
    return api.delete(`/candidate-service-usage/delete/${id}`)
  },
  certificateIssued: (data) => {
    return api.post(`/candidate/certificate-issued`, data)
  },
  updateExpireDate: (data) => {
    return api.post(`/candidate-service-usage/update-expire-date`, data)
  },
  changeCertificateFile: (id, data) => {
    return api.post(`/candidate/change-certificate-file/${id}`, data)
  },
  serviceUsageByCashBox: (data) => {
    return api.post(`/candidate-service-usage/by-cash-box`, data)
  },
  sendLaboratory: (data) => {
    return api.post(`/candidate/send-laboratory`, data)
  },
  bacteriologicLaboratoryIssued: (id) => {
    return api.get(`/candidate/bacteriologic-laboratory-issued/${id}`)
  },
  sendLaboratoryTestName: (data) => {
    return api.post(`/candidate/send-laboratory-test-name`, data)
  },
  listLaboratory: data => {
    return api.post(`/candidate-service-usage/list-laboratory`, data)
  },
  listLaboratoryTestName: data => {
    return api.post(`/candidate-service-usage/list-laboratory-test-name`, data)
  },
  uploadLaboratoryAnswer: (data) => {
    return api.post(`/candidate/upload-laboratory-answer`, data)
  },
  uploadLaboratoryTestNameAnswer: (data) => {
    return api.post(`/candidate/upload-laboratory-test-name-answer`, data)
  },
}

export { CandidateService }
