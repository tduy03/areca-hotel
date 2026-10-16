import axios, { AxiosResponse } from 'axios'
import { IDataResponse } from 'src/interfaces'
import {
  ActivityLogResponse,
  ClearActivityLogsRequest,
  CreateActivityLogRequest,
  GetActivityLogsRequest,
  PagedResult
} from '../types/activity-log.types'

export class ActivityLogsApi {
  static create(
    payload: CreateActivityLogRequest
  ): Promise<AxiosResponse<IDataResponse<ActivityLogResponse>>> {
    return axios.post('/api/admin/ActivityLogs', payload)
  }

  static getAll(
    params: GetActivityLogsRequest
  ): Promise<AxiosResponse<IDataResponse<PagedResult<ActivityLogResponse>>>> {
    return axios.get('/api/admin/ActivityLogs', { params })
  }

  static clear(
    params: ClearActivityLogsRequest
  ): Promise<AxiosResponse<IDataResponse<number>>> {
    return axios.delete('/api/admin/ActivityLogs', { params })
  }
}
