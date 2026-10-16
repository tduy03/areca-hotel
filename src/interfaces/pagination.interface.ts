import { AxiosResponse } from 'axios'

export interface IPaginationQuery {
  page?: number
  pageSize?: number
  [key: string]: any
}

export interface IDataResponse<T> {
  status?: number
  message?: string
  data?: T
}

export interface IResponseList<T = any> {
  data: T
  success?: boolean
}

export interface IErrorResponse {
  code: number
  message: string
}

export type TAxiosResponseData<T = any> = Promise<AxiosResponse<T>>
export type TAxiosResponsePagination<T = any> = Promise<AxiosResponse<IDataResponse<T>>>
export type TAxiosResponseList<T = any> = Promise<AxiosResponse<T[]>>
