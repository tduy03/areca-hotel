import { useCallback, useEffect, useRef, useState } from 'react'
import { RoomPriceApi } from '../api/room-price.api'
import { IRoomPrice } from '../types/room-price.types'

export const useRoomPrices = () => {
  const [items, setItems] = useState<IRoomPrice[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [roomTypeId, setRoomTypeId] = useState<number | undefined>(undefined)
  const [priceType, setPriceType] = useState<string | undefined>(undefined)
  const [status, setStatus] = useState<string | undefined>(undefined)
  const [sortBy, setSortBy] = useState<string | undefined>(undefined)
  const [isDescending, setIsDescending] = useState<boolean | undefined>(undefined)

  const requestIdRef = useRef(0)

  const fetchItems = useCallback(async () => {
    const currentRequestId = ++requestIdRef.current

    try {
      setLoading(true)

      const response = await RoomPriceApi.getAll({
        pageNumber: page,
        pageSize,
        roomTypeId,
        priceType,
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
            const arr = result as unknown as IRoomPrice[]
            setItems(arr)
            setTotal(arr.length)
          }
        }
      }
    } catch (error) {
      if (currentRequestId === requestIdRef.current) {
        console.error('Get room prices failed:', error)
      }
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setLoading(false)
      }
    }
  }, [page, pageSize, roomTypeId, priceType, status, sortBy, isDescending])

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
    setRoomTypeId(undefined)
    setPriceType(undefined)
    setStatus(undefined)
    setSortBy(undefined)
    setIsDescending(undefined)
    setPage(1)
  }

  const hasActiveFilters = Boolean(roomTypeId || priceType || status || sortBy)

  return {
    items,
    loading,
    page,
    pageSize,
    total,
    roomTypeId,
    priceType,
    status,
    hasActiveFilters,
    onRoomTypeChange: (value?: number) => {
      setRoomTypeId(value)
      setPage(1)
    },
    onPriceTypeChange: (value?: string) => {
      setPriceType(value)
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
