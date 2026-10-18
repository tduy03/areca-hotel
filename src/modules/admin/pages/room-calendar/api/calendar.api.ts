import axios, { AxiosResponse } from 'axios'
import { IDataResponse } from 'src/interfaces'
import { ICalendarResponse } from '../types/calendar.types'

export class CalendarApi {
  static getRange(
    startDate: string,
    endDate: string
  ): Promise<AxiosResponse<IDataResponse<ICalendarResponse>>> {
    return axios.get('/api/admin/calendar', {
      params: { startDate, endDate }
    })
  }
}
