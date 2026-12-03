import { useEffect, useState } from 'react'
import { SiteInfoApi } from './api'
import { SiteInfo } from './types'
import { formatImage } from 'src/utils/helpers.utils'
import DefaultLogo from 'src/assets/images/logo.png'

export const DEFAULT_SITE_INFO: SiteInfo = {
  logoUrl: '',
  brandName: 'Areca Hotel',
  brandSlogan: 'Hệ thống quản trị khách sạn',
  address: 'Việt Nam',
  phone: '1900 0000',
  email: 'lienhe@arecahotel.vn',
  workingHours: 'Thứ 2 – Chủ nhật: 24/7',
  mapEmbedUrl:
    'https://www.google.com/maps?q=Vietnam&z=7&output=embed',
  facebook: '',
  youtube: '',
  introText: '',
  heroBackgroundUrl: '',
  heroBackgroundUrls: [],
  introMainImageUrl: '',
  introMainImages: [],
  introAccentImageUrl: '',
  narrationAudioUrl: '',
  introStatTotal: 0,
  introStatIdentified: 0,
  introStatUnknown: 0,
  introStatSamples: 0,
  services: [
    {
      title: 'Đặt phòng khách sạn',
      text: 'Quản lý đặt phòng, lịch nhận/trả phòng và tình trạng phòng.',
      image: '',
      path: '/admin'
    },
    {
      title: 'Quản lý khách hàng',
      text: 'Theo dõi thông tin khách lưu trú và lịch sử sử dụng dịch vụ.',
      image: '',
      path: '/admin'
    },
    {
      title: 'Phân quyền nhân sự',
      text: 'Phân vai trò và quyền thao tác cho từng bộ phận vận hành.',
      image: '',
      path: '/admin'
    },
    {
      title: 'Báo cáo & nhật ký',
      text: 'Tổng hợp báo cáo hoạt động và nhật ký hệ thống.',
      image: '',
      path: '/admin'
    }
  ],
  paymentContactName: '',
  paymentContactPhone: '',
  paymentContactRole: '',
  paymentBankName: '',
  paymentAccountNumber: ''
}

let lastFetched: SiteInfo | null = null
let inFlight: Promise<SiteInfo | null> | null = null
const listeners = new Set<(site: SiteInfo) => void>()

export const fetchSiteInfo = (): Promise<SiteInfo | null> => {
  if (!inFlight) {
    inFlight = SiteInfoApi
      .get()
      .then((res) => {
        const data = res?.data?.data
        if (data) {
          const heroBackgrounds = Array.isArray(data.heroBackgroundUrls)
            ? data.heroBackgroundUrls
            : []
          const introMainImages = Array.isArray(data.introMainImages) && data.introMainImages.length > 0
            ? data.introMainImages
            : data.introMainImageUrl
              ? [data.introMainImageUrl]
              : []
          const services = Array.isArray(data.services) && data.services.length > 0
            ? data.services
            : DEFAULT_SITE_INFO.services
          const merged: SiteInfo = {
            ...DEFAULT_SITE_INFO,
            ...data,
            heroBackgroundUrls:
              heroBackgrounds.length > 0
                ? heroBackgrounds
                : data.heroBackgroundUrl
                  ? [data.heroBackgroundUrl]
                  : [],
            introMainImages,
            services
          }
          lastFetched = merged
          listeners.forEach((fn) => fn(merged))
          return merged
        }
        return null
      })
      .catch(() => null)
      .finally(() => {
        inFlight = null
      })
  }

  return inFlight
}

export const clearSiteInfoCache = () => {
  lastFetched = null
  inFlight = null
  fetchSiteInfo()
}

export const siteLogoUrl = (site?: SiteInfo | null): string => {
  const url = site?.logoUrl || ''
  return url ? formatImage(url) : DefaultLogo
}

export const siteHeroImage = (site?: SiteInfo | null): string => {
  const list = siteHeroImages(site)
  return list[0] || ''
}

export const siteHeroImages = (site?: SiteInfo | null): string[] =>
  (site?.heroBackgroundUrls || []).map((url) => formatImage(url))

export const siteIntroImages = (site?: SiteInfo | null): string[] =>
  (site?.introMainImages || []).map((url) => formatImage(url))

// Chuyển link Google Maps thường thành URL embed hiển thị được trong iframe
export const toEmbedMapUrl = (url?: string | null): string => {
  const value = (url || '').trim()
  if (!value) return DEFAULT_SITE_INFO.mapEmbedUrl
  if (value.includes('/maps/embed') || value.includes('output=embed')) return value

  const coords =
    value.match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/) ||
    value.match(/@(-?[\d.]+),(-?[\d.]+)/)

  if (coords) {
    return `https://maps.google.com/maps?q=${coords[1]},${coords[2]}&z=17&output=embed`
  }

  return `https://maps.google.com/maps?q=${encodeURIComponent(value)}&z=17&output=embed`
}

export const useSiteInfo = () => {
  const [site, setSite] = useState<SiteInfo>(() => lastFetched || DEFAULT_SITE_INFO)

  useEffect(() => {
    let mounted = true

    const apply = (next: SiteInfo) => {
      if (mounted) {
        setSite(next)
      }
    }

    listeners.add(apply)

    if (lastFetched) {
      setSite(lastFetched)
    }

    fetchSiteInfo().then((data) => {
      if (mounted && data) {
        setSite(data)
      }
    })

    return () => {
      mounted = false
      listeners.delete(apply)
    }
  }, [])

  return { site, loaded: Boolean(lastFetched) }
}
