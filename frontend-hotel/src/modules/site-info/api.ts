import axios, { AxiosResponse } from 'axios'
import { IDataResponse } from 'src/interfaces'
import { SiteInfo } from './types'

export class SiteInfoApi {
  static get(): Promise<AxiosResponse<IDataResponse<SiteInfo>>> {
    return axios.get('/api/siteinfo')
  }
}
