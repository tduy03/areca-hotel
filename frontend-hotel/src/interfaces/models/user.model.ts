import { IModel } from './model'

export interface IUserModel extends IModel {
  name: string
  userName?: string
  fullName?: string
  phone?: number
  role?: string
  roles?: Array<{
    id: number
    name: string
    code: string
    description?: string | null
  }>
  permissions?: string[]
  image?: string
  firstName?: string
  lastName?: string
  email?: string
  company?: {
    department?: string
    name?: string
  }
}

export interface ICredential {
  accessToken: string
  refreshToken: string
}
