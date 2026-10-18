import { useCallback, useEffect, useRef, useState } from 'react'
import { RoomApi } from '../api/room.api'
import { IRoom } from '../types/room.types'

export const useRooms = () => {
  const [items, setItems] = useState<IRoom[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [keyword, setKeyword] = useState('')
  const [debouncedKeyword, setDebouncedKeyword] = useState('')
  const [roomTypeId, setRoomTypeId] = useState<number | undefined>(undefined)
  const [floor, setFloor] = useState<string | undefined>(undefined)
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

      const response = await RoomApi.getAll({
        pageNumber: page,
        pageSize,
        keyword: debouncedKeyword ? debouncedKeyword.trim() : undefined,
        roomTypeId,
        floor,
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
            const arr = result as unknown as IRoom[]
            setItems(arr)
            setTotal(arr.length)
          }
        }
      }
    } catch (error) {
      if (currentRequestId === requestIdRef.current) {
        console.error('Get rooms failed:', error)
      }
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setLoading(false)
      }
    }
  }, [page, pageSize, debouncedKeyword, roomTypeId, floor, status, sortBy, isDescending])

  useEffect(() => {
    fetchItems()
  }, [fetchItems])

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
    setRoomTypeId(undefined)
    setFloor(undefined)
    setStatus(undefined)
    setSortBy(undefined)
    setIsDescending(undefined)
    setPage(1)
  }

  const hasActiveFilters = Boolean(
    keyword || debouncedKeyword || roomTypeId || floor || status || sortBy
  )

  return {
    items,
    loading,
    page,
    pageSize,
    total,
    keyword,
    roomTypeId,
    floor,
    status,
    hasActiveFilters,
    onSearch: (value: string) => {
      setKeyword(value)
    },
    onRoomTypeChange: (value?: number) => {
      setRoomTypeId(value)
      setPage(1)
    },
    onFloorChange: (value?: string) => {
      setFloor(value)
      setPage(1)
    },
    onStatusChange: (value?: string) => {
      setStatus(value)
      setPage(1)
    },
    onTableChange,
    onResetFilters,
    refetch: fetchItems
  }
}
