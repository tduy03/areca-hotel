import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { USER_ROLE_OPTIONS } from '../constants/user.constants'

export interface RoleOption {
  label: string
  value: string
}

export const useRoleOptions = () => {
  const [options, setOptions] = useState<RoleOption[]>(USER_ROLE_OPTIONS)
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const response = await axios.get('/api/admin/role')
      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.data ?? response.data?.items ?? []
      const roles = Array.isArray(data)
        ? data.map((role: any) => ({ label: String(role.name), value: String(role.code) }))
        : []
      if (roles.length > 0) {
        setOptions(roles)
      }
    } catch (_error) {
      // Giữ fallback USER_ROLE_OPTIONS khi không tải được danh sách role
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return { options, loading, reload: load }
}
