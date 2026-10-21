import { useEffect, useState } from 'react'
import axios from 'axios'

export default function useWebsiteSettings() {
  const [settings, setSettings] = useState({})
  useEffect(() => {
    axios
      .get('/api/public/website-settings')
      .then((response) => setSettings(response.data.data || {}))
      .catch(() => {})
  }, [])
  const values = (list) =>
    Array.isArray(list)
      ? list.map((item) => item?.value || item).filter(Boolean)
      : []
  const phones = values(settings.phones)
  const emails = values(settings.emails)
  return {
    ...settings,
    phones,
    emails,
    primaryPhone:
      settings.primaryPhone || phones[Number(settings.primaryPhoneIndex ?? 0)] || '',
    primaryEmail:
      settings.primaryEmail || emails[Number(settings.primaryEmailIndex ?? 0)] || '',
  }
}
