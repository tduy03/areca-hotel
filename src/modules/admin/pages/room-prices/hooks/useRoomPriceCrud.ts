import { useState } from 'react'
import { RoomPriceApi } from '../api/room-price.api'
import {
  IRoomPriceCreateRequest,
  IRoomPriceUpdateRequest,
  IUpdatePriceRangeRequest
} from '../types/room-price.types'

export const useRoomPriceCrud = () => {
  const [loading, setLoading] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)

  const createRoomPrice = async (payload: IRoomPriceCreateRequest) => {
    try {
      setLoading(true)
      const response = await RoomPriceApi.create(payload)
      return response.data
    } finally {
      setLoading(false)
    }
  }

  const updateRoomPrice = async (id: number, payload: IRoomPriceUpdateRequest) => {
    try {
      setLoading(true)
      const response = await RoomPriceApi.update(id, payload)
      return response.data
    } finally {
      setLoading(false)
    }
  }

  const updatePriceRange = async (payload: IUpdatePriceRangeRequest) => {
    try {
      setLoading(true)
      const response = await RoomPriceApi.updateRange(payload)
      return response.data
    } finally {
      setLoading(false)
    }
  }

  const deleteRoomPrice = async (id: number) => {
    try {
      setLoading(true)
      const response = await RoomPriceApi.delete(id)
      return response
    } finally {
      setLoading(false)
    }
  }

  const getRoomPrice = async (id: number) => {
    try {
      setDetailLoading(true)
      const response = await RoomPriceApi.getById(id)
      return response.data
    } finally {
      setDetailLoading(false)
    }
  }

  return {
    createRoomPrice,
    updateRoomPrice,
    updatePriceRange,
    deleteRoomPrice,
    getRoomPrice,
    loading,
    detailLoading
  }
}
