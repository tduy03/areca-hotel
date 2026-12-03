import { useEffect, useState } from 'react'
import { RoomTypeApi } from '../../room-types/api/room-type.api'

export interface IRoomTypeOption {
  id: number
  code: string
  name: string
  status: string
}

export const useRoomTypeOptions = () => {
  const [options, setOptions] = useState<{ label: string; value: number }[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let active = true
    const fetchOptions = async () => {
      try {
        setLoading(true)
        const response = await RoomTypeApi.getOptions()
        if (active && response.data.status === 200 && response.data.data) {
          setOptions(
            (response.data.data as unknown as IRoomTypeOption[]).map((rt) => ({
              label: `${rt.name} (${rt.code})`,
              value: rt.id
            }))
          )
        }
      } catch {
        // ignore
      } finally {
        if (active) setLoading(false)
      }
    }
    fetchOptions()
    return () => {
      active = false
    }
  }, [])

  return { options, loading }
}
