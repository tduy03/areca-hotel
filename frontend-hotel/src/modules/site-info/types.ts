export interface SiteInfo {
  logoUrl: string
  brandName: string
  brandSlogan: string
  address: string
  phone: string
  email: string
  workingHours: string
  mapEmbedUrl: string
  facebook: string
  youtube: string
  introText: string
  heroBackgroundUrl: string
  heroBackgroundUrls: string[]
  introMainImageUrl: string
  introMainImages: string[]
  introAccentImageUrl: string
  narrationAudioUrl: string
  introStatTotal: number
  introStatIdentified: number
  introStatUnknown: number
  introStatSamples: number
  services: Array<{
    title: string
    text: string
    image: string
    path: string
  }>
  paymentContactName: string
  paymentContactPhone: string
  paymentContactRole: string
  paymentBankName: string
  paymentAccountNumber: string
}
