import axios, { AxiosResponse } from 'axios'
import { IDataResponse } from 'src/interfaces'
import {
  IRoom,
  IRoomCreateRequest,
  IRoomFilterRequest,
  IRoomOption,
  IRoomUpdateRequest,
  IPagedResult
} from '../types/room.types'

export class RoomApi {
  static getAll(
    params: IRoomFilterRequest
  ): Promise<AxiosResponse<IDataResponse<IPagedResult<IRoom>>>> {
    return axios.get('/api/admin/rooms', { params })
  }

  static getById(id: number): Promise<AxiosResponse<IDataResponse<IRoom>>> {
    return axios.get(`/api/admin/rooms/${id}`)
  }

  static getOptions(): Promise<AxiosResponse<IDataResponse<IRoomOption[]>>> {
    return axios.get('/api/admin/rooms/options')
  }

  static create(
    payload: IRoomCreateRequest
  ): Promise<AxiosResponse<IDataResponse<IRoom>>> {
    return axios.post('/api/admin/rooms', payload)
  }

  static update(
    id: number,
    payload: IRoomUpdateRequest
  ): Promise<AxiosResponse<IDataResponse<IRoom>>> {
    return axios.put(`/api/admin/rooms/${id}`, payload)
  }

  static delete(id: number): Promise<AxiosResponse<void>> {
    return axios.delete(`/api/admin/rooms/${id}`)
  }
}
