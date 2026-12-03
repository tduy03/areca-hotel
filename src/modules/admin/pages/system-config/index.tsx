import { FC, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import NewsManagement from './components/NewsManagement'
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Divider,
  Form,
  Input,
  Modal,
  notification,
  Radio,
  Select,
  Space,
  Switch,
  Table,
  Tabs,
  Tooltip,
  Upload
} from 'antd'
import {
  CheckOutlined,
  MailOutlined,
  MessageOutlined,
  PhoneOutlined,
  PictureOutlined,
  PlayCircleOutlined,
  CommentOutlined,
  AppstoreOutlined,
  SettingOutlined,
  ClockCircleOutlined,
  SafetyCertificateOutlined,
  QuestionCircleOutlined,
  PlusOutlined,
  UploadOutlined
} from '@ant-design/icons'

const { TextArea } = Input
const titles: Record<string, string> = {
  'website-settings': 'Thông tin chung',
  'contact-settings': 'Quản lý liên hệ',
  'home-settings': 'Cấu hình trang chủ',
  'about-settings': 'Quản lý giới thiệu',
  'service-settings': 'Quản lý dịch vụ',
  'news-settings': 'Quản lý tin tức',
  'faq-settings': 'Chính sách & FAQ',
  'gallery-settings': 'Quản lý thư viện'
}

const mediaCategoryOptions = [
  { value: 'ROOM', label: 'Phòng nghỉ' },
  { value: 'POOL', label: 'Hồ bơi' },
  { value: 'RESTAURANT', label: 'Nhà hàng' },
  { value: 'SPA', label: 'Spa & tiện ích' },
  { value: 'NATURE', label: 'Thiên nhiên' },
  { value: 'EVENT', label: 'Sự kiện' },
  { value: 'OTHER', label: 'Khác' }
]

const mediaCategoryLabels = Object.fromEntries(
  mediaCategoryOptions.map((item) => [item.value, item.label])
)

const displayMediaName = (name = '') => name.replace(/\.[^/.]+$/, '')
const normalizePhoneNumber = (value = '') => value.replace(/[\s().-]/g, '')
const normalizeEmail = (value = '') => value.trim().toLowerCase()
const isValidPhoneNumber = (value: string) => {
  const normalized = normalizePhoneNumber(value)
  return /^(?:(?:\+84|0)\d{9,10}|(?:1800|1900)\d{4,6})$/.test(normalized)
}

const SystemConfigPage: FC<{ section: string }> = ({ section }) => {
  const [form] = Form.useForm()
  const active = section.replace('-settings', '')
  const [saving, setSaving] = useState(false)
  const [contacts, setContacts] = useState<any[]>([])
  const [mediaAssets, setMediaAssets] = useState<any[]>([])
  const [mediaCategory, setMediaCategory] = useState<string | undefined>()
  const [newMediaCategory, setNewMediaCategory] = useState('OTHER')
  const [mediaQuery, setMediaQuery] = useState('')
  const [selectedMedia, setSelectedMedia] = useState<any | null>(null)
  const [editingMedia, setEditingMedia] = useState<any | null>(null)
  const [editingMediaName, setEditingMediaName] = useState('')
  const [editingMediaCategory, setEditingMediaCategory] = useState('OTHER')
  const [addMediaOpen, setAddMediaOpen] = useState(false)
  const [pendingMediaFiles, setPendingMediaFiles] = useState<any[]>([])
  const [pendingMediaNames, setPendingMediaNames] = useState<Record<string, string>>({})
  const [mediaUploading, setMediaUploading] = useState(false)
  const [pendingAboutFiles, setPendingAboutFiles] = useState<Record<string, any[]>>({})
  const [logoPreview, setLogoPreview] = useState('')
  const [previewLogoOpen, setPreviewLogoOpen] = useState(false)
  const [selectedContact, setSelectedContact] = useState<any | null>(null)
  const [contactQuery, setContactQuery] = useState('')
  const [contactStatus, setContactStatus] = useState('')
  const [contactTab, setContactTab] = useState('inbox')
  const [homeTab, setHomeTab] = useState('hero')
  // Cấu hình SMTP (email) — lưu riêng ở site-contents key "smtp"
  const [smtp, setSmtp] = useState<any>({})
  const [smtpTesting, setSmtpTesting] = useState(false)
  const [smtpTestEmail, setSmtpTestEmail] = useState('')
  const describeInvalidField = (name: (string | number)[]) => {
    if (name[0] === 'phones') return `Số điện thoại ${Number(name[1]) + 1}`
    if (name[0] === 'emails') return `Email ${Number(name[1]) + 1}`
    if (name[0] === 'checkIn') return 'Giờ nhận phòng'
    if (name[0] === 'checkOut') return 'Giờ trả phòng'
    return String(name[name.length - 1] || 'Thông tin')
  }
  const filteredContacts = useMemo(() => {
    const query = contactQuery.trim().toLocaleLowerCase('vi-VN')
    return contacts.filter((contact) => {
      const matchStatus = !contactStatus || contact.status === contactStatus
      const searchable = [
        contact.name,
        contact.email,
        contact.phone,
        contact.subject,
        contact.message
      ]
        .filter(Boolean)
        .join(' ')
        .toLocaleLowerCase('vi-VN')
      return matchStatus && (!query || searchable.includes(query))
    })
  }, [contacts, contactQuery, contactStatus])
  const updateContactStatus = async (contact: any, status: string) => {
    try {
      const response = await axios.put(
        `/api/admin/contacts/${contact.id}/status`,
        { status }
      )
      const updated = response.data.data
      setContacts((items) =>
        items.map((item) => (item.id === updated.id ? updated : item))
      )
      setSelectedContact(updated)
    } catch {
      notification.error({
        message: 'Không thể cập nhật trạng thái',
        placement: 'topRight'
      })
    }
  }
  const openContact = (contact: any) => {
    setSelectedContact(contact)
    if (contact.status === 'NEW') updateContactStatus(contact, 'VIEWED')
  }
  useEffect(() => {
    form.resetFields()
    if (active === 'contact') {
      axios
        .get('/api/admin/contacts')
        .then((r) => setContacts(r.data.data || []))
        .catch(() => {
          setContacts([])
          notification.error({
            message: 'Không thể tải danh sách liên hệ',
            placement: 'topRight'
          })
        })
      axios.get('/api/admin/site-contents/contact').then((response) => {
        form.setFieldsValue(JSON.parse(response.data.data.data || '{}'))
      }).catch(() => { })
      return
    }
    if (active === 'gallery') {
      axios.get('/api/admin/content/media').then(response => setMediaAssets(response.data.data || [])).catch(() => setMediaAssets([]))
      return
    }
    if (active === 'news') {
      return
    }
    axios
      .get(`/api/admin/site-contents/${active}`)
      .then((r) => {
        const value = JSON.parse(r.data.data.data || '{}')
        if (active === 'website') {
          const getContactValue = (item: any) => (typeof item === 'object' && item !== null ? item.value : item) || ''
          const phoneValues = Array.isArray(value.phones) ? value.phones.map(getContactValue) : []
          const emailValues = Array.isArray(value.emails) ? value.emails.map(getContactValue) : []
          const phoneIndex = Number(value.primaryPhoneIndex)
          const emailIndex = Number(value.primaryEmailIndex)
          value.primaryPhoneIndex = Number.isInteger(phoneIndex) && phoneIndex >= 0 && phoneIndex < phoneValues.length
            ? phoneIndex
            : Math.max(0, phoneValues.indexOf(getContactValue(value.primaryPhone)))
          value.primaryEmailIndex = Number.isInteger(emailIndex) && emailIndex >= 0 && emailIndex < emailValues.length
            ? emailIndex
            : Math.max(0, emailValues.indexOf(getContactValue(value.primaryEmail)))
          value.primaryPhone = phoneValues[value.primaryPhoneIndex] || ''
          value.primaryEmail = emailValues[value.primaryEmailIndex] || ''
          setLogoPreview(value.logoUrl || '')
        }
        if (active === 'home') {
          value.amenities ||= [
            { id: 'transfer', label: 'Đưa Đón Cao Cấp', sub: 'Sân bay & Tham quan', note: 'Đưa đón tận nơi 24/7, xe limousine riêng theo yêu cầu của quý khách', badge: 'Dịch vụ 24/7', image: '/images/amenity_transfer.jpg' },
            { id: 'spa', label: 'Spa & Trị Liệu', sub: 'Thư giãn & Phục hồi', note: 'Liệu trình thảo dược tự nhiên, xông hơi đá muối dưỡng sinh sâu', badge: 'Thư giãn tối đa', image: '/images/services/service_spa.jpg' },
            { id: 'wifi', label: 'Wifi Tốc Độ Cao', sub: 'Kết nối toàn khu', note: 'Đường truyền cáp quang riêng, phủ sóng mạnh mẽ khắp phòng nghỉ & sân vườn', badge: 'Miễn phí 100%', image: '/images/amenity_wifi.jpg' },
            { id: 'gym', label: 'Phòng Gym & Yoga', sub: 'Thể hình & Tái tạo', note: 'Trang thiết bị chuẩn quốc tế, không gian thoáng đãng ngắm trọn thiên nhiên', badge: '06:00 - 22:00', image: '/images/amenity_gym.jpg' },
            { id: 'restaurant', label: 'Nhà Hàng Ẩm Thực', sub: 'Tinh hoa Á - Âu', note: 'Đặc sản non nước Ninh Bình & món ăn quốc tế từ bếp trưởng hàng đầu', badge: 'Phục vụ cả ngày', image: '/images/services/service_teahouse.jpg' },
            { id: 'pool', label: 'Bể Bơi Bốn Mùa', sub: 'Hồ bơi vô cực view núi', note: 'Nước ấm điều hòa nhiệt độ bốn mùa, khu ghế tắm nắng ngắm hoàng hôn', badge: 'Nước ấm 4 mùa', image: '/images/hotel_pool.jpg' }
          ]
          value.energyTitle ||= 'TÁI TẠO NĂNG LƯỢNG'
          value.energyServices ||= [
            { id: 'spa', title: 'CHỈ QUÁN SPA', desc: 'Một ốc đảo tĩnh lặng được lấy cảm hứng từ trí tuệ Việt Nam cổ truyền.', image: '/images/services/service_spa.jpg', isFeatured: false },
            { id: 'teahouse', title: 'TEA HOUSE', desc: 'Đắm mình trong tĩnh lặng của nghệ thuật trà đạo Việt Nam cổ truyền.', image: '/images/services/service_teahouse.jpg', isFeatured: true },
            { id: 'poolside', title: 'POOLSIDE', desc: 'Tận hưởng những khoảnh khắc thư thả bên hồ bơi tuyệt sắc.', image: '/images/services/service_poolside.jpg', isFeatured: false }
          ]
        }
        if (active === 'faq') {
          value.checkIn ||= '14:00'
          value.checkOut ||= '12:00'
          value.bookingPolicy ||= 'Đặt phòng được xác nhận sau khi resort nhận đủ thông tin liên hệ và khoản thanh toán theo điều kiện của từng hạng phòng. Quý khách vui lòng kiểm tra kỹ ngày lưu trú, số lượng khách và các dịch vụ đi kèm trước khi xác nhận.'
          value.cancellationPolicy ||= 'Quý khách có thể hủy hoặc thay đổi đặt phòng miễn phí trước 48 giờ so với giờ nhận phòng. Các yêu cầu hủy trong vòng 48 giờ, không đến nhận phòng hoặc trả phòng sớm có thể bị tính phí theo chính sách của hạng phòng và chương trình ưu đãi đã áp dụng.'
          value.privacyPolicy ||= 'Areca Resort tôn trọng quyền riêng tư của khách hàng. Chúng tôi chỉ thu thập thông tin cần thiết để xác nhận đặt phòng, cung cấp dịch vụ, hỗ trợ khách hàng và gửi thông tin ưu đãi khi được khách hàng đồng ý. Thông tin cá nhân được bảo vệ bằng các biện pháp phù hợp và không được bán hoặc chia sẻ cho bên thứ ba, trừ trường hợp pháp luật yêu cầu hoặc cần thiết để hoàn tất dịch vụ do khách hàng yêu cầu.'
          value.termsOfUse ||= 'Khi sử dụng website và dịch vụ của Areca Resort, quý khách đồng ý cung cấp thông tin chính xác, tuân thủ quy định đặt phòng, thanh toán, thay đổi và hủy phòng. Resort có quyền điều chỉnh giá, tình trạng phòng hoặc chương trình ưu đãi khi cần thiết và sẽ thông báo rõ trước khi xác nhận giao dịch. Quý khách chịu trách nhiệm bảo mật thông tin đặt phòng của mình.'
          value.faqs ||= [
            { question: 'Giờ nhận và trả phòng là khi nào?', answer: 'Giờ nhận phòng từ 14:00 và giờ trả phòng trước 12:00. Resort hỗ trợ lưu hành lý miễn phí khi khách có nhu cầu.' },
            { question: 'Tôi có thể hủy phòng miễn phí đến khi nào?', answer: 'Quý khách có thể hủy hoặc thay đổi miễn phí trước 48 giờ so với giờ nhận phòng, trừ các điều kiện riêng của chương trình ưu đãi.' }
          ]
        }
        form.setFieldsValue(value)
      })
      .catch(() =>
        notification.error({
          message: 'Không thể tải cấu hình',
          placement: 'topRight'
        })
      )
  }, [active, form])
  // Nạp cấu hình SMTP khi mở tab "Thông tin chung"
  useEffect(() => {
    if (active !== 'website') return
    axios
      .get('/api/admin/site-contents/smtp')
      .then((response) => {
        const raw = response.data?.data?.data
        setSmtp(raw ? JSON.parse(raw) : {})
      })
      .catch(() => setSmtp({}))
  }, [active])

  const save = async () => {
    try {
      setSaving(true)
      await form.validateFields()
      // Các trường số/email chính được chọn bằng radio và không hiển thị thành input.
      // Lấy toàn bộ store của form để giữ các lựa chọn này trong payload lưu cấu hình.
      const values = form.getFieldsValue(true)
      if (active === 'about' || active === 'service') {
        for (const [field, storedFiles] of Object.entries(pendingAboutFiles)) {
          const files = Array.isArray(storedFiles) ? storedFiles : []
          for (let index = 0; index < files.length; index += 1) {
            const pending = files[index]
            const file = pending.originFileObj || pending
            if (!file) continue
            const data = new FormData()
            data.append('file', file)
            const response = await axios.post('/api/admin/upload/image?folder=about', data, { headers: { 'Content-Type': 'multipart/form-data' } })
            const targetField = field === 'introImageUrl' && index === 1 ? 'introSecondImageUrl' : field === 'serviceIntroImages' ? `serviceImage${index + 1}` : field
            values[targetField] = response.data.data
          }
        }
      }
      if (active === 'website') {
        const phoneIndex = Number(values.primaryPhoneIndex ?? 0)
        const emailIndex = Number(values.primaryEmailIndex ?? 0)
        const getVal = (item: any) => (typeof item === 'object' && item !== null ? item.value : item) || ''
        values.primaryPhone = getVal(values.phones?.[phoneIndex])
        values.primaryEmail = getVal(values.emails?.[emailIndex])
        values.primaryPhoneIndex = phoneIndex
        values.primaryEmailIndex = emailIndex

        // Lưu kèm cấu hình SMTP (email)
        await axios.put('/api/admin/site-contents/smtp', {
          key: 'smtp',
          data: JSON.stringify({
            enabled: smtp.enabled ?? true,
            host: smtp.host || '',
            port: Number(smtp.port) || 587,
            useSsl: smtp.useSsl ?? true,
            username: smtp.username || '',
            password: smtp.password || '',
            fromAddress: smtp.fromAddress || '',
            fromName: smtp.fromName || 'Areca Hotel'
          })
        })
      }
      // eslint-disable-next-line no-lone-blocks
      {
        await axios.put(`/api/admin/site-contents/${active}`, {
          key: active,
          data: JSON.stringify(values)
        })
      }
      notification.success({
        message: 'Đã lưu cấu hình',
        placement: 'topRight'
      })
    } catch (error: any) {
      const invalidFields = error?.errorFields
      if (Array.isArray(invalidFields) && invalidFields.length) {
        const first = invalidFields[0]
        notification.error({
          message: `Kiểm tra ${describeInvalidField(first.name)}`,
          description: first.errors?.[0] || 'Thông tin chưa hợp lệ',
          placement: 'topRight'
        })
        window.setTimeout(() => form.scrollToField(first.name, { behavior: 'smooth', block: 'center', focus: true }), 0)
        return
      }
      notification.error({
        message: 'Không thể lưu cấu hình',
        description: error?.response?.data?.message || error?.message || 'Vui lòng kiểm tra kết nối API và thử lại.',
        placement: 'topRight'
      })
    } finally {
      setSaving(false)
    }
  }
  const testSmtp = async () => {
    if (!smtpTestEmail.trim()) {
      notification.warning({ message: 'Vui lòng nhập email nhận thử', placement: 'topRight' })
      return
    }
    try {
      setSmtpTesting(true)
      const response = await axios.post('/api/admin/site-contents/smtp/test', {
        email: smtpTestEmail.trim()
      })
      notification.success({
        message: response.data?.message || 'Đã gửi email thử',
        placement: 'topRight'
      })
    } catch (error: any) {
      notification.error({
        message: 'Gửi email thử thất bại',
        description: error?.response?.data?.message || error?.message,
        placement: 'topRight'
      })
    } finally {
      setSmtpTesting(false)
    }
  }

  const uploadLogo = ({ file, onSuccess, onError }: any) => {
    setLogoPreview(URL.createObjectURL(file))
    const data = new FormData()
    data.append('file', file)
    axios
      .post('/api/admin/upload/image?folder=site', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      .then((response) => {
        form.setFieldValue('logoUrl', response.data.data)
        setLogoPreview(response.data.data)
        notification.success({
          message: 'Đã tải logo lên',
          placement: 'topRight'
        })
        onSuccess?.(response.data)
      })
      .catch((error) => {
        notification.error({
          message: 'Không thể tải tệp lên',
          placement: 'topRight'
        })
        onError?.(error)
      })
  }
  const uploadMedia = async (file: File, category: string, name: string) => {
    const data = new FormData()
    data.append('file', file)
    // eslint-disable-next-line no-useless-catch
    try {
      const response = await axios.post('/api/admin/upload/image?folder=media', data, { headers: { 'Content-Type': 'multipart/form-data' } })
      const displayName = name.trim()
      const asset = { name: displayName, url: response.data.data, category, altText: displayName, sortOrder: mediaAssets.length }
      const saved = await axios.post('/api/admin/content/media', asset)
      setMediaAssets(items => [saved.data.data, ...items])
    } catch (error) {
      throw error
    }
  }
  const stageAboutAsset = (field: string) => (file: any) => {
    setPendingAboutFiles((items) => ({ ...items, [field]: [...(items[field] || []), file].slice(-2) }))
    return false
  }
  const uploadHomeImage = (fieldPath: any[]) => async ({ file, onSuccess, onError }: any) => {
    try {
      const data = new FormData()
      data.append('file', file)
      const response = await axios.post('/api/admin/upload/image?folder=home', data, { headers: { 'Content-Type': 'multipart/form-data' } })
      form.setFieldValue(fieldPath, response.data.data)
      onSuccess?.(response.data)
    } catch (error) { onError?.(error) }
  }
  const savePendingMedia = async () => {
    if (!pendingMediaFiles.length) return
    const unnamedFiles = pendingMediaFiles.filter((item) => !pendingMediaNames[item.uid]?.trim())
    if (unnamedFiles.length) {
      notification.error({ message: 'Hãy nhập tên cho tất cả ảnh hoặc video trước khi lưu', placement: 'topRight' })
      return
    }
    setMediaUploading(true)
    const failed: any[] = []
    for (const item of pendingMediaFiles) {
      try {
        await uploadMedia(item.originFileObj || item, newMediaCategory, pendingMediaNames[item.uid])
      } catch {
        failed.push(item)
      }
    }
    setMediaUploading(false)
    setPendingMediaFiles(failed)
    if (failed.length) {
      notification.error({ message: `Không thể tải lên ${failed.length} tệp`, placement: 'topRight' })
      return
    }
    notification.success({ message: `Đã lưu ${pendingMediaFiles.length} tệp vào thư viện`, placement: 'topRight' })
    setAddMediaOpen(false)
    setPendingMediaNames({})
  }
  const saveMedia = async () => {
    if (!editingMedia) return
    const extension = editingMedia.name.match(/\.[^/.]+$/)?.[0] || ''
    const cleanName = editingMediaName.replace(/\.[^/.]+$/, '')
    const response = await axios.put(`/api/admin/content/media/${editingMedia.id}`, { ...editingMedia, name: `${cleanName}${extension}`, category: editingMediaCategory })
    setMediaAssets(items => items.map(item => item.id === editingMedia.id ? response.data.data : item))
    setEditingMedia(null)
    notification.success({ message: 'Đã cập nhật tệp', placement: 'topRight' })
  }
  const deleteMedia = async (media: any) => {
    await axios.delete(`/api/admin/content/media/${media.id}`)
    setMediaAssets(items => items.filter(item => item.id !== media.id))
    notification.success({ message: 'Đã xóa tệp khỏi thư viện', placement: 'topRight' })
  }
  const website = (
    <>
      <Form.Item name="primaryPhoneIndex" hidden><Input/></Form.Item>
      <Form.Item name="primaryEmailIndex" hidden><Input/></Form.Item>
      <Form.Item name="primaryPhone" hidden><Input/></Form.Item>
      <Form.Item name="primaryEmail" hidden><Input/></Form.Item>
      <Form.Item
        label="Tên khách sạn"
        name="brandName"
        rules={[{ required: true, message: 'Nhập tên khách sạn' }]}
      >
        <Input/>
      </Form.Item>
      <Form.Item label="Slogan" name="slogan">
        <Input/>
      </Form.Item>
      <Form.Item label="Logo">
        <Space>
          <Upload
            accept="image/*"
            showUploadList={false}
            customRequest={uploadLogo}
          >
            <Button icon={<UploadOutlined/>}>Tải tệp lên</Button>
          </Upload>
          <Form.Item noStyle shouldUpdate>
            {() =>
              (logoPreview || form.getFieldValue('logoUrl')) && (
                <img
                  src={logoPreview || form.getFieldValue('logoUrl')}
                  alt="Xem chi tiết logo"
                  onClick={() => setPreviewLogoOpen(true)}
                  style={{ height: 52, maxWidth: 180, objectFit: 'contain', cursor: 'zoom-in', border: '1px solid #eee', borderRadius: 6 }}
                />
              )}
          </Form.Item>
          <Button danger onClick={() => { form.setFieldValue('logoUrl', ''); setLogoPreview('') }}>Xóa logo</Button>
        </Space>
      </Form.Item>
      <Form.Item name="logoUrl" hidden>
        <Input/>
      </Form.Item>
      <Form.List name="phones">
        {(fields, { add, remove }) => (
          <>
            <Form.Item label="Số điện thoại">
              <Button
                onClick={() => {
                  add({ value: '' })
                  if (!fields.length) form.setFieldValue('primaryPhoneIndex', 0)
                }}
              >
                Thêm số điện thoại
              </Button>
            </Form.Item>
            <Form.Item shouldUpdate noStyle>
              {() => (
                <Radio.Group
                  value={form.getFieldValue('primaryPhoneIndex')}
                  onChange={(event) => {
                    const index = Number(event.target.value)
                    form.setFieldValue('primaryPhoneIndex', index)
                    form.setFieldValue('primaryPhone', form.getFieldValue('phones')?.[index]?.value || '')
                  }}
                >
                  {fields.map((field) => (
                    <Space
                      key={field.key}
                      style={{ display: 'flex', marginBottom: 8 }}
                    >
                      <Radio value={field.name} aria-label={`Chọn số điện thoại ${field.name + 1}`}/>
                      <Form.Item
                        {...field}
                        name={[field.name, 'value']}
                        noStyle
                        rules={[
                          { required: true, message: 'Nhập số điện thoại' },
                          {
                            validator: (_rule, value) => !value || isValidPhoneNumber(value)
                              ? Promise.resolve()
                              : Promise.reject(new Error('Nhập số điện thoại Việt Nam hoặc hotline 1800/1900'))
                          },
                          {
                            validator: (_rule, value) => {
                              if (!value) return Promise.resolve()
                              const current = normalizePhoneNumber(value)
                              const duplicates = (form.getFieldValue('phones') || [])
                                .map((item: any) => normalizePhoneNumber(typeof item === 'object' ? item?.value : item))
                                .filter((phone: string) => phone === current).length
                              return duplicates > 1
                                ? Promise.reject(new Error('Số điện thoại này đã được nhập'))
                                : Promise.resolve()
                            }
                          }
                        ]}
                      >
                        <Input
                          type="tel"
                          maxLength={20}
                          style={{ width: 280 }}
                          placeholder="0912 345 678, +84 912 345 678 hoặc 1900 1234"
                        />
                      </Form.Item>
                      <Button danger onClick={() => remove(field.name)}>
                        Xóa
                      </Button>
                    </Space>
                  ))}
                </Radio.Group>
              )}
            </Form.Item>
          </>
        )}
      </Form.List>
      <Form.List name="emails">
        {(fields, { add, remove }) => (
          <>
            <Form.Item label="Email">
              <Button
                onClick={() => {
                  add({ value: '' })
                  if (!fields.length) form.setFieldValue('primaryEmailIndex', 0)
                }}
              >
                Thêm email
              </Button>
            </Form.Item>
            <Form.Item shouldUpdate noStyle>
              {() => (
                <Radio.Group
                  value={form.getFieldValue('primaryEmailIndex')}
                  onChange={(event) => {
                    const index = Number(event.target.value)
                    form.setFieldValue('primaryEmailIndex', index)
                    form.setFieldValue('primaryEmail', form.getFieldValue('emails')?.[index]?.value || '')
                  }}
                >
                  {fields.map((field) => (
                    <Space
                      key={field.key}
                      style={{ display: 'flex', marginBottom: 8 }}
                    >
                      <Radio value={field.name} aria-label={`Chọn email ${field.name + 1}`}/>
                      <Form.Item
                        {...field}
                        name={[field.name, 'value']}
                        noStyle
                        rules={[
                          {
                            type: 'email',
                            transform: (value) => value?.trim(),
                            message: 'Email chưa đúng định dạng'
                          },
                          { required: true, message: 'Nhập email' },
                          {
                            validator: (_rule, value) => {
                              if (!value) return Promise.resolve()
                              const current = normalizeEmail(value)
                              const duplicates = (form.getFieldValue('emails') || [])
                                .map((item: any) => normalizeEmail(typeof item === 'object' ? item?.value : item))
                                .filter((email: string) => email === current).length
                              return duplicates > 1
                                ? Promise.reject(new Error('Email này đã được nhập'))
                                : Promise.resolve()
                            }
                          }
                        ]}
                      >
                        <Input
                          type="email"
                          maxLength={254}
                          style={{ width: 280 }}
                          placeholder="email@domain.com"
                        />
                      </Form.Item>
                      <Button danger onClick={() => remove(field.name)}>
                        Xóa
                      </Button>
                    </Space>
                  ))}
                </Radio.Group>
              )}
            </Form.Item>
          </>
        )}
      </Form.List>
      <Form.Item
        label="Địa chỉ"
        name="address"
        rules={[{ required: true, message: 'Nhập địa chỉ' }]}
      >
        <TextArea
          rows={2}
          placeholder="Địa chỉ này sẽ được dùng để mở Google Maps"
        />
      </Form.Item>
      <Form.Item
        label="URL Google Maps"
        name="mapUrl"
        rules={[{ type: 'url', message: 'URL bản đồ chưa đúng định dạng' }]}
      >
        <Input placeholder="Dán link Google Maps hoặc link nhúng Google Maps"/>
      </Form.Item>
      <Form.List name="workingHoursDetails">
        {(fields, { add, remove }) => (
          <>
            <Form.Item label="Giờ làm việc chi tiết">
              <Button onClick={() => add({ department: '', hours: '' })}>
                Thêm bộ phận
              </Button>
            </Form.Item>
            {fields.map((field) => (
              <Space key={field.key} align="start" style={{ display: 'flex', marginBottom: 8 }}>
                <Form.Item
                  {...field}
                  name={[field.name, 'department']}
                  rules={[{ required: true, message: 'Nhập bộ phận' }]}
                  style={{ marginBottom: 0 }}
                >
                  <Input placeholder="Lễ tân"/>
                </Form.Item>
                <Form.Item
                  {...field}
                  name={[field.name, 'hours']}
                  rules={[{ required: true, message: 'Nhập giờ làm việc' }]}
                  style={{ marginBottom: 0 }}
                >
                  <Input placeholder="24/7 hoặc 08:00 - 22:00"/>
                </Form.Item>
                <Button danger style={{ minWidth: 56 }} onClick={() => remove(field.name)}>
                  Xóa
                </Button>
              </Space>
            ))}
          </>
        )}
      </Form.List>
      <Form.List name="socialLinks">
        {(fields, { add, remove }) => (
          <>
            <Form.Item label="Liên kết mạng xã hội">
              <Button onClick={() => add({ type: 'facebook', url: '' })}>
                Thêm liên kết
              </Button>
            </Form.Item>
            {fields.map((field) => (
              <Space
                key={field.key}
                align="baseline"
                style={{ display: 'flex' }}
              >
                <Form.Item
                  {...field}
                  name={[field.name, 'type']}
                  rules={[{ required: true }]}
                >
                  <Select
                    style={{ width: 140 }}
                    options={[
                      'facebook',
                      'instagram',
                      'youtube',
                      'tiktok',
                      'zalo',
                      'x'
                    ].map((x) => ({ value: x, label: x }))}
                  />
                </Form.Item>
                <Form.Item
                  {...field}
                  name={[field.name, 'url']}
                  rules={[
                    { type: 'url', message: 'Liên kết chưa đúng định dạng' }
                  ]}
                >
                  <Input placeholder="https://..."/>
                </Form.Item>
                <Button danger onClick={() => remove(field.name)}>
                  Xóa
                </Button>
              </Space>
            ))}
          </>
        )}
      </Form.List>
      <Form.Item label="Nội dung bản quyền footer" name="footerCopyright">
        <Input placeholder="© 2026 Tên khách sạn. Bảo lưu mọi quyền."/>
      </Form.Item>

      <Divider orientation="left">Thanh toán PayOS (VietQR)</Divider>
      <Form.Item
        label="PayOS Client ID"
        name="payosClientId"
        tooltip="ClientID của cổng thanh toán PayOS"
        style={{ maxWidth: 520 }}
      >
        <Input.Password placeholder="areca-hotel" autoComplete="new-password"/>
      </Form.Item>
      <Form.Item
        label="PayOS API Key"
        name="payosApiKey"
        tooltip="API Key cổng thanh toán PayOS"
        style={{ maxWidth: 520 }}
      >
        <Input.Password placeholder="Nhập API Key" autoComplete="new-password"/>
      </Form.Item>
      <Form.Item
        label="PayOS Checksum Key"
        name="payosChecksumKey"
        tooltip="Checksum Key cổng thanh toán PayOS"
        style={{ maxWidth: 520 }}
      >
        <Input.Password placeholder="Nhập Checksum Key" autoComplete="new-password"/>
      </Form.Item>

      <Divider orientation="left">Cấu hình SMTP (Email)</Divider>
      <Space align="center" style={{ marginBottom: 16 }}>
        <Switch
          checked={smtp.enabled ?? true}
          onChange={(checked) => setSmtp((state: any) => ({ ...state, enabled: checked }))}
        />
        <span style={{ fontWeight: 600 }}>Bật gửi email qua SMTP</span>
      </Space>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 140px', gap: 12, maxWidth: 980 }}>
        <Form.Item label="SMTP Host">
          <Input
            value={smtp.host || ''}
            onChange={(event) => setSmtp((state: any) => ({ ...state, host: event.target.value }))}
            placeholder="smtp.gmail.com"
          />
        </Form.Item>
        <Form.Item label="Tên người gửi (From name)">
          <Input
            value={smtp.fromName || ''}
            onChange={(event) => setSmtp((state: any) => ({ ...state, fromName: event.target.value }))}
            placeholder="Areca Hotel"
          />
        </Form.Item>
        <Form.Item label="Port">
          <Input
            value={smtp.port ?? 587}
            onChange={(event) => setSmtp((state: any) => ({ ...state, port: event.target.value.replace(/[^0-9]/g, '') }))}
            placeholder="587"
          />
        </Form.Item>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, maxWidth: 980 }}>
        <Form.Item label="Tài khoản SMTP (Username)">
          <Input
            value={smtp.username || ''}
            onChange={(event) => setSmtp((state: any) => ({ ...state, username: event.target.value }))}
            placeholder="email@gmail.com"
            autoComplete="off"
          />
        </Form.Item>
        <Form.Item label="Mật khẩu / App password">
          <Input.Password
            value={smtp.password || ''}
            onChange={(event) => setSmtp((state: any) => ({ ...state, password: event.target.value }))}
            placeholder="Nhập mật khẩu ứng dụng"
            autoComplete="new-password"
          />
        </Form.Item>
        <Form.Item label="Email người gửi (From address)">
          <Input
            value={smtp.fromAddress || ''}
            onChange={(event) => setSmtp((state: any) => ({ ...state, fromAddress: event.target.value }))}
            placeholder="email@gmail.com"
          />
        </Form.Item>
      </div>
      <Space wrap style={{ marginBottom: 8 }}>
        <Input
          value={smtpTestEmail}
          onChange={(event) => setSmtpTestEmail(event.target.value)}
          placeholder="Email nhận thử, VD: ban@areca.vn"
          style={{ width: 280 }}
        />
        <Button onClick={testSmtp} loading={smtpTesting}>
          Gửi email thử
        </Button>
        <span style={{ fontSize: 12, color: '#8c8c8c' }}>
          Nhấn "Lưu thay đổi" ở trên để lưu cấu hình SMTP.
        </span>
      </Space>
    </>
  )
  const panels: Record<string, React.ReactNode> = {
    website,
    home: <>
      <Alert type="info" showIcon message="Cấu hình nội dung trang chủ" description="Phòng, dịch vụ, thư viện và bài viết đã có API riêng nên không cấu hình trùng tại đây." style={{ marginBottom: 16 }}/>
      <Tabs activeKey={homeTab} onChange={setHomeTab} style={{ marginBottom: 20 }} items={[{ key: 'hero', label: <span><PictureOutlined/> Banner Hero</span> }, { key: 'about', label: <span><AppstoreOutlined/> Giá trị thương hiệu</span> }, { key: 'amenities', label: <span><PictureOutlined/> Tiện ích nổi bật</span> }, { key: 'energy', label: <span><PictureOutlined/> Tái tạo năng lượng</span> }, { key: 'video', label: <span><PlayCircleOutlined/> Video giới thiệu</span> }, { key: 'testimonials', label: <span><CommentOutlined/> Đánh giá khách hàng</span> }]}/>
      <div style={{ display: homeTab === 'hero' ? 'block' : 'none' }}>
        <Divider orientation="left">Banner Hero</Divider>
        <Form.List name="heroSlides">{(fields, { add, remove }) => <><Button type="primary" icon={<PlusOutlined/>} onClick={() => add({ badge: '', titleLine1: '', titleLine2: '', description: '', primaryLabel: 'Khám phá', primaryHref: '#rooms', secondaryLabel: '', secondaryHref: '#video' })}>Thêm banner</Button>{fields.map((field, index) => <Card key={field.key} size="small" title={`Banner ${index + 1}`} extra={<Button danger onClick={() => remove(field.name)}>Xóa</Button>} style={{ marginTop: 12 }}><Form.Item {...field} label="Nhãn" name={[field.name, 'badge']}><Input/></Form.Item><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}><Form.Item {...field} label="Dòng tiêu đề 1" name={[field.name, 'titleLine1']}><Input/></Form.Item><Form.Item {...field} label="Dòng tiêu đề 2" name={[field.name, 'titleLine2']}><Input/></Form.Item></div><Form.Item {...field} label="Mô tả" name={[field.name, 'desc']}><TextArea rows={3}/></Form.Item><div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 12 }}><Upload accept="image/*" maxCount={1} customRequest={uploadHomeImage(['heroSlides', field.name, 'bg'])}><Button icon={<UploadOutlined/>}>Tải ảnh nền</Button></Upload><Form.Item {...field} label="Đường dẫn ảnh nền" name={[field.name, 'bg']}><Input/></Form.Item></div><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12 }}><Form.Item {...field} label="Nút chính" name={[field.name, 'primaryLabel']}><Input/></Form.Item><Form.Item {...field} label="Liên kết nút chính" name={[field.name, 'primaryHref']}><Input/></Form.Item><Form.Item {...field} label="Nút phụ" name={[field.name, 'secondaryLabel']}><Input/></Form.Item><Form.Item {...field} label="Liên kết nút phụ" name={[field.name, 'secondaryHref']}><Input/></Form.Item></div></Card>)}</>}</Form.List>
      </div><div style={{ display: homeTab === 'about' ? 'block' : 'none' }}><Divider orientation="left">Giá trị thương hiệu</Divider>
        <Form.Item label="Nhãn" name={['about', 'eyebrow']}><Input/></Form.Item><Form.Item label="Tiêu đề" name={['about', 'title']}><TextArea rows={2}/></Form.Item><Form.Item label="Mô tả" name={['about', 'description']}><TextArea rows={4}/></Form.Item>
        <Form.List name={['about', 'values']}>{(fields, { add, remove }) => <><Button onClick={() => add({ title: '', subtitle: '' })}>Thêm giá trị</Button>{fields.map(field => <Card key={field.key} size="small" style={{ marginTop: 10 }} extra={<Button danger onClick={() => remove(field.name)}>Xóa</Button>}><Form.Item {...field} label="Tên giá trị" name={[field.name, 'title']}><Input/></Form.Item><Form.Item {...field} label="Mô tả" name={[field.name, 'subtitle']}><Input/></Form.Item><Upload accept="image/*" maxCount={1} customRequest={uploadHomeImage(['about', 'values', field.name, 'image'])}><Button icon={<UploadOutlined/>}>Tải ảnh</Button></Upload><Form.Item {...field} label="Đường dẫn ảnh" name={[field.name, 'image']}><Input/></Form.Item></Card>)}</>}</Form.List>
        {/* eslint-disable-next-line react/jsx-closing-tag-location */}
      </div>
      <div style={{ display: homeTab === 'amenities' ? 'block' : 'none' }}>
        <Divider orientation="left">Thẻ tiện ích nổi bật</Divider>
        <Form.List name="amenities">
          {(fields, { add, remove }) => (
            <>
              <Button type="primary" icon={<PlusOutlined/>} onClick={() => add({ id: '', label: '', sub: '', badge: '', note: '', image: '' })}>Thêm tiện ích</Button>
              {fields.map((field, index) => (
                <Card key={field.key} size="small" title={`Tiện ích ${index + 1}`} extra={<Button danger onClick={() => remove(field.name)}>Xóa</Button>} style={{ marginTop: 12 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr 1fr', gap: 12 }}>
                    <Form.Item {...field} label="Mã" name={[field.name, 'id']} rules={[{ required: true, message: 'Nhập mã tiện ích' }]}><Input placeholder="spa"/></Form.Item>
                    <Form.Item {...field} label="Tiêu đề" name={[field.name, 'label']} rules={[{ required: true, message: 'Nhập tiêu đề' }]}><Input placeholder="Spa & Trị Liệu"/></Form.Item>
                    <Form.Item {...field} label="Nhãn phụ" name={[field.name, 'sub']}><Input placeholder="Thư giãn & Phục hồi"/></Form.Item>
                  </div>
                  <Form.Item {...field} label="Nhãn trên ảnh" name={[field.name, 'badge']}><Input placeholder="Thư giãn tối đa"/></Form.Item>
                  <Form.Item {...field} label="Mô tả" name={[field.name, 'note']}><TextArea rows={2} placeholder="Mô tả tiện ích"/></Form.Item>
                  <Upload accept="image/*" maxCount={1} customRequest={uploadHomeImage(['amenities', field.name, 'image'])}><Button icon={<UploadOutlined/>}>Tải ảnh tiện ích</Button></Upload>
                  <Form.Item {...field} label="Đường dẫn ảnh" name={[field.name, 'image']}><Input placeholder="Ảnh tải lên sẽ tự điền tại đây"/></Form.Item>
                </Card>
              ))}
            </>
          )}
        </Form.List>
      </div>
      <div style={{ display: homeTab === 'energy' ? 'block' : 'none' }}>
        <Divider orientation="left">Thẻ tái tạo năng lượng</Divider>
        <Form.Item label="Tiêu đề phần" name="energyTitle"><Input placeholder="TÁI TẠO NĂNG LƯỢNG"/></Form.Item>
        <Form.List name="energyServices">
          {(fields, { add, remove }) => (
            <>
              <Button type="primary" icon={<PlusOutlined/>} onClick={() => add({ id: '', title: '', desc: '', image: '', isFeatured: false })}>Thêm thẻ dịch vụ</Button>
              {fields.map((field, index) => (
                <Card key={field.key} size="small" title={`Thẻ dịch vụ ${index + 1}`} extra={<Button danger onClick={() => remove(field.name)}>Xóa</Button>} style={{ marginTop: 12 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: 12 }}>
                    <Form.Item {...field} label="Mã" name={[field.name, 'id']} rules={[{ required: true, message: 'Nhập mã dịch vụ' }]}><Input placeholder="teahouse"/></Form.Item>
                    <Form.Item {...field} label="Tên hiển thị dọc" name={[field.name, 'title']} rules={[{ required: true, message: 'Nhập tên dịch vụ' }]}><Input placeholder="TEA HOUSE"/></Form.Item>
                  </div>
                  <Form.Item {...field} label="Mô tả" name={[field.name, 'desc']}><TextArea rows={4} placeholder="Nội dung hiển thị trên ảnh"/></Form.Item>
                  <Form.Item {...field} label="Thẻ nổi bật" name={[field.name, 'isFeatured']} valuePropName="checked"><Switch/></Form.Item>
                  <Upload accept="image/*" maxCount={1} customRequest={uploadHomeImage(['energyServices', field.name, 'image'])}><Button icon={<UploadOutlined/>}>Tải ảnh dịch vụ</Button></Upload>
                  <Form.Item {...field} label="Đường dẫn ảnh" name={[field.name, 'image']}><Input placeholder="Ảnh tải lên sẽ tự điền tại đây"/></Form.Item>
                </Card>
              ))}
            </>
          )}
        </Form.List>
      </div>
      <div style={{ display: homeTab === 'video' ? 'block' : 'none' }}>
        <Divider orientation="left">Video giới thiệu</Divider>
        <Form.Item label="Nhãn" name={['video', 'eyebrow']}><Input/></Form.Item>
        <Form.Item label="Tiêu đề" name={['video', 'title']}><Input/></Form.Item>
        <Form.Item label="Mô tả" name={['video', 'description']}><TextArea rows={2}/></Form.Item>
        <Form.Item label="Liên kết video" name={['video', 'url']}><Input placeholder="https://youtube.com/..."/></Form.Item>
        <Upload accept="image/*" maxCount={1} customRequest={uploadHomeImage(['video', 'background'])}><Button icon={<UploadOutlined/>}>Tải ảnh nền video</Button></Upload>
        <Form.Item label="Đường dẫn ảnh nền" name={['video', 'background']}><Input/></Form.Item>
      </div>
      <div style={{ display: homeTab === 'testimonials' ? 'block' : 'none' }}>
        <Divider orientation="left">Đánh giá khách hàng</Divider>
        <Form.Item label="Nhãn" name={['testimonials', 'eyebrow']}><Input/></Form.Item>
        <Form.Item label="Tiêu đề" name={['testimonials', 'title']}><Input/></Form.Item>
        <Form.List name={['testimonials', 'items']}>
          {(fields, { add, remove }) => (
            <>
              <Button type="primary" icon={<PlusOutlined/>} onClick={() => add({ name: '', role: '', room: '', stars: 5, text: '' })}>Thêm đánh giá</Button>
              {fields.map(field => (
                <Card key={field.key} size="small" style={{ marginTop: 10 }} extra={<Button danger onClick={() => remove(field.name)}>Xóa</Button>}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 100px', gap: 12 }}>
                    <Form.Item {...field} label="Họ tên" name={[field.name, 'name']}><Input/></Form.Item>
                    <Form.Item {...field} label="Thông tin" name={[field.name, 'role']}><Input/></Form.Item>
                    <Form.Item {...field} label="Loại phòng" name={[field.name, 'room']}><Input/></Form.Item>
                    <Form.Item {...field} label="Sao" name={[field.name, 'stars']}><Input type="number" min={1} max={5}/></Form.Item>
                  </div>
                  <Upload accept="image/*" maxCount={1} customRequest={uploadHomeImage(['testimonials', 'items', field.name, 'avatar'])}><Button icon={<UploadOutlined/>}>Tải ảnh đại diện</Button></Upload>
                  <Form.Item {...field} label="Đường dẫn ảnh đại diện" name={[field.name, 'avatar']}><Input/></Form.Item>
                  <Form.Item {...field} label="Nội dung đánh giá" name={[field.name, 'text']}><TextArea rows={3}/></Form.Item>
                </Card>
              ))}
            </>
          )}
        </Form.List>
      </div>
      {/* eslint-disable-next-line react/jsx-closing-tag-location */}
    </>,
    contact: (
      <>
        <Tabs
          activeKey={contactTab}
          onChange={setContactTab}
          style={{ marginBottom: 20 }}
          items={[
            { key: 'inbox', label: <span><MailOutlined/> Danh sách liên hệ</span> },
            { key: 'settings', label: <span><SettingOutlined/> Cấu hình hiển thị</span> }
          ]}
        />
        {contactTab === 'inbox' && (
          <>
            <Space wrap style={{ marginBottom: 16 }}>
              <Input
                allowClear
                value={contactQuery}
                onChange={(event) => setContactQuery(event.target.value)}
                placeholder="Tìm họ tên, email, điện thoại, chủ đề..."
                style={{ width: 320 }}
              />
              <Select
                allowClear
                value={contactStatus || undefined}
                onChange={(value) => setContactStatus(value || '')}
                placeholder="Tất cả trạng thái"
                style={{ width: 180 }}
                options={[
                  { value: 'NEW', label: 'Mới gửi' },
                  { value: 'VIEWED', label: 'Đã xem' },
                  { value: 'REPLIED', label: 'Đã trả lời' }
                ]}
              />
            </Space>
            <Table
              rowKey="id"
              pagination={{
                pageSize: 10,
                showTotal: (total) => `${total} liên hệ`
              }}
              onRow={(record) => ({
                onClick: () => openContact(record),
                style: { cursor: 'pointer' }
              })}
              columns={[
                {
                  title: 'Thời gian',
                  dataIndex: 'createdAt',
                  width: 180,
                  render: (v) => (v ? new Date(v).toLocaleString('vi-VN') : '')
                },
                { title: 'Họ tên', dataIndex: 'name', ellipsis: true },
                { title: 'Email', dataIndex: 'email', ellipsis: true },
                { title: 'Điện thoại', dataIndex: 'phone', ellipsis: true },
                { title: 'Chủ đề', dataIndex: 'subject', ellipsis: true },
                { title: 'Nội dung', dataIndex: 'message', ellipsis: true },
                {
                  title: 'Trạng thái',
                  dataIndex: 'status',
                  width: 120,
                  render: (value) =>
                    ({ NEW: 'Mới gửi', VIEWED: 'Đã xem', REPLIED: 'Đã trả lời' })[
                      value
                    ] || value
                }
              ]}
              dataSource={filteredContacts}
              locale={{ emptyText: 'Không có liên hệ phù hợp điều kiện tìm kiếm.' }}
            />
          </>
        )}
        {contactTab === 'settings' && (
          <>
            <Form.Item label="Nhãn phần đầu trang" name={['hero', 'eyebrow']}><Input placeholder="LIÊN HỆ VỚI CHÚNG TÔI"/></Form.Item>
            <Form.Item label="Tiêu đề phần đầu trang" name={['hero', 'title']}><Input placeholder="Chúng Tôi Luôn Sẵn Sàng Phục Vụ"/></Form.Item>
            <Form.Item label="Mô tả phần đầu trang" name={['hero', 'description']}><TextArea rows={4} showCount maxLength={500} placeholder="Nội dung giới thiệu ngắn hiển thị dưới tiêu đề"/></Form.Item>
            <Form.List name="quickContacts">{(fields, { add, remove }) => <><Form.Item label="Các thẻ hỗ trợ nhanh"><Button onClick={() => add({ title: '', description: '' })}>Thêm thẻ</Button></Form.Item>{fields.map(field => <Space key={field.key} style={{ display: 'flex', alignItems: 'flex-start' }}><Form.Item {...field} name={[field.name, 'title']} rules={[{ required: true }]}><Input placeholder="Hỗ trợ 24/7"/></Form.Item><Form.Item {...field} name={[field.name, 'description']} rules={[{ required: true }]}><TextArea rows={2} style={{ width: 320 }} placeholder="Tổng đài luôn sẵn sàng"/></Form.Item><Button danger onClick={() => remove(field.name)}>Xóa</Button></Space>)}</>}</Form.List>
            <Form.List name="workingHoursDetails">{(fields, { add, remove }) => <><Form.Item label="Giờ làm việc chi tiết"><Button onClick={() => add({ department: '', hours: '' })}>Thêm bộ phận</Button></Form.Item>{fields.map(field => <Space key={field.key} style={{ display: 'flex' }}><Form.Item {...field} name={[field.name, 'department']}><Input placeholder="Lễ tân"/></Form.Item><Form.Item {...field} name={[field.name, 'hours']}><Input placeholder="24/7"/></Form.Item><Button danger onClick={() => remove(field.name)}>Xóa</Button></Space>)}</>}</Form.List>
            <Form.List name="faqs">{(fields, { add, remove }) => <><Form.Item label="Câu hỏi thường gặp"><Button onClick={() => add({ question: '', answer: '' })}>Thêm câu hỏi</Button></Form.Item>{fields.map(field => <div key={field.key} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 12, alignItems: 'flex-start' }}><Form.Item {...field} name={[field.name, 'question']}><TextArea rows={3} placeholder="Câu hỏi"/></Form.Item><Form.Item {...field} name={[field.name, 'answer']}><TextArea rows={3} placeholder="Câu trả lời chi tiết"/></Form.Item><Button danger onClick={() => remove(field.name)}>Xóa</Button></div>)}</>}</Form.List>
          </>
        )}
      </>
    ),
    about: (
      <>
        <Form.Item label="Nhãn giới thiệu" name="introEyebrow">
          <Input/>
        </Form.Item>
        <Form.Item label="Tiêu đề giới thiệu" name="introTitle">
          <TextArea rows={2}/>
        </Form.Item>
        <Form.Item label="Nội dung giới thiệu" name="introDescription">
          <TextArea rows={6}/>
        </Form.Item>
        <Form.Item label="Hai ảnh phần giới thiệu"><Upload.Dragger accept="image/*" maxCount={2} multiple beforeUpload={stageAboutAsset('introImageUrl')}><p className="ant-upload-text">Kéo thả tối đa 2 ảnh hoặc bấm để chọn</p><p className="ant-upload-hint">Ảnh chỉ được tải lên khi bấm Lưu thay đổi</p></Upload.Dragger></Form.Item>
        <Form.Item label="Video giới thiệu"><Upload.Dragger accept="video/*" beforeUpload={stageAboutAsset('introVideoUrl')}><p className="ant-upload-text">Kéo thả video</p></Upload.Dragger></Form.Item>
        <Form.List name="introFeatures">
          {(fields, { add, remove }) => (
            <>
              <Form.Item label="Điểm nổi bật"><Button onClick={() => add({ title: '', description: '' })}>Thêm điểm nổi bật</Button></Form.Item>
              {fields.map((field) => (
                <Space key={field.key} align="start" style={{ display: 'flex' }}>
                  <Form.Item {...field} name={[field.name, 'title']}><Input placeholder="Tiêu đề"/></Form.Item>
                  <Form.Item {...field} name={[field.name, 'description']}><TextArea rows={2} style={{ width: 360 }} placeholder="Mô tả"/></Form.Item>
                  <Button danger onClick={() => remove(field.name)}>Xóa</Button>
                </Space>
              ))}
            </>
          )}
        </Form.List>
        <Form.Item label="Nhãn tiện ích" name="loungeEyebrow"><Input/></Form.Item>
        <Form.Item label="Tiêu đề tiện ích" name="loungeTitle"><TextArea rows={2}/></Form.Item>
        <Form.Item label="Mô tả tiện ích" name="loungeDescription"><TextArea rows={4}/></Form.Item>
        <Form.Item label="Ảnh phần tiện ích"><Upload.Dragger accept="image/*" beforeUpload={stageAboutAsset('loungeImageUrl')}><p className="ant-upload-text">Kéo thả ảnh</p></Upload.Dragger></Form.Item>
        <Form.List name="stats">
          {(fields, { add, remove }) => (
            <>
              <Form.Item label="Số liệu thống kê"><Button onClick={() => add({ number: '', suffix: '+', label: '' })}>Thêm số liệu</Button></Form.Item>
              {fields.map((field) => (
                <Space key={field.key} align="start" style={{ display: 'flex' }}>
                  <Form.Item {...field} name={[field.name, 'number']}><Input placeholder="33"/></Form.Item>
                  <Form.Item {...field} name={[field.name, 'suffix']}><Input placeholder="+" style={{ width: 70 }}/></Form.Item>
                  <Form.Item {...field} name={[field.name, 'label']}><Input placeholder="Phòng nghỉ cao cấp" style={{ width: 260 }}/></Form.Item>
                  <Button danger onClick={() => remove(field.name)}>Xóa</Button>
                </Space>
              ))}
            </>
          )}
        </Form.List>
        <Form.Item label="Nhãn phần dịch vụ" name="servicesEyebrow"><Input/></Form.Item>
        <Form.Item label="Tiêu đề phần dịch vụ" name="servicesTitle"><TextArea rows={2}/></Form.Item>
        <Form.Item label="Mô tả phần dịch vụ" name="servicesDescription"><TextArea rows={4}/></Form.Item>
        <Form.Item label="Ảnh phần FAQ"><Upload.Dragger accept="image/*" beforeUpload={stageAboutAsset('faqImageUrl')}><p className="ant-upload-text">Kéo thả ảnh</p></Upload.Dragger></Form.Item>
      </>
    ),
    service: <><Form.Item label="Nhãn phần đầu" name="introEyebrow"><Input/></Form.Item><Form.Item label="Tiêu đề phần đầu" name="introTitle"><TextArea rows={2}/></Form.Item><Form.Item label="Mô tả phần đầu" name="introDescription"><TextArea rows={5}/></Form.Item><Form.Item label="Hai ảnh phần đầu"><Upload.Dragger accept="image/*" multiple maxCount={2} beforeUpload={stageAboutAsset('serviceIntroImages')}><p className="ant-upload-text">Kéo thả hai ảnh, sau đó bấm Lưu thay đổi</p></Upload.Dragger></Form.Item><Form.Item label="Nhãn danh sách dịch vụ" name="gridEyebrow"><Input/></Form.Item><Form.Item label="Tiêu đề danh sách dịch vụ" name="gridTitle"><TextArea rows={2}/></Form.Item><Form.List name="cards">{(fields, { add, remove }) => <><Form.Item label="Danh sách thẻ dịch vụ"><Button onClick={() => add({ label: '', title: '', description: '' })}>Thêm dịch vụ</Button></Form.Item>{fields.map((field) => <div key={field.key} style={{ display: 'grid', gridTemplateColumns: '150px 1fr 2fr auto', gap: 12, alignItems: 'start' }}><Form.Item {...field} name={[field.name, 'label']}><Input placeholder="01"/></Form.Item><Form.Item {...field} name={[field.name, 'title']}><Input placeholder="Tên dịch vụ"/></Form.Item><Form.Item {...field} name={[field.name, 'description']}><TextArea rows={2} placeholder="Mô tả dịch vụ"/></Form.Item><Button danger onClick={() => remove(field.name)}>Xóa</Button></div>)}</>}</Form.List></>,
    news: <NewsManagement/>,
    faq: (
      <>
        <Alert
          type="info"
          showIcon
          message="Nội dung hiển thị cho khách hàng"
          description="Các chính sách, giờ nhận/trả phòng và FAQ ở đây được dùng tại trang Liên hệ và các cửa sổ thông tin cho khách đặt phòng."
          style={{ marginBottom: 20 }}
        />
        <Tabs
          items={[
            {
              key: 'stay',
              label: <span><ClockCircleOutlined/> Lưu trú</span>,
              children: <div className="policy-form-grid"><Form.Item label="Giờ nhận phòng" name="checkIn" rules={[{ required: true, message: 'Chọn giờ nhận phòng' }]}><Input type="time"/></Form.Item><Form.Item label="Giờ trả phòng" name="checkOut" rules={[{ required: true, message: 'Chọn giờ trả phòng' }]}><Input type="time"/></Form.Item><Form.Item className="policy-form-grid__wide" label="Chính sách đặt phòng" name="bookingPolicy"><TextArea rows={8} showCount maxLength={6000} placeholder="Điều kiện xác nhận đặt phòng, thanh toán, thay đổi thông tin..."/></Form.Item><Form.Item className="policy-form-grid__wide" label="Chính sách hủy / hoàn tiền" name="cancellationPolicy"><TextArea rows={8} showCount maxLength={6000} placeholder="Thời hạn hủy miễn phí, phí hủy theo từng thời điểm, điều kiện hoàn tiền..."/></Form.Item></div>
            },
            {
              key: 'legal',
              label: <span><SafetyCertificateOutlined/> Bảo mật & điều khoản</span>,
              children: <><Form.Item label="Chính sách bảo mật" name="privacyPolicy"><TextArea rows={12} showCount maxLength={12000} placeholder="Nêu rõ loại thông tin thu thập, mục đích sử dụng, thời hạn lưu trữ và quyền của khách hàng..."/></Form.Item><Form.Item label="Điều khoản sử dụng" name="termsOfUse"><TextArea rows={12} showCount maxLength={12000} placeholder="Nêu rõ điều kiện sử dụng website và dịch vụ, trách nhiệm của các bên..."/></Form.Item></>
            },
            {
              key: 'faq',
              label: <span><QuestionCircleOutlined/> Câu hỏi thường gặp</span>,
              children: <Form.List name="faqs">{(fields, { add, remove }) => <><Button type="primary" icon={<PlusOutlined/>} onClick={() => add({ question: '', answer: '' })}>Thêm câu hỏi</Button><div style={{ marginTop: 14 }}>{fields.map((field, index) => <Card key={field.key} size="small" title={`Câu hỏi ${index + 1}`} extra={<Button danger onClick={() => remove(field.name)}>Xóa</Button>} style={{ marginBottom: 12 }}><Form.Item {...field} label="Câu hỏi" name={[field.name, 'question']} rules={[{ required: true, message: 'Nhập câu hỏi' }]}><Input placeholder="Ví dụ: Tôi có thể hủy phòng miễn phí đến khi nào?"/></Form.Item><Form.Item {...field} label="Câu trả lời" name={[field.name, 'answer']} rules={[{ required: true, message: 'Nhập câu trả lời' }]}><TextArea rows={4} placeholder="Nhập câu trả lời chi tiết"/></Form.Item></Card>)}</div></>}</Form.List>
            }
          ]}
        />
      </>
    ),
    gallery: (
      <>
        <div className="media-library-toolbar">
          <div className="media-library-stats">
            <Card size="small" className="media-library-stat media-library-stat--image">
              <PictureOutlined/>
              <span><small>Ảnh</small><b>{mediaAssets.filter((item) => !/\.(mp4|webm|mov|ogv)$/i.test(item.url)).length}</b></span>
            </Card>
            <Card size="small" className="media-library-stat media-library-stat--video">
              <PlayCircleOutlined/>
              <span><small>Video</small><b>{mediaAssets.filter((item) => /\.(mp4|webm|mov|ogv)$/i.test(item.url)).length}</b></span>
            </Card>
            <Card size="small" className="media-library-stat media-library-stat--category">
              <AppstoreOutlined/>
              <span><small>Danh mục</small><b>{new Set(mediaAssets.map((item) => item.category)).size}</b></span>
            </Card>
          </div>
          <div className="media-library-filters">
            <Select
              allowClear
              placeholder="Lọc lĩnh vực"
              value={mediaCategory}
              onChange={setMediaCategory}
              style={{ width: 180 }}
              options={mediaCategoryOptions}
            />
            <Input allowClear placeholder="Tìm kiếm ảnh/video..." value={mediaQuery} onChange={(event) => setMediaQuery(event.target.value)} style={{ width: 280 }}/>
          </div>
        </div>
        <Table
          rowKey="id"
          onRow={(record) => ({ onClick: () => setSelectedMedia(record), style: { cursor: 'pointer' } })}
          dataSource={mediaAssets.filter((item) =>
            (!mediaCategory || item.category === mediaCategory) &&
            `${item.name} ${item.category}`.toLowerCase().includes(mediaQuery.toLowerCase())
          )}
          pagination={{ pageSize: 12 }}
          columns={[
            { title: 'Xem trước', dataIndex: 'url', render: (url) => /\.(mp4|webm|mov|ogv)$/i.test(url) ? <video src={url} muted style={{ width: 100, height: 60, objectFit: 'cover' }}/> : <img src={url} alt="" style={{ width: 100, height: 60, objectFit: 'cover', borderRadius: 4 }}/> },
            { title: 'Tên tệp', dataIndex: 'name', ellipsis: true, render: (name) => displayMediaName(name) },
            { title: 'Lĩnh vực', dataIndex: 'category', render: (category) => mediaCategoryLabels[category] || 'Khác' },
            { title: 'Loại', dataIndex: 'url', render: (url) => /\.(mp4|webm|mov|ogv)$/i.test(url) ? 'Video' : 'Hình ảnh' },
            { title: 'Thao tác', width: 140, render: (_, record) => <Space onClick={(event) => event.stopPropagation()}><Button onClick={() => { setEditingMedia(record); setEditingMediaName(displayMediaName(record.name)); setEditingMediaCategory(record.category) }}>Sửa</Button><Button danger onClick={() => deleteMedia(record)}>Xóa</Button></Space> }
          ]}
        />
      </>
    )
  }

  if (active === 'news') {
    return (
      <Card title={titles[section] || 'Quản lý tin tức & bài viết'}>
        <NewsManagement/>
      </Card>
    )
  }

  return (
    <>
      <Card className="system-config-card system-config-card--wide" title={titles[section] || 'Cấu hình hệ thống'} extra={active === 'gallery' ? <Button type="primary" icon={<PlusOutlined/>} onClick={() => setAddMediaOpen(true)}>Thêm ảnh/video</Button> : null}>
        <Form className="system-config-form system-config-form--wide" form={form} layout="vertical">
          {panels[active] || (
            <Alert type="info" message="Chức năng đang được cấu hình."/>
          )}
          {(active !== 'contact' || contactTab === 'settings') && active !== 'gallery' && (
            <div className="system-config-actions"><Button type="primary" onClick={save} loading={saving}>Lưu thay đổi</Button></div>
          )}
        </Form>
      </Card>
      <Modal
        title="Chi tiết yêu cầu liên hệ"
        open={!!selectedContact}
        onCancel={() => setSelectedContact(null)}
        footer={
          selectedContact && (
            <Space>
              <Tooltip title="Gọi điện">
                <Button
                  icon={<PhoneOutlined/>}
                  href={`tel:${selectedContact.phone}`}
                />
              </Tooltip>
              <Tooltip title="Nhắn tin SMS">
                <Button
                  icon={<MessageOutlined/>}
                  href={`sms:${selectedContact.phone}`}
                />
              </Tooltip>
              <Button
                icon={<CheckOutlined/>}
                disabled={selectedContact.status === 'REPLIED'}
                onClick={() => updateContactStatus(selectedContact, 'REPLIED')}
              >
                Đã trả lời
              </Button>
              <Button
                type="primary"
                icon={<MailOutlined/>}
                href={`mailto:${selectedContact.email}?subject=${encodeURIComponent(`Phản hồi: ${selectedContact.subject || 'Yêu cầu liên hệ'}`)}`}
              >
                Trả lời email
              </Button>
            </Space>
          )
        }
      >
        {selectedContact && (
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label="Thời gian">
              {new Date(selectedContact.createdAt).toLocaleString('vi-VN')}
            </Descriptions.Item>
            <Descriptions.Item label="Họ tên">
              {selectedContact.name}
            </Descriptions.Item>
            <Descriptions.Item label="Email">
              {selectedContact.email}
            </Descriptions.Item>
            <Descriptions.Item label="Điện thoại">
              {selectedContact.phone}
            </Descriptions.Item>
            <Descriptions.Item label="Chủ đề">
              {selectedContact.subject || '—'}
            </Descriptions.Item>
            <Descriptions.Item
              label="Nội dung"
              style={{ whiteSpace: 'pre-wrap' }}
            >
              {selectedContact.message}
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái">
              {{ NEW: 'Mới gửi', VIEWED: 'Đã xem', REPLIED: 'Đã trả lời' }[
                selectedContact.status
              ] || selectedContact.status}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
      <Modal title="Xem logo" open={previewLogoOpen} footer={null} onCancel={() => setPreviewLogoOpen(false)}>
        {(logoPreview || form.getFieldValue('logoUrl')) && <img src={logoPreview || form.getFieldValue('logoUrl')} alt="Logo" style={{ width: '100%', maxHeight: 420, objectFit: 'contain' }}/>}
      </Modal>
      <Modal title="Xem tệp thư viện" open={!!selectedMedia} footer={null} onCancel={() => setSelectedMedia(null)}>{selectedMedia && (/\.(mp4|webm|mov|ogv)$/i.test(selectedMedia.url) ? <video src={selectedMedia.url} controls style={{ width: '100%' }}/> : <img src={selectedMedia.url} alt={selectedMedia.name} style={{ width: '100%', maxHeight: 500, objectFit: 'contain' }}/>)}</Modal>
      <Modal
        title="Thêm ảnh/video"
        open={addMediaOpen}
        onCancel={() => { setPendingMediaFiles([]); setPendingMediaNames({}); setAddMediaOpen(false) }}
        footer={[
          <Button key="cancel" onClick={() => { setPendingMediaFiles([]); setPendingMediaNames({}); setAddMediaOpen(false) }}>Hủy</Button>,
          <Button key="save" type="primary" loading={mediaUploading} disabled={!pendingMediaFiles.length || pendingMediaFiles.some((file) => !pendingMediaNames[file.uid]?.trim())} onClick={savePendingMedia}>
            Lưu {pendingMediaFiles.length ? `(${pendingMediaFiles.length})` : ''}
          </Button>
        ]}
      >
        <Form layout="vertical">
          <Form.Item label="Lĩnh vực">
            <Select value={newMediaCategory} onChange={setNewMediaCategory} options={mediaCategoryOptions}/>
          </Form.Item>
          <Form.Item label="Tệp ảnh hoặc video">
            <Upload.Dragger
              accept="image/*,video/*"
              multiple
              listType="picture"
              fileList={pendingMediaFiles}
              beforeUpload={(file) => {
                setPendingMediaFiles((files) => [...files, file])
                setPendingMediaNames((names) => ({ ...names, [file.uid]: displayMediaName(file.name) }))
                return false
              }}
              onRemove={(file) => {
                setPendingMediaFiles((files) => files.filter((item) => item.uid !== file.uid))
                setPendingMediaNames((names) => {
                  const next = { ...names }
                  delete next[file.uid]
                  return next
                })
                return true
              }}
            >
              <p className="ant-upload-drag-icon"><UploadOutlined/></p>
              <p className="ant-upload-text">Kéo thả ảnh hoặc video vào đây</p>
              <p className="ant-upload-hint">Kiểm tra danh sách, xóa tệp không phù hợp rồi bấm Lưu</p>
            </Upload.Dragger>
          </Form.Item>
          {pendingMediaFiles.length > 0 && (
            <Form.Item label="Tên hiển thị">
              <Space direction="vertical" style={{ width: '100%' }} size={8}>
                {pendingMediaFiles.map((file) => (
                  <Input
                    key={file.uid}
                    value={pendingMediaNames[file.uid] || ''}
                    onChange={(event) => setPendingMediaNames((names) => ({ ...names, [file.uid]: event.target.value }))}
                    placeholder="Nhập tên ảnh hoặc video"
                    prefix={<PictureOutlined/>}
                    addonBefore={displayMediaName(file.name)}
                    required
                  />
                ))}
              </Space>
            </Form.Item>
          )}
        </Form>
        {(logoPreview || form.getFieldValue('logoUrl')) && <img src={logoPreview || form.getFieldValue('logoUrl')} alt="Logo" style={{ width: '100%', maxHeight: 420, objectFit: 'contain' }}/>}
      </Modal>
      <Modal title="Sửa thông tin tệp" open={!!editingMedia} onCancel={() => setEditingMedia(null)} onOk={saveMedia}><Form layout="vertical"><Form.Item label="Tên tệp"><Input value={editingMediaName} onChange={event => setEditingMediaName(event.target.value)}/></Form.Item><Form.Item label="Lĩnh vực"><Select value={editingMediaCategory} onChange={setEditingMediaCategory} options={[{ value: 'ROOM', label: 'Phòng nghỉ' }, { value: 'POOL', label: 'Hồ bơi' }, { value: 'RESTAURANT', label: 'Nhà hàng' }, { value: 'SPA', label: 'Spa & tiện ích' }, { value: 'NATURE', label: 'Thiên nhiên' }, { value: 'EVENT', label: 'Sự kiện' }, { value: 'OTHER', label: 'Khác' }]}/></Form.Item></Form></Modal>
    </>
  )
}
export default SystemConfigPage
