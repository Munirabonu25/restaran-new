import api from '@/services/api.service';

const ZetReportService = {
  close: id => {
    return api.get(`/zet-report/close/${id}`);
  },
  get: id => {
    return api.get(`/zet-report/get/${id}`);
  },
  status: id => {
    return api.get(`/zet-report/status/${id}`);
  },
  xReport: id => {
    return api.get(`/zet-report/x-report/${id}`);
  },
  create: id => {
    return api.get(`/zet-report/create/${id}`);
  },
  plasmaLabPayment: (id, payload) => {
    return api.post(`/plasma-lab-payment/create/${id}`, payload);
  },
};

export { ZetReportService };
