import { useCallback, useEffect, useRef, useState } from 'react'

import { UserApi } from '../api/user.api'
import { IUser } from '../types/user.types'

export const useUsers = () => {
  const [users, setUsers] = useState<IUser[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [keyword, setKeyword] = useState('')
  const [debouncedKeyword, setDebouncedKeyword] = useState('')
  const [status, setStatus] = useState<number | undefined>(undefined)
  const [roleCode, setRoleCode] = useState<string | undefined>(undefined)
  const [departmentId, setDepartmentId] = useState<number | undefined>(undefined)
  const [sortBy, setSortBy] = useState<string | undefined>(undefined)
  const [isDescending, setIsDescending] = useState<boolean | undefined>(undefined)

  const requestIdRef = useRef(0)

  // Real-time debounced search (300ms)
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedKeyword(keyword)
      setPage(1)
    }, 300)

    return () => {
      clearTimeout(handler)
    }
  }, [keyword])

  const fetchUsers = useCallback(async () => {
    const currentRequestId = ++requestIdRef.current

    try {
      setLoading(true)

      const response = await UserApi.getAll({
        pageNumber: page,
        pageSize,
        keyword: debouncedKeyword ? debouncedKeyword.trim() : undefined,
        status: status !== undefined ? status : undefined,
        roleCode: roleCode ? roleCode.trim() : undefined,
        departmentId: departmentId !== undefined ? departmentId : undefined,
        sortBy,
        isDescending
      })

      // Only latest request updates the state
      if (currentRequestId === requestIdRef.current) {
        if (response.data.status === 200 && response.data.data) {
          const result = response.data.data
          if ('items' in result) {
            setUsers(result.items ?? [])
            setTotal(result.totalCount ?? 0)
          } else if (Array.isArray(result)) {
            const items = result as IUser[]
            setUsers(items)
            setTotal(items.length)
          }
        }
      }
    } catch (error) {
      if (currentRequestId === requestIdRef.current) {
        console.error('Get users failed:', error)
      }
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setLoading(false)
      }
    }
  }, [page, pageSize, debouncedKeyword, status, roleCode, departmentId, sortBy, isDescending])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const onPageChange = (newPage: number, newPageSize?: number) => {
    setPage(newPage)
    if (newPageSize && newPageSize !== pageSize) {
      setPageSize(newPageSize)
    }
  }

  const onSearch = (value: string) => {
    setKeyword(value)
  }

  const onStatusChange = (val?: number) => {
    setStatus(val)
    setPage(1)
  }

  const onRoleChange = (val?: string) => {
    setRoleCode(val)
    setPage(1)
  }

  const onDepartmentChange = (val?: number) => {
    setDepartmentId(val)
    setPage(1)
  }

  const onTableChange = (pagination: any, filters: any, sorter: any) => {
    if (pagination.current && pagination.current !== page) {
      setPage(pagination.current)
    }
    if (pagination.pageSize && pagination.pageSize !== pageSize) {
      setPageSize(pagination.pageSize)
      setPage(1)
    }

    if (filters.roles !== undefined) {
      const selectedRole = filters.roles?.[0]
      setRoleCode(selectedRole ? String(selectedRole) : undefined)
      setPage(1)
    }

    if (filters.status !== undefined) {
      const selectedStatus = filters.status?.[0]
      setStatus(selectedStatus !== undefined && selectedStatus !== null ? Number(selectedStatus) : undefined)
      setPage(1)
    }

    if (filters.department !== undefined) {
      const selectedDepartment = filters.department?.[0]
      setDepartmentId(selectedDepartment !== undefined && selectedDepartment !== null ? Number(selectedDepartment) : undefined)
      setPage(1)
    }

    if (sorter && sorter.field) {
      setSortBy(sorter.field)
      setIsDescending(sorter.order === 'descend')
    } else {
      setSortBy(undefined)
      setIsDescending(undefined)
    }
  }

  const onResetFilters = () => {
    setKeyword('')
    setDebouncedKeyword('')
    setStatus(undefined)
    setRoleCode(undefined)
    setDepartmentId(undefined)
    setSortBy(undefined)
    setIsDescending(undefined)
    setPage(1)
  }

  const hasActiveFilters = Boolean(keyword || debouncedKeyword || status !== undefined || roleCode || departmentId !== undefined || sortBy)

  return {
    users,
    loading,
    page,
    pageSize,
    total,
    keyword,
    status,
    roleCode,
    departmentId,
    hasActiveFilters,
    setKeyword,
    onSearch,
    onStatusChange,
    onRoleChange,
    onDepartmentChange,
    onPageChange,
    onTableChange,
    onResetFilters,
    refetch: fetchUsers
  }
}
