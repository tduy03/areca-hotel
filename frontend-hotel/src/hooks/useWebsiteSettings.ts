import { useEffect, useState } from 'react'
import axios from 'axios'

export default function useWebsiteSettings(): {
  [key: string]: any
  phones: string[]
  emails: string[]
  primaryPhone: any
  primaryEmail: any
  } {
  const [settings, setSettings] = useState<{ [key: string]: any }>({})
  useEffect(() => {
    let isMounted = true
    axios
      .get('/api/public/website-settings')
      .then((response) => {
        if (isMounted) {
          setSettings(response.data.data || {})
        }
      })
      .catch(() => {})
    return () => {
      isMounted = false
    }
  }, [])
  const resolveValue = (val: any) => {
    if (!val) return ''
    if (typeof val === 'object') return val.value || ''
    return String(val)
  }
  const values = (list: any) =>
    Array.isArray(list)
      ? list.map(resolveValue).filter(Boolean)
      : []
  const phones = values(settings.phones)
  const emails = values(settings.emails)
  const savedPhone = resolveValue(settings.primaryPhone)
  const savedEmail = resolveValue(settings.primaryEmail)
  const phoneIndex = Number(settings.primaryPhoneIndex)
  const emailIndex = Number(settings.primaryEmailIndex)
  const selectedPhone = phones.includes(savedPhone)
    ? savedPhone
    : phones[phoneIndex]
  const selectedEmail = emails.includes(savedEmail)
    ? savedEmail
    : emails[emailIndex]
  return {
    ...settings,
    phones,
    emails,
    primaryPhone:
      selectedPhone || savedPhone || phones[0] || '',
    primaryEmail:
      selectedEmail || savedEmail || emails[0] || ''
  }
}
