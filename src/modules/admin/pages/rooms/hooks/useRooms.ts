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
  const [diagramItems, setDiagramItems] = useState<IRoom[]>([])
  const [diagramLoading, setDiagramLoading] = useState(false)

  const requestIdRef = useRef(0)
  const diagramRequestIdRef = useRef(0)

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

  /** Lấy TOÀN BỘ phòng (tự phân trang) để vẽ sơ đồ — không phụ thuộc trang hiện tại */
  const fetchAllForDiagram = useCallback(async () => {
    const currentRequestId = ++diagramRequestIdRef.current

    try {
      setDiagramLoading(true)
      const pageSize = 100
      const collected: IRoom[] = []
      let pageNumber = 1
      let totalCount = 0

      // Tối đa 20 trang (2.000 phòng) để tránh vòng lặp vô hạn
      while (pageNumber <= 20) {
        const response = await RoomApi.getAll({
          pageNumber,
          pageSize,
          keyword: debouncedKeyword ? debouncedKeyword.trim() : undefined,
          roomTypeId,
          floor,
          status
        })

        if (currentRequestId !== diagramRequestIdRef.current) return

        const result = response.data?.data
        const pageItems: IRoom[] = Array.isArray(result)
          ? (result as unknown as IRoom[])
          : result?.items ?? []

        totalCount = Array.isArray(result) ? pageItems.length : result?.totalCount ?? 0
        collected.push(...pageItems)

        if (pageItems.length < pageSize || collected.length >= totalCount) break
        pageNumber += 1
      }

      if (currentRequestId === diagramRequestIdRef.current) {
        setDiagramItems(collected)
      }
    } catch (error) {
      if (currentRequestId === diagramRequestIdRef.current) {
        console.error('Fetch all rooms for diagram failed:', error)
      }
    } finally {
      if (currentRequestId === diagramRequestIdRef.current) {
        setDiagramLoading(false)
      }
    }
  }, [debouncedKeyword, roomTypeId, floor, status])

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
    refetch: fetchItems,
    diagramItems,
    diagramLoading,
    fetchAllForDiagram
  }
}
