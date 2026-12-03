import axios, { AxiosResponse } from 'axios'
import { IDataResponse } from 'src/interfaces'

export interface ILoginResponse {
  accessToken: string
  user: {
    id: number
    userName: string
    email: string | null
  }
}

export class AuthApi {
  static login(payload: {
    userName: string
    password: string
  }): Promise<AxiosResponse<IDataResponse<ILoginResponse>>> {
    return axios.post('/api/account/login', payload)
  }

  static logout(): Promise<AxiosResponse<void>> {
    return axios.post('/api/account/logout')
  }
}
