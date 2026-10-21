import axios, { AxiosResponse } from 'axios'
import { IDataResponse } from 'src/interfaces'
import {
  IPagedResult,
  IRoomType,
  IRoomTypeCreateRequest,
  IRoomTypeFilterParams,
  IRoomTypeSummary,
  IRoomTypeUpdateRequest
} from '../types/room-type.types'

export class RoomTypeApi {
  static getAll(params?: IRoomTypeFilterParams): Promise<AxiosResponse<IDataResponse<IPagedResult<IRoomType>>>> {
    return axios.get('/api/admin/roomtypes', { params })
  }

  static getOptions(): Promise<AxiosResponse<IDataResponse<IRoomTypeSummary[]>>> {
    return axios.get('/api/admin/roomtypes/options')
  }

  static getById(id: number): Promise<AxiosResponse<IDataResponse<IRoomType>>> {
    return axios.get(`/api/admin/roomtypes/${id}`)
  }

  static create(payload: IRoomTypeCreateRequest): Promise<AxiosResponse<IDataResponse<IRoomType>>> {
    return axios.post('/api/admin/roomtypes', payload)
  }

  static update(
    id: number,
    payload: IRoomTypeUpdateRequest
  ): Promise<AxiosResponse<IDataResponse<IRoomType>>> {
    return axios.put(`/api/admin/roomtypes/${id}`, payload)
  }

  static delete(id: number): Promise<AxiosResponse<void>> {
    return axios.delete(`/api/admin/roomtypes/${id}`)
  }
}

export class UploadApi {
  static uploadImage(file: File, folder = 'room-types'): Promise<AxiosResponse<IDataResponse<string>>> {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('folder', folder)
    return axios.post('/api/admin/upload/image', formData)
  }

  static uploadVr360Files(files: File[], folder = 'vr360'): Promise<AxiosResponse<IDataResponse<string[]>>> {
    const formData = new FormData()
    files.forEach((f) => formData.append('files', f))
    formData.append('folder', folder)
    return axios.post('/api/admin/upload/vr360', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }
}
