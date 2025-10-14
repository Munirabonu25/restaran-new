import api from '@/services/api.service'

export function createRefService(config) {
  const main = config?.withBaseUrl ? '' : ''

  return {
    list(body) {
      const method = config.listMethod || 'post'
      const endpoint = config.listEndpoint || 'list'
      return api[method](`${main}${config.apiUrl}/${endpoint}`, body)
    },

    get(id) {
      return api.get(`${main}${config.apiUrl}/get/${id}`)
    },

    create(data) {
      if (config.isFormData) {
        const formData = new FormData()
        for (const key in data) {
          formData.append(key, data[key])
        }
        return api.formData(`${main}${config.apiUrl}/create`, formData)
      } else {
        return api.post(`${main}${config.apiUrl}/create`, data)
      }
    },

    update(data) {
      if (config.isFormData) {
        const formData = new FormData()
        for (const key in data) {
          formData.append(key, data[key])
        }
        return api.formData(`${main}/${config.apiUrl}/update`, formData)
      }
      return api.put(`${main}${config.apiUrl}/update`, data)
    },

    delete(id) {
      return api.delete(`${main}${config.apiUrl}/delete/${id}`)
    }
  }
}
