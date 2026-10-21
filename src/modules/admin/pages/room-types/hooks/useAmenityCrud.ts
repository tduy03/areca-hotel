import { useState } from 'react'
import { AmenityApi } from '../api/amenity.api'
import { IAmenityCreateRequest, IAmenityUpdateRequest } from '../types/room-type.types'

export const useAmenityCrud = () => {
  const [loading, setLoading] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)

  const createAmenity = async (payload: IAmenityCreateRequest) => {
    try {
      setLoading(true)
      const response = await AmenityApi.create(payload)
      return response.data
    } finally {
      setLoading(false)
    }
  }

  const updateAmenity = async (id: number, payload: IAmenityUpdateRequest) => {
    try {
      setLoading(true)
      const response = await AmenityApi.update(id, payload)
      return response.data
    } finally {
      setLoading(false)
    }
  }

  const deleteAmenity = async (id: number) => {
    try {
      setLoading(true)
      const response = await AmenityApi.delete(id)
      return response
    } finally {
      setLoading(false)
    }
  }

  const getAmenity = async (id: number) => {
    try {
      setDetailLoading(true)
      const response = await AmenityApi.getById(id)
      return response.data
    } finally {
      setDetailLoading(false)
    }
  }

  return {
    createAmenity,
    updateAmenity,
    deleteAmenity,
    getAmenity,
    loading,
    detailLoading
  }
}
