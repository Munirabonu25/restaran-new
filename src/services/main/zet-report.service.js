import api from '@/services/api.service';

const ZetReportService = {
  close: id => {
    return api.get(`/api/zet-report/close/${id}`);
  },
  status: id => {
    return api.get(`/api/zet-report/status/${id}`);
  },
  xReport: id => {
    return api.get(`/api/zet-report/x-report/${id}`);
  },
  create: id => {
    return api.get(`/api/zet-report/create/${id}`);
  },
};

export { ZetReportService };
