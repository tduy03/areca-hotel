import { useState } from 'react'

import { UserApi } from '../api/user.api'
import { ICreateUserRequest, IUserUpdateRequest } from '../types/user.types'

export const useUserCrud = () => {
  const [loading, setLoading] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)

  const createUser = async (payload: ICreateUserRequest) => {
    try {
      setLoading(true)
      const response = await UserApi.create(payload)
      return response.data
    } finally {
      setLoading(false)
    }
  }

  const updateUser = async (id: number, payload: IUserUpdateRequest) => {
    try {
      setLoading(true)
      const response = await UserApi.update(id, payload)
      return response.data
    } finally {
      setLoading(false)
    }
  }

  const deleteUser = async (id: number) => {
    try {
      setLoading(true)
      const response = await UserApi.delete(id)
      return response
    } finally {
      setLoading(false)
    }
  }

  const toggleUserStatus = async (id: number, currentStatus: number) => {
    try {
      setLoading(true)
      const response = await UserApi.toggleStatus(id, currentStatus)
      return response.data
    } finally {
      setLoading(false)
    }
  }

  const getUser = async (id: number) => {
    try {
      setDetailLoading(true)
      const response = await UserApi.getById(id)
      return response.data
    } finally {
      setDetailLoading(false)
    }
  }

  return {
    createUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
    getUser,
    loading,
    detailLoading
  }
}
