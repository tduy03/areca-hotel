import { useState } from 'react'
import { RoomApi } from '../api/room.api'
import { IRoomCreateRequest, IRoomUpdateRequest } from '../types/room.types'

export const useRoomCrud = () => {
  const [loading, setLoading] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)

  const createRoom = async (payload: IRoomCreateRequest) => {
    try {
      setLoading(true)
      const response = await RoomApi.create(payload)
      return response.data
    } finally {
      setLoading(false)
    }
  }

  const updateRoom = async (id: number, payload: IRoomUpdateRequest) => {
    try {
      setLoading(true)
      const response = await RoomApi.update(id, payload)
      return response.data
    } finally {
      setLoading(false)
    }
  }

  const deleteRoom = async (id: number) => {
    try {
      setLoading(true)
      const response = await RoomApi.delete(id)
      return response
    } finally {
      setLoading(false)
    }
  }

  const getRoom = async (id: number) => {
    try {
      setDetailLoading(true)
      const response = await RoomApi.getById(id)
      return response.data
    } finally {
      setDetailLoading(false)
    }
  }

  return {
    createRoom,
    updateRoom,
    deleteRoom,
    getRoom,
    loading,
    detailLoading
  }
}
