import { nameField, defaultListFields } from "../config";

export default {
  name: 'gender',
  label: 'gender',
  slug: 'gender',
  apiUrl: '/gender',
  fields: [nameField],
  pagination: true,
  listMethod: 'post',
  listFields: defaultListFields,
}
