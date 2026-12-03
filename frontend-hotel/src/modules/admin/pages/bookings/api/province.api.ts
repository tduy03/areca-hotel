import axios, { AxiosResponse } from 'axios'

const BASE_URL = 'https://esgoo.net/api-tinhthanh'

export interface IProvinceDistrict {
  id: string
  name: string
  full_name: string
}

interface IEsgooResponse {
  error: number
  error_text: string
  data: IProvinceDistrict[]
}

const fetchEsoo = (key: '1' | '2' | '3', id: string): Promise<AxiosResponse<IEsgooResponse>> =>
  axios.get(`${BASE_URL}/${key}/${id}.htm`)

export class ProvinceApi {
  static getProvinces(): Promise<AxiosResponse<IEsgooResponse>> {
    return fetchEsoo('1', '0')
  }

  static getDistricts(provinceId: string): Promise<AxiosResponse<IEsgooResponse>> {
    return fetchEsoo('2', provinceId)
  }

  static getWards(districtId: string): Promise<AxiosResponse<IEsgooResponse>> {
    return fetchEsoo('3', districtId)
  }
}
