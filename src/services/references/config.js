import { required } from '@vuelidate/validators'

export const nameField = {
  key: 'localeName',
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
    key: 'localeName.lt',
    label: 'name.lt',
  },
  {
    key: 'localeName.uz',
    label: 'name.uz',
  },
  {
    key: 'localeName.ru',
    label: 'name.ru',
  },
  {
    key: 'localeName.en',
    label: 'name.en',
  },
]

