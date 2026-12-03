import axios, { AxiosResponse } from 'axios'
import { IDataResponse } from 'src/interfaces'
import {
  IBooking,
  IBookingChangeRoomRequest,
  IBookingCreateRequest,
  IBookingPaymentDetail,
  IBookingRescheduleRequest,
  IBookingStatusRequest,
  IPaymentRecordRequest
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

  /** Ghi nhận thanh toán tại quầy (payment/record). */
  static recordPayment(
    id: number,
    payload: IPaymentRecordRequest
  ): Promise<AxiosResponse<IDataResponse<IBooking>>> {
    return axios.post(`/api/admin/bookings/${id}/payment/record`, payload)
  }

  /** Tải chi tiết booking (kèm payableAmount / paidAmount / payments). */
  static getDetail(id: number): Promise<AxiosResponse<IDataResponse<IBookingPaymentDetail>>> {
    return axios.get(`/api/admin/bookings/${id}`)
  }
}
