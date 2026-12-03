import axios, { AxiosResponse } from 'axios'
import { IDataResponse } from 'src/interfaces'
import {
  IPayment,
  IPaymentCreateRequest,
  IPaymentListParams,
  IPagedResult
} from '../types/payment.types'

export class PaymentApi {
  static getList(params: IPaymentListParams): Promise<AxiosResponse<IDataResponse<IPagedResult<IPayment>>>> {
    return axios.get('/api/admin/payments', { params })
  }

  static getByBookingId(bookingId: number): Promise<AxiosResponse<IDataResponse<IPayment[]>>> {
    return axios.get(`/api/admin/bookings/${bookingId}/payments`)
  }

  /** Ghi nhận thanh toán tại quầy (POST .../bookings/{id}/payment/record). */
  static create(payload: IPaymentCreateRequest): Promise<AxiosResponse<IDataResponse<IPayment>>> {
    return axios.post(`/api/admin/bookings/${payload.bookingId}/payment/record`, payload)
  }
}
