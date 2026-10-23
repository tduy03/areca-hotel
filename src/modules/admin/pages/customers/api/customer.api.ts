import axios, { AxiosResponse } from 'axios'
import { IDataResponse } from 'src/interfaces'
import {
  ICustomer,
  ICustomerCreateRequest,
  ICustomerUpdateRequest,
  ICustomerFilterParams,
  IPagedResult,
  ICustomerBookingSummary
} from '../types/customer.types'

export class CustomerApi {
  static getAll(params: ICustomerFilterParams): Promise<AxiosResponse<IDataResponse<IPagedResult<ICustomer>>>> {
    return axios.get('/api/admin/customers', { params })
  }

  static getById(id: number): Promise<AxiosResponse<IDataResponse<ICustomer>>> {
    return axios.get(`/api/admin/customers/${id}`)
  }

  static getBookings(customerId: number): Promise<AxiosResponse<IDataResponse<ICustomerBookingSummary[]>>> {
    return axios.get(`/api/admin/customers/${customerId}/bookings`)
  }

  static create(payload: ICustomerCreateRequest): Promise<AxiosResponse<IDataResponse<ICustomer>>> {
    return axios.post('/api/admin/customers', payload)
  }

  static update(id: number, payload: ICustomerUpdateRequest): Promise<AxiosResponse<IDataResponse<ICustomer>>> {
    return axios.put(`/api/admin/customers/${id}`, payload)
  }

  static delete(id: number): Promise<AxiosResponse<void>> {
    return axios.delete(`/api/admin/customers/${id}`)
  }

  static findOrCreate(email?: string | null, phone?: string | null): Promise<AxiosResponse<IDataResponse<ICustomer>>> {
    return axios.post('/api/admin/customers/find-or-create', { email, phone })
  }
}
