import AppSettings from '@/core/settings.json'
import api from './api.service'

const EIMZO_MAJOR = 3
const EIMZO_MINOR = 37

const getCookie = (cname) => {
  const name = cname + '='
  const decodedCookie = decodeURIComponent(document.cookie)
  const ca = decodedCookie.split(';')
  for (let c of ca) {
    while (c.charAt(0) == ' ') c = c.substring(1)
    if (c.indexOf(name) == 0) {
      return c.substring(name.length, c.length)
    }
  }
  return ''
}

const setCookie = (cname, cvalue) => {
  const now = new Date()
  now.setTime(now.getTime() + 3600 * 6000)
  const expires = 'expires=' + now.toUTCString()
  document.cookie = `${cname}=${cvalue};${expires};path=/`
}

const clearCookie = (name) => {
  document.cookie = `${name}=;path=/;expires=Thu, 01 Jan 1970 00:00:01 GMT;`
}

const checkEimzoVersion = async () => {
  return new Promise((resolve, reject) => {
    EIMZOClient.API_KEYS = AppSettings.api_keys
    EIMZOClient.checkVersion(
      (major, minor) => {
        const required = EIMZO_MAJOR * 100 + EIMZO_MINOR
        const installed = parseInt(major) * 100 + parseInt(minor)
        resolve(installed >= required)
      },
      (e, r) => reject(r || e),
    )
  })
}

const loadEimzoKeys = async () => {
  const keys = []

  return new Promise((resolve, reject) => {
    EIMZOClient.installApiKeys(
      function () {
        EIMZOClient.listAllUserKeys(
          (o, i) => 'itm-' + o.serialNumber + '-' + i,
          (itemId, vo) => {
            vo.expired = new Date(vo.validTo).getTime() < Date.now()
            keys.push(vo)
            return null
          },
          () => resolve(keys),
          (e, r) => reject(r || e),
        )
      },
      function (e, r) {
        reject(r || e)
      },
    )
  })
}

const signDataWithEIMZO = async (data, selectedKey) => {
  return new Promise((resolve, reject) => {
    const keyId = getCookie('keyId-' + selectedKey?.TIN)

    const onSuccess = pkcs7 => resolve(pkcs7)

    const onError = (e, r) => {
      clearCookie('keyId-' + selectedKey?.TIN)
      if (r && r.includes('BadPaddingException')) {
        reject('eimzo_password_error')
      } else if (r) {
        reject(r)
      } else {
        reject('Браузер не поддерживает технологию WebSocket.')
      }
    }

    if (!keyId) {
      EIMZOClient.loadKey(
        selectedKey,
        id => {
          EIMZOClient.createPkcs7(
            id,
            data,
            null,
            pkcs7 => {
              setCookie('keyId-' + selectedKey?.TIN, id)
              resolve(pkcs7)
            },
            onError,
          )
        },
        onError,
      )
    } else {
      EIMZOClient.createPkcs7(keyId, data, null, onSuccess, onError)
    }
  })
}

const getChallenge = () => {
  return api.get(`/api/v.1/gateway/eimzo/frontend/challenge`)
}

export {
  getCookie,
  setCookie,
  getChallenge,
  loadEimzoKeys,
  signDataWithEIMZO,
  checkEimzoVersion,
}
