import { TokenService } from '@/services/token.service'
import dayjs from 'dayjs'
import duration from 'dayjs/plugin/duration'

dayjs.extend(duration)

const cutText = (text: string, length: number) => {
  if (text.split(' ').length > 1) {
    const string = text.substring(0, length)
    const splitText = string.split(' ')
    splitText.pop()
    return splitText.join(' ') + '...'
  } else {
    return text
  }
}

const formatDate = (date: string, format: string) => {
  return dayjs(date).format(format)
}

const capitalizeFirstLetter = (string: string) => {
  if (string) {
    return string.charAt(0).toUpperCase() + string.slice(1)
  } else {
    return ''
  }
}

const onlyNumber = (string: string) => {
  if (string) {
    return string.replace(/\D/g, '')
  } else {
    return ''
  }
}

const formatCurrency = (number: number) => {
  if (number) {
    const formattedNumber = number.toString().replace(/\D/g, '')
    const rest = formattedNumber.length % 3
    let currency = formattedNumber.substr(0, rest)
    const thousand = formattedNumber.substr(rest).match(/\d{3}/g)
    let separator

    if (thousand) {
      separator = rest ? '.' : ''
      currency += separator + thousand.join('.')
    }

    return currency
  } else {
    return ''
  }
}

const timeAgo = (time: string) => {
  const date = new Date((time || '').replace(/-/g, '/').replace(/[TZ]/g, ' '))
  const diff = (new Date().getTime() - date.getTime()) / 1000
  const dayDiff = Math.floor(diff / 86400)

  if (isNaN(dayDiff) || dayDiff < 0 || dayDiff >= 31) {
    return dayjs(time).format('MMMM DD, YYYY')
  }

  return (
    (dayDiff === 0 &&
      ((diff < 60 && 'just now') ||
        (diff < 120 && '1 minute ago') ||
        (diff < 3600 && Math.floor(diff / 60) + ' minutes ago') ||
        (diff < 7200 && '1 hour ago') ||
        (diff < 86400 && Math.floor(diff / 3600) + ' hours ago'))) ||
    (dayDiff === 1 && 'Yesterday') ||
    (dayDiff < 7 && dayDiff + ' days ago') ||
    (dayDiff < 31 && Math.ceil(dayDiff / 7) + ' weeks ago')
  )
}

const diffTimeByNow = (time: string) => {
  const startDate = dayjs(dayjs().format('YYYY-MM-DD HH:mm:ss').toString())
  const endDate = dayjs(dayjs(time).format('YYYY-MM-DD HH:mm:ss').toString())

  const duration = dayjs.duration(endDate.diff(startDate))
  const milliseconds = Math.floor(duration.asMilliseconds())

  const days = Math.round(milliseconds / 86400000)
  const hours = Math.round((milliseconds % 86400000) / 3600000)
  let minutes = Math.round(((milliseconds % 86400000) % 3600000) / 60000)
  const seconds = Math.round((((milliseconds % 86400000) % 3600000) % 60000) / 1000)

  if (seconds < 30 && seconds >= 0) {
    minutes += 1
  }

  return {
    days: days.toString().length < 2 ? '0' + days : days,
    hours: hours.toString().length < 2 ? '0' + hours : hours,
    minutes: minutes.toString().length < 2 ? '0' + minutes : minutes,
    seconds: seconds.toString().length < 2 ? '0' + seconds : seconds,
  }
}

const isset = (obj: object | string) => {
  if (obj !== null && obj !== undefined) {
    if (typeof obj === 'object' || Array.isArray(obj)) {
      return Object.keys(obj).length
    } else {
      return obj.toString().length
    }
  }

  return false
}

const toRaw = (obj: object) => {
  return JSON.parse(JSON.stringify(obj))
}

const randomNumbers = (from: number, to: number, length: number) => {
  const numbers = [0]
  for (let i = 1; i < length; i++) {
    numbers.push(Math.ceil(Math.random() * (from - to) + to))
  }

  return numbers
}

const toRGB = (value: string) => {
  return parseColor(value).color.join(' ')
}

const stringToHTML = (arg: string) => {
  const parser = new DOMParser(),
    DOM = parser.parseFromString(arg, 'text/html')
  return DOM.body.childNodes[0] as HTMLElement
}

const slideUp = (el: HTMLElement, duration = 300, callback = (el: HTMLElement) => { }) => {
  el.style.transitionProperty = 'height, margin, padding'
  el.style.transitionDuration = duration + 'ms'
  el.style.height = el.offsetHeight + 'px'
  el.offsetHeight
  el.style.overflow = 'hidden'
  el.style.height = '0'
  el.style.paddingTop = '0'
  el.style.paddingBottom = '0'
  el.style.marginTop = '0'
  el.style.marginBottom = '0'
  window.setTimeout(() => {
    el.style.display = 'none'
    el.style.removeProperty('height')
    el.style.removeProperty('padding-top')
    el.style.removeProperty('padding-bottom')
    el.style.removeProperty('margin-top')
    el.style.removeProperty('margin-bottom')
    el.style.removeProperty('overflow')
    el.style.removeProperty('transition-duration')
    el.style.removeProperty('transition-property')
    callback(el)
  }, duration)
}

const slideDown = (el: HTMLElement, duration = 300, callback = (el: HTMLElement) => { }) => {
  el.style.removeProperty('display')
  let display = window.getComputedStyle(el).display
  if (display === 'none') display = 'block'
  el.style.display = display
  let height = el.offsetHeight
  el.style.overflow = 'hidden'
  el.style.height = '0'
  el.style.paddingTop = '0'
  el.style.paddingBottom = '0'
  el.style.marginTop = '0'
  el.style.marginBottom = '0'
  el.offsetHeight
  el.style.transitionProperty = 'height, margin, padding'
  el.style.transitionDuration = duration + 'ms'
  el.style.height = height + 'px'
  el.style.removeProperty('padding-top')
  el.style.removeProperty('padding-bottom')
  el.style.removeProperty('margin-top')
  el.style.removeProperty('margin-bottom')
  window.setTimeout(() => {
    el.style.removeProperty('height')
    el.style.removeProperty('overflow')
    el.style.removeProperty('transition-duration')
    el.style.removeProperty('transition-property')
    callback(el)
  }, duration)
}

// const getNameByLocal = (obj, paramName = 'name') => {
// 	let locale = TokenService.getLocale() || 'ru'
// 	let correctLocale = locale.charAt(0).toUpperCase() + locale.slice(1)
// 	return obj?.[`${paramName}${correctLocale}`] ?? obj?.[`${paramName}Ru`]
// }

const getNameByLocal = (obj: any, paramName = 'name') => {
  const locale = TokenService.getLocale().toLowerCase()

  const value = obj?.[paramName]?.[locale]

  if (!value && locale !== 'uz') {
    return obj?.[paramName]?.['uz']
  }

  return value
}

const getSelectLabel = (option: any, paramName = 'name', withTranslation = true) => {
  if (withTranslation) {
    return getNameByLocal(option, paramName)
  } else {
    return option?.[paramName]
  }
}

const getTranslateCode = (locale: string) => {
  switch (locale) {
    case 'uz':
      return 'UZ_LATN'
    case 'ru':
      return 'RU'
    case 'en':
      return 'EN'
    case 'cyrl':
      return 'UZ_CYRL'
    default:
      return 'UZ_LATN'
  }
}

const getLabelTranslates = (option: any, defaultName: string) => {
  const locale = getTranslateCode((TokenService.getLocale() || 'ru').toLowerCase())
  const value = option?.translates?.find((item: any) => item?.languageCode === locale)?.name || option?.[defaultName]
  return value
}

const formatNumberWithSpaces = (value: any, symbol = ' ') => {
  if (value === null || value === undefined || value === '') return ''

  // faqat raqam, nuqta va minus belgini qoldiramiz
  let numberString = String(value).replace(/[^\d.-]/g, '')

  if (!numberString || isNaN(Number(numberString))) {
    return ''
  }

  const rounded = Number(numberString)

  // 3 xonadan keyin belgi (space, comma va h.k.)
  return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, symbol)
}

const setTodaysDate = (days = 0) => {
  const today = new Date()
  today.setDate(today.getDate() + parseInt(days as any))

  const pad = (n: any) => String(n).padStart(2, '0')

  const day = pad(today.getDate())
  const month = pad(today.getMonth() + 1)
  const year = today.getFullYear()

  return `${day}-${month}-${year}`
}

const mapNameToLabel = (list: any) =>
  list.map((item: any) => ({
    ...item,
    label: item.name,
    children: item.children && item.children.length > 0 ? mapNameToLabel(item.children) : undefined
  }))

const deepMap = (array: any, deepKey: any, cb: any) =>
  array.map((elem: any) => {
    if (Array.isArray(elem[deepKey])) {
      return {
        ...cb(elem, true, elem[deepKey]),
        [deepKey]: deepMap(elem[deepKey], deepKey, cb),
      }
    }

    return cb(elem, false)
  })

const treeListWithDisabledIds = (list: any, ids: any) => {
  return deepMap(list, 'children', (item: any) => ({
    ...item,
    disabled: ids.includes(item.id),
  }))
}

const listWithDisabledIds = (list: any, ids: any) => {
  return list?.map((item: any) => ({ ...item, disabled: ids.includes(item.id) }))
}

// @ts-ignore
Array.prototype.deepFind = function (deepKey: any, cb: any) {
  let found

  const someCb = (elem: any) => {
    if (cb(elem)) {
      found = elem
      return true
    }

    if (Array.isArray(elem?.[deepKey])) {
      return elem[deepKey].some(someCb)
    }

    return false
  }

  this.some(someCb)

  return found
}

const disableFutureDates = (ts: any) => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return ts > today.getTime()
}

const blobToBase64 = (blob: any) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

const downloadPdfFromBase64 = (base64: any, fileName = "document.pdf") => {
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);

  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }

  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: "application/pdf" });

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = fileName;

  document.body.appendChild(link);
  link.click();

  URL.revokeObjectURL(link.href);
  document.body.removeChild(link);
};

const bgBlur = ({ color, imgUrl, blur = 6 }: any) => {
  if (imgUrl) {
    return {
      position: 'relative',
      backgroundImage: `url(${imgUrl})`,
      '&::before': {
        top: 0,
        left: 0,
        zIndex: 9,
        content: '""',
        width: '100%',
        height: '100%',
        position: 'absolute',
        backgroundColor: color,
        backdropFilter: `blur(${blur}px)`,
        WebkitBackdropFilter: `blur(${blur}px)`,
      },
    }
  }
  return {
    backgroundColor: color,
    backdropFilter: `blur(${blur}px)`,
    WebkitBackdropFilter: `blur(${blur}px)`,
  }
}

export {
  isset,
  toRaw,
  toRGB,
  bgBlur,
  cutText,
  deepMap,
  timeAgo,
  slideUp,
  slideDown,
  formatDate,
  onlyNumber,
  stringToHTML,
  blobToBase64,
  randomNumbers,
  diffTimeByNow,
  setTodaysDate,
  formatCurrency,
  mapNameToLabel,
  getSelectLabel,
  disableFutureDates,
  getLabelTranslates,
  listWithDisabledIds,
  capitalizeFirstLetter,
  downloadPdfFromBase64,
  formatNumberWithSpaces,
  treeListWithDisabledIds
}
