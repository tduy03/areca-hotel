import axios, { AxiosResponse } from 'axios'
import { IDataResponse } from 'src/interfaces'
import {
  IBookingConfirmRequest,
  IBookingCreateRequest,
  IBookingFilterParams,
  IBookingItem,
  IBookingPricePreviewRequest,
  IBookingPricePreviewResponse,
  IBookingUpdateRequest
} from '../types/booking.types'
import { IPagedResult } from '../../rooms/types/room.types'

export class BookingApi {
  static getList(
    params: IBookingFilterParams
  ): Promise<AxiosResponse<IDataResponse<IPagedResult<IBookingItem>>>> {
    return axios.get('/api/admin/bookings', { params })
  }

  static getById(id: number): Promise<AxiosResponse<IDataResponse<IBookingItem>>> {
    return axios.get(`/api/admin/bookings/${id}`)
  }

  static create(
    payload: IBookingCreateRequest
  ): Promise<AxiosResponse<IDataResponse<IBookingItem>>> {
    return axios.post('/api/admin/bookings', payload)
  }

  static confirm(
    id: number,
    payload?: IBookingConfirmRequest
  ): Promise<AxiosResponse<IDataResponse<IBookingItem>>> {
    return axios.post(`/api/admin/bookings/${id}/confirm`, payload || {})
  }

  static previewPrice(
    payload: IBookingPricePreviewRequest
  ): Promise<AxiosResponse<IDataResponse<IBookingPricePreviewResponse>>> {
    return axios.post('/api/admin/bookings/price-preview', payload)
  }

  static updateStatus(
    id: number,
    status: string
  ): Promise<AxiosResponse<IDataResponse<IBookingItem>>> {
    return axios.put(`/api/admin/bookings/${id}/status`, { status })
  }

  static cancel(id: number): Promise<AxiosResponse<IDataResponse<IBookingItem>>> {
    return axios.post(`/api/admin/bookings/${id}/cancel`)
  }

  static update(
    id: number,
    payload: IBookingUpdateRequest
  ): Promise<AxiosResponse<IDataResponse<IBookingItem>>> {
    return axios.put(`/api/admin/bookings/${id}`, payload)
  }

  static remove(id: number): Promise<AxiosResponse<IDataResponse<null>>> {
    return axios.delete(`/api/admin/bookings/${id}`)
  }
}
