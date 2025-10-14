import { nameField, defaultListFields } from "../config";

export default {
  name: 'bank',
  label: 'bank',
  slug: 'bank',
  apiUrl: '/api/bank',
  fields: [nameField],
  pagination: true,
  listMethod: 'post',
  listFields: defaultListFields,
}
