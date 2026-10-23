import axios, { AxiosResponse } from 'axios'
import { IDataResponse } from 'src/interfaces'
import { IPagedResult } from '../../rooms/types/room.types'
import {
  IBookingNotificationItem,
  INotificationFilterParams
} from '../types/notification.types'

export class NotificationApi {
  static getList(
    params: INotificationFilterParams
  ): Promise<AxiosResponse<IDataResponse<IPagedResult<IBookingNotificationItem>>>> {
    return axios.get('/api/admin/booking-notifications', { params })
  }

  static getById(id: number): Promise<AxiosResponse<IDataResponse<IBookingNotificationItem>>> {
    return axios.get(`/api/admin/booking-notifications/${id}`)
  }

  static resend(id: number): Promise<AxiosResponse<IDataResponse<IBookingNotificationItem>>> {
    return axios.post(`/api/admin/booking-notifications/${id}/resend`)
  }
}
