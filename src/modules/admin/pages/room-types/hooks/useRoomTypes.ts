import { useCallback, useEffect, useRef, useState } from 'react'
import { RoomTypeApi } from '../api/room-type.api'
import { IRoomType } from '../types/room-type.types'

export const useRoomTypes = () => {
  const [items, setItems] = useState<IRoomType[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [keyword, setKeyword] = useState('')
  const [debouncedKeyword, setDebouncedKeyword] = useState('')
  const [status, setStatus] = useState<string | undefined>(undefined)
  const [sortBy, setSortBy] = useState<string | undefined>(undefined)
  const [isDescending, setIsDescending] = useState<boolean | undefined>(undefined)

  const requestIdRef = useRef(0)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedKeyword(keyword)
      setPage(1)
    }, 300)

    return () => {
      clearTimeout(handler)
    }
  }, [keyword])

  const fetchItems = useCallback(async () => {
    const currentRequestId = ++requestIdRef.current

    try {
      setLoading(true)

      const response = await RoomTypeApi.getAll({
        pageNumber: page,
        pageSize,
        keyword: debouncedKeyword ? debouncedKeyword.trim() : undefined,
        status,
        sortBy,
        isDescending
      })

      if (currentRequestId === requestIdRef.current) {
        if (response.data.status === 200 && response.data.data) {
          const result = response.data.data
          if ('items' in result) {
            setItems(result.items ?? [])
            setTotal(result.totalCount ?? 0)
          } else if (Array.isArray(result)) {
            const arr = result as unknown as IRoomType[]
            setItems(arr)
            setTotal(arr.length)
          }
        }
      }
    } catch (error) {
      if (currentRequestId === requestIdRef.current) {
        console.error('Get room types failed:', error)
      }
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setLoading(false)
      }
    }
  }, [page, pageSize, debouncedKeyword, status, sortBy, isDescending])

  useEffect(() => {
    fetchItems()
  }, [fetchItems])

  const onSearch = (value: string) => {
    setKeyword(value)
  }

  const onStatusChange = (val?: string) => {
    setStatus(val)
    setPage(1)
  }

  const onTableChange = (pagination: any, _filters: any, sorter: any) => {
    if (pagination.current && pagination.current !== page) {
      setPage(pagination.current)
    }
    if (pagination.pageSize && pagination.pageSize !== pageSize) {
      setPageSize(pagination.pageSize)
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
    setSortBy(undefined)
    setIsDescending(undefined)
    setPage(1)
  }

  const hasActiveFilters = Boolean(keyword || debouncedKeyword || status || sortBy)

  return {
    items,
    loading,
    page,
    pageSize,
    total,
    keyword,
    status,
    hasActiveFilters,
    onSearch,
    onStatusChange,
    onTableChange,
    onResetFilters,
    refetch: fetchItems
  }
}
