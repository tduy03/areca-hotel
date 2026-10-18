import axios, { AxiosResponse } from 'axios'
import { IDataResponse } from 'src/interfaces'
import {
  IBooking,
  IBookingChangeRoomRequest,
  IBookingCreateRequest,
  IBookingRescheduleRequest,
  IBookingStatusRequest
} from '../types/calendar.types'

export class BookingApi {
  static getById(id: number): Promise<AxiosResponse<IDataResponse<IBooking>>> {
    return axios.get(`/api/admin/bookings/${id}`)
  }

  static create(
    payload: IBookingCreateRequest
  ): Promise<AxiosResponse<IDataResponse<IBooking>>> {
    return axios.post('/api/admin/bookings', payload)
  }

  static reschedule(
    id: number,
    payload: IBookingRescheduleRequest
  ): Promise<AxiosResponse<IDataResponse<IBooking>>> {
    return axios.put(`/api/admin/bookings/${id}/reschedule`, payload)
  }

  static changeRoom(
    id: number,
    payload: IBookingChangeRoomRequest
  ): Promise<AxiosResponse<IDataResponse<IBooking>>> {
    return axios.put(`/api/admin/bookings/${id}/change-room`, payload)
  }

  static setStatus(
    id: number,
    payload: IBookingStatusRequest
  ): Promise<AxiosResponse<IDataResponse<IBooking>>> {
    return axios.put(`/api/admin/bookings/${id}/status`, payload)
  }

  static cancel(id: number): Promise<AxiosResponse<IDataResponse<IBooking>>> {
    return axios.post(`/api/admin/bookings/${id}/cancel`)
  }
}
