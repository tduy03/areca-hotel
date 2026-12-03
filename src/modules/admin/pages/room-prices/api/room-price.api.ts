import axios, { AxiosResponse } from 'axios'
import { IDataResponse } from 'src/interfaces'
import {
  IBulkCloseInventoryRequest,
  IPagedResult,
  IRoomInventoryCloseItem,
  IRoomInventoryResponse,
  IRoomPrice,
  IRoomPriceCalendarResponse,
  IRoomPriceCreateRequest,
  IRoomPriceFilterRequest,
  IRoomPriceUpdateRequest,
  IUpdatePriceRangeRequest
} from '../types/room-price.types'

export class RoomPriceApi {
  static getAll(
    params: IRoomPriceFilterRequest
  ): Promise<AxiosResponse<IDataResponse<IPagedResult<IRoomPrice>>>> {
    return axios.get('/api/admin/roomprices', { params })
  }

  static getById(id: number): Promise<AxiosResponse<IDataResponse<IRoomPrice>>> {
    return axios.get(`/api/admin/roomprices/${id}`)
  }

  static getCalendar(
    fromDate: string,
    toDate: string,
    priceType?: string
  ): Promise<AxiosResponse<IDataResponse<IRoomPriceCalendarResponse>>> {
    return axios.get('/api/admin/roomprices/calendar', {
      params: { fromDate, toDate, priceType: priceType || undefined }
    })
  }

  static create(
    payload: IRoomPriceCreateRequest
  ): Promise<AxiosResponse<IDataResponse<IRoomPrice>>> {
    return axios.post('/api/admin/roomprices', payload)
  }

  static update(
    id: number,
    payload: IRoomPriceUpdateRequest
  ): Promise<AxiosResponse<IDataResponse<IRoomPrice>>> {
    return axios.put(`/api/admin/roomprices/${id}`, payload)
  }

  static updateRange(
    payload: IUpdatePriceRangeRequest
  ): Promise<AxiosResponse<IDataResponse<{ created: number }>>> {
    return axios.put('/api/admin/roomprices/range', payload)
  }

  static delete(id: number): Promise<AxiosResponse<void>> {
    return axios.delete(`/api/admin/roomprices/${id}`)
  }

  static getInventory(
    fromDate: string,
    toDate: string
  ): Promise<AxiosResponse<IDataResponse<IRoomInventoryResponse>>> {
    return axios.get('/api/admin/roomprices/inventory', {
      params: { fromDate, toDate }
    })
  }

  static updateInventory(
    items: IRoomInventoryCloseItem[]
  ): Promise<AxiosResponse<IDataResponse<{ saved: number }>>> {
    return axios.put('/api/admin/roomprices/inventory', { items })
  }

  static bulkCloseInventory(
    payload: IBulkCloseInventoryRequest
  ): Promise<AxiosResponse<IDataResponse<{ saved: number }>>> {
    return axios.post('/api/admin/roomprices/inventory/bulk-close', payload)
  }
}
