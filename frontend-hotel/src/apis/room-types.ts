import axios from 'axios'
import { TAxiosResponseData } from 'src/interfaces'

export interface IPublicRoomImage {
  id: number
  roomTypeId: number
  imageUrl: string | null
  thumbnailUrl: string | null
  isPrimary: boolean
  sortOrder: number
}

export interface IPublicAmenity {
  id: number
  code: string
  name: string
  icon: string | null
  description: string | null
  status: string
  sortOrder: number
}

export interface IPublicRoomType {
  id: number
  code: string
  name: string
  description: string | null
  area: number | null
  bedrooms: number | null
  bathrooms: number | null
  beds: number | null
  maxAdults: number | null
  maxChildren: number | null
  extraBeds: number | null
  bedType: string | null
  status: string
  vr360Url: string | null
  minPrice: number | null
  roomCount: number
  freeRooms: number
  primaryImage: string | null
  /** Slug dùng cho URL public: /rooms/{slug} (backend trả về, = code viết thường) */
  slug: string
  images: IPublicRoomImage[]
  amenities: IPublicAmenity[]
}

export interface IPublicRoomTypeParams {
  pageNumber?: number
  pageSize?: number
  keyword?: string
  minAdults?: number
  adults?: number
  children?: number
  fromDate?: string
  toDate?: string
  sortBy?: 'default' | 'price_asc' | 'price_desc' | 'area_desc' | 'name'
}

export interface IPublicRoomTypePaged {
  items: IPublicRoomType[]
  totalCount: number
  pageNumber: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface IPublicRoomTypeEnvelope {
  status: number
  message: string
  data: IPublicRoomTypePaged
}

export interface IPublicRoomPrice {
  id: number
  name: string
  startDate: string
  endDate: string
  price: number
  priceType: string
}

export interface IPublicRoomTypeDetail extends IPublicRoomType {
  /** Bảng giá theo mùa đang áp dụng của loại phòng */
  prices: IPublicRoomPrice[]
}

export interface IPublicRoomTypeDetailEnvelope {
  status: number
  message: string
  data: IPublicRoomTypeDetail | null
}

export interface IPublicRoomTypeDetailParams {
  fromDate?: string
  toDate?: string
}

export class RoomTypeApi {
  static getPublicList(
    params?: IPublicRoomTypeParams
  ): TAxiosResponseData<IPublicRoomTypeEnvelope> {
    return axios.get('/api/public/roomtypes', { params })
  }

  static getPublicDetail(
    slug: string,
    params?: IPublicRoomTypeDetailParams
  ): TAxiosResponseData<IPublicRoomTypeDetailEnvelope> {
    return axios.get(`/api/public/roomtypes/${encodeURIComponent(slug)}`, { params })
  }
}
