import { AxiosError } from 'axios'
import qs, { IStringifyOptions } from 'qs'
import { ValidationError } from 'yup'
import { IErrorResponse } from 'src/interfaces'
import { env } from 'src/constants/env'

/**
 * alphabeticalSort option of qs module
 * @param {String} a
 * @param {String} b
 */
export const alphabeticalSort = (a: string, b: string) => {
  return a.localeCompare(b)
}

// =================================================================================
/**
 * Check input is Object or not
 * @param {Any} obj
 * @return {Boolean}
 */
export const isObject = <T>(obj: T): boolean =>
  obj && typeof obj === 'object' && !Array.isArray(obj)

// =================================================================================
/**
 * Valid input is an Object
 * @param {Any} arr
 * @return {Object}
 */
export const ensureObject = <T, D>(obj:T, defaultValue?:D) =>
  isObject(obj) ? obj : isObject(defaultValue) ? defaultValue : {}

// =================================================================================
/**
 * Valid input is an Object
 * @param {Any} arr
 * @return {Object}
 */
export const ensureArray = <T>(array:T) =>
  Array.isArray(array) ? array : []

// =================================================================================
/**
 * Compare two object, true if match
 * @param {Object} obj1
 * @param {Object} obj2
 * @return {Boolean}
 */
export const compareObj = <T, K>(obj1: T, obj2: K): boolean => {
  const options: IStringifyOptions = {
    arrayFormat: 'repeat',
    sort: alphabeticalSort
  }
  return (
    qs.stringify(ensureObject(obj1), options) ===
    qs.stringify(ensureObject(obj2), options)
  )
}

// ------------------------------------------------------------------------------------

export const convertErrorYup = <T>(error: ValidationError): T => {
  const errors: T = {} as T
  error.inner.forEach((err: ValidationError) => {
    if (err.path && !errors[err.path as keyof T]) {
      (errors as any)[err.path] = err.message
    }
  })
  return errors
}

export const convertErrorAPI = (error: AxiosError<IErrorResponse>) => {
  return error?.response?.data?.message || ''
}

export const truncate = (string?: string, maxWidth?: number): string => {
  if (!string) return ''

  if (string.length <= (maxWidth || 0)) {
    return string
  }

  return string.slice(0, maxWidth) + '...'
}

export const upperCase = <T>(str?: T): string => {
  if (!str) return ''
  return str?.toString().toUpperCase()
}

export const formatImage = (imgUrl?: string) => {
  if (!imgUrl) {
    return ''
  }

  if (/^(?:https?:)?\/\//i.test(imgUrl)) {
    return imgUrl
  }

  if (imgUrl.includes('upload')) {
    const base = (env.VITE_APP_API_DNS || '').replace(/\/+$/, '')
    return `${base}/${imgUrl.replace(/^\/+/, '')}`
  }

  return imgUrl
}

export const isExistValue = (
  data: any,
  additional?: any[],
  option = ['', null, undefined]
) => {
  if (additional?.length) {
    return ![...option, ...additional].includes(data)
  }

  return !option.includes(data)
}

export const formatCountDisplay = (count?: number) => {
  if (!count) return 0

  return count > 100 ? '100+' : count
}
