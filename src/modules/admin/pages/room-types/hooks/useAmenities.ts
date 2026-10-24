import { useCallback, useEffect, useRef, useState } from 'react'
import { AmenityApi } from '../api/amenity.api'
import { IAmenity } from '../types/room-type.types'

export const useAmenities = () => {
  const [items, setItems] = useState<IAmenity[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [keyword, setKeyword] = useState('')
  const [debouncedKeyword, setDebouncedKeyword] = useState('')
  const [status, setStatus] = useState<string | undefined>(undefined)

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

      const response = await AmenityApi.getAll({
        pageNumber: page,
        pageSize,
        keyword: debouncedKeyword ? debouncedKeyword.trim() : undefined,
        status
      })

      if (currentRequestId === requestIdRef.current) {
        if (response.data.status === 200 && response.data.data) {
          const result = response.data.data
          if ('items' in result) {
            setItems(result.items ?? [])
            setTotal(result.totalCount ?? 0)
          } else if (Array.isArray(result)) {
            const arr = result as unknown as IAmenity[]
            setItems(arr)
            setTotal(arr.length)
          }
        }
      }
    } catch (error) {
      if (currentRequestId === requestIdRef.current) {
        console.error('Get amenities failed:', error)
      }
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setLoading(false)
      }
    }
  }, [page, pageSize, debouncedKeyword, status])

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

  const onTableChange = (pagination: any) => {
    if (pagination.current && pagination.current !== page) {
      setPage(pagination.current)
    }
    if (pagination.pageSize && pagination.pageSize !== pageSize) {
      setPageSize(pagination.pageSize)
      setPage(1)
    }
  }

  const onResetFilters = () => {
    setKeyword('')
    setDebouncedKeyword('')
    setStatus(undefined)
    setPage(1)
  }

  const hasActiveFilters = Boolean(keyword || debouncedKeyword || status)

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
