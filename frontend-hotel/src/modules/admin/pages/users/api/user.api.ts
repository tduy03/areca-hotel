import axios, { AxiosResponse } from 'axios'

import { IDataResponse } from 'src/interfaces'
import {
  ICreateUserRequest,
  IUser,
  IUserFilterParams,
  IUserUpdateRequest,
  IPagedResult
} from '../types/user.types'

export class UserApi {
  static getAll(params?: IUserFilterParams): Promise<AxiosResponse<IDataResponse<IPagedResult<IUser>>>> {
    return axios.get('/api/admin/user', { params })
  }

  static getById(id: number): Promise<AxiosResponse<IDataResponse<IUser>>> {
    return axios.get(`/api/admin/user/${id}`)
  }

  static create(
    payload: ICreateUserRequest
  ): Promise<AxiosResponse<IDataResponse<IUser>>> {
    return axios.post('/api/admin/user', payload)
  }

  static update(
    id: number,
    payload: IUserUpdateRequest
  ): Promise<AxiosResponse<IDataResponse<IUser>>> {
    return axios.put(`/api/admin/user/${id}`, payload)
  }

  static delete(id: number): Promise<AxiosResponse<void>> {
    return axios.delete(`/api/admin/user/${id}`)
  }

  static toggleStatus(
    id: number,
    currentStatus: number
  ): Promise<AxiosResponse<IDataResponse<IUser>>> {
    const nextStatus = currentStatus === 1 ? 0 : 1
    return axios.put(`/api/admin/user/${id}`, { status: nextStatus })
  }
}
