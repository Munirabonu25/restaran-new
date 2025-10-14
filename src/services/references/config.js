import { required } from '@vuelidate/validators'

export const nameField = {
  key: 'name',
  label: 'name',
  children: [
    {
      key: 'lt',
      label: 'name.lt',
      type: 'input',
      validation: { required },
    },
    {
      key: 'uz',
      label: 'name.uz',
      type: 'input',
      validation: { required },
    },
    {
      key: 'ru',
      label: 'name.ru',
      type: 'input',
      validation: { required },
    },
    {
      key: 'en',
      label: 'name.en',
      type: 'input',
      validation: { required },
    },
  ],
}

export const defaultListFields = [
  {
    key: 'name.lt',
    label: 'name.lt',
  },
  {
    key: 'name.uz',
    label: 'name.uz',
  },
  {
    key: 'name.ru',
    label: 'name.ru',
  },
  {
    key: 'name.en',
    label: 'name.en',
  },
]

