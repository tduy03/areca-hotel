import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'

export interface DepartmentOption {
  label: string
  value: number
  code: string
}

export const useDepartmentOptions = (activeOnly = false) => {
  const [options, setOptions] = useState<DepartmentOption[]>([])
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const response = await axios.get('/api/admin/departments', {
        params: { pageNumber: 1, pageSize: 100, status: activeOnly ? 'ACTIVE' : undefined }
      })
      const data = response.data?.data
      const items = Array.isArray(data) ? data : data?.items ?? []
      const deps = items.map((d: any) => ({
        label: String(d.name),
        value: Number(d.id),
        code: String(d.code)
      }))
      setOptions(deps)
    } catch (_error) {
      // Giữ trống khi không tải được; không gây lỗi UI
    } finally {
      setLoading(false)
    }
  }, [activeOnly])

  useEffect(() => {
    load()
  }, [load])

  return { options, loading, reload: load }
}
