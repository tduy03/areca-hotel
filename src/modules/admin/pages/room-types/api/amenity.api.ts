import axios, { AxiosResponse } from 'axios'
import { IDataResponse } from 'src/interfaces'
import {
  IAmenity,
  IAmenityCreateRequest,
  IAmenityFilterParams,
  IAmenityUpdateRequest,
  IPagedResult
} from '../types/room-type.types'

export class AmenityApi {
  static getAll(params?: IAmenityFilterParams): Promise<AxiosResponse<IDataResponse<IPagedResult<IAmenity>>>> {
    return axios.get('/api/admin/amenities', { params })
  }

  static getOptions(): Promise<AxiosResponse<IDataResponse<IAmenity[]>>> {
    return axios.get('/api/admin/amenities/options')
  }

  static getById(id: number): Promise<AxiosResponse<IDataResponse<IAmenity>>> {
    return axios.get(`/api/admin/amenities/${id}`)
  }

  static create(payload: IAmenityCreateRequest): Promise<AxiosResponse<IDataResponse<IAmenity>>> {
    return axios.post('/api/admin/amenities', payload)
  }

  static update(
    id: number,
    payload: IAmenityUpdateRequest
  ): Promise<AxiosResponse<IDataResponse<IAmenity>>> {
    return axios.put(`/api/admin/amenities/${id}`, payload)
  }

  static delete(id: number): Promise<AxiosResponse<void>> {
    return axios.delete(`/api/admin/amenities/${id}`)
  }
}
