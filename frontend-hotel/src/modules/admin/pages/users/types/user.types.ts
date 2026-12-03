export interface IUserRole {
  id: number
  name: string
  code: string
  description: string | null
}

export interface IUser {
  id: number
  userName: string
  password: string | null
  email: string
  fullName: string
  phone: string
  status: number
  departmentId?: number | null
  departmentCode?: string | null
  departmentName?: string | null
  createdAt: string
  updatedAt: string | null
  roles: IUserRole[]
}

export interface ICreateUserRequest {
  userName: string
  password: string
  email: string
  fullName: string
  phone: string
  status: number
  departmentId?: number | null
  roleCode?: string
  roleCodes: string[]
}

export interface IUserUpdateRequest {
  userName?: string
  password?: string
  email?: string
  fullName?: string
  phone?: string
  status?: number
  departmentId?: number | null
  clearDepartment?: boolean
  roleCode?: string
  roleCodes?: string[]
}

export interface IPagedResult<T> {
  items: T[]
  totalCount: number
  pageNumber: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface IUserFilterParams {
  pageNumber?: number
  page?: number
  pageSize?: number
  keyword?: string
  search?: string
  status?: number
  departmentId?: number
  roleCode?: string
  sortBy?: string
  isDescending?: boolean
}
