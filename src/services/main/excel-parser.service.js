import api from '@/services/api.service'

const ExcelParserService = {
  newItemsFromExcel: payload => {
    return api.post('/excel-parser/new-items', payload)
  },
  newIncomeFromExcel: payload => {
    return api.post('/excel-parser/items-for-income', payload)
  },
}

export { ExcelParserService }
