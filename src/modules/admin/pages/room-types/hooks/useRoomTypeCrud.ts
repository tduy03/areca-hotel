import { useState } from 'react'
import { RoomTypeApi } from '../api/room-type.api'
import { IRoomTypeCreateRequest, IRoomTypeUpdateRequest } from '../types/room-type.types'

export const useRoomTypeCrud = () => {
  const [loading, setLoading] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)

  const createRoomType = async (payload: IRoomTypeCreateRequest) => {
    try {
      setLoading(true)
      const response = await RoomTypeApi.create(payload)
      return response.data
    } finally {
      setLoading(false)
    }
  }

  const updateRoomType = async (id: number, payload: IRoomTypeUpdateRequest) => {
    try {
      setLoading(true)
      const response = await RoomTypeApi.update(id, payload)
      return response.data
    } finally {
      setLoading(false)
    }
  }

  const deleteRoomType = async (id: number) => {
    try {
      setLoading(true)
      const response = await RoomTypeApi.delete(id)
      return response
    } finally {
      setLoading(false)
    }
  }

  const getRoomType = async (id: number) => {
    try {
      setDetailLoading(true)
      const response = await RoomTypeApi.getById(id)
      return response.data
    } finally {
      setDetailLoading(false)
    }
  }

  return {
    createRoomType,
    updateRoomType,
    deleteRoomType,
    getRoomType,
    loading,
    detailLoading
  }
}
