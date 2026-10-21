import { FC, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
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
  'gallery-settings': 'Thư viện file'
}

const SystemConfigPage: FC<{ section: string }> = ({ section }) => {
  const [form] = Form.useForm()
  const active = section.replace('-settings', '')
  const [saving, setSaving] = useState(false)
  const [contacts, setContacts] = useState<any[]>([])
  const [logoPreview, setLogoPreview] = useState('')
  const [previewLogoOpen, setPreviewLogoOpen] = useState(false)
  const [selectedContact, setSelectedContact] = useState<any | null>(null)
  const [contactQuery, setContactQuery] = useState('')
  const [contactStatus, setContactStatus] = useState('')
  const [contactTab, setContactTab] = useState('inbox')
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
      }).catch(() => {})
      return
    }
    axios
      .get(`/api/admin/site-contents/${active}`)
      .then((r) => {
        const value = JSON.parse(r.data.data.data || '{}')
        if (active === 'website') {
          if (Array.isArray(value.phones) && value.phones.length && value.primaryPhoneIndex === undefined) value.primaryPhoneIndex = 0
          if (Array.isArray(value.emails) && value.emails.length && value.primaryEmailIndex === undefined) value.primaryEmailIndex = 0
          setLogoPreview(value.logoUrl || '')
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
  const save = async () => {
    try {
      setSaving(true)
      const values = form.getFieldsValue()
      if (active === 'website') {
        const phoneIndex = Number(values.primaryPhoneIndex ?? 0)
        const emailIndex = Number(values.primaryEmailIndex ?? 0)
        values.primaryPhone = values.phones?.[phoneIndex]?.value || ''
        values.primaryEmail = values.emails?.[emailIndex]?.value || ''
        values.primaryPhoneIndex = phoneIndex
        values.primaryEmailIndex = emailIndex
      }
      if (active === 'service') {
        await axios.post('/api/admin/content/services', values)
      } else {
        await axios.put(`/api/admin/site-contents/${active}`, {
          key: active,
          data: JSON.stringify(values)
        })
      }
      notification.success({
        message: 'Đã lưu cấu hình',
        placement: 'topRight'
      })
    } catch {
      notification.error({
        message: 'Không thể lưu cấu hình',
        description: 'Vui lòng kiểm tra kết nối API và thử lại.',
        placement: 'topRight'
      })
    } finally {
      setSaving(false)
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
  const website = (
    <>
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
                <Form.Item name="primaryPhoneIndex" noStyle>
                  <Radio.Group onChange={(event) => { const index = Number(event.target.value); form.setFieldsValue({ primaryPhoneIndex: index, primaryPhone: form.getFieldValue('phones')?.[index]?.value || '' }) }}>
                    {fields.map((field) => (
                      <Space
                        key={field.key}
                        style={{ display: 'flex', marginBottom: 8 }}
                      >
                        <Radio value={field.name}>Số chính</Radio>
                        <Form.Item
                          {...field}
                          name={[field.name, 'value']}
                          noStyle
                          rules={[
                            { required: true, message: 'Nhập số điện thoại' }
                          ]}
                        >
                          <Input
                            style={{ width: 280 }}
                            placeholder="Ví dụ: 0229 123 456"
                          />
                        </Form.Item>
                        <Button danger onClick={() => remove(field.name)}>
                          Xóa
                        </Button>
                      </Space>
                    ))}
                  </Radio.Group>
                </Form.Item>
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
                <Form.Item name="primaryEmailIndex" noStyle>
                  <Radio.Group onChange={(event) => { const index = Number(event.target.value); form.setFieldsValue({ primaryEmailIndex: index, primaryEmail: form.getFieldValue('emails')?.[index]?.value || '' }) }}>
                    {fields.map((field) => (
                      <Space
                        key={field.key}
                        style={{ display: 'flex', marginBottom: 8 }}
                      >
                        <Radio value={field.name}>Email chính</Radio>
                        <Form.Item
                          {...field}
                          name={[field.name, 'value']}
                          noStyle
                          rules={[
                            {
                              type: 'email',
                              message: 'Email chưa đúng định dạng'
                            },
                            { required: true, message: 'Nhập email' }
                          ]}
                        >
                          <Input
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
                </Form.Item>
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
              <Space key={field.key} style={{ display: 'flex' }}>
                <Form.Item
                  {...field}
                  name={[field.name, 'department']}
                  rules={[{ required: true, message: 'Nhập bộ phận' }]}
                >
                  <Input placeholder="Lễ tân"/>
                </Form.Item>
                <Form.Item
                  {...field}
                  name={[field.name, 'hours']}
                  rules={[{ required: true, message: 'Nhập giờ làm việc' }]}
                >
                  <Input placeholder="24/7 hoặc 08:00 - 22:00"/>
                </Form.Item>
                <Button danger onClick={() => remove(field.name)}>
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
        <Input placeholder="Ac 2026 Tên khách sạn. Bảo lưu mọi quyền." />
      </Form.Item>

      <Divider orientation="left">Thanh toán PayOS (VietQR)</Divider>
      <Form.Item
        label="PayOS Client ID"
        name="payosClientId"
        tooltip="ClientID của cổng thanh toán PayOS"
        style={{ maxWidth: 520 }}
      >
        <Input.Password placeholder="vdcd-hotel" autoComplete="new-password" />
      </Form.Item>
      <Form.Item
        label="PayOS API Key"
        name="payosApiKey"
        tooltip="API Key cổng thanh toán PayOS"
        style={{ maxWidth: 520 }}
      >
        <Input.Password placeholder="Nhập API Key" autoComplete="new-password" />
      </Form.Item>
      <Form.Item
        label="PayOS Checksum Key"
        name="payosChecksumKey"
        tooltip="Checksum Key cổng thanh toán PayOS"
        style={{ maxWidth: 520 }}
      >
        <Input.Password placeholder="Nhập Checksum Key" autoComplete="new-password" />
      </Form.Item>
    </>
  )
  const panels: Record<string, React.ReactNode> = {
    website,
    home: (
      <>
        <Form.Item label="Tiêu đề hero" name="title">
          <Input/>
        </Form.Item>
        <Form.Item label="Mô tả hero" name="description">
          <TextArea rows={3}/>
        </Form.Item>
      </>
    ),
    contact: (
      <>
        <Tabs
          activeKey={contactTab}
          onChange={setContactTab}
          style={{ marginBottom: 20 }}
          items={[
            { key: 'inbox', label: 'Danh sách liên hệ' },
            { key: 'settings', label: 'Cấu hình hiển thị' }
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
            <Form.List name="faqs">{(fields, { add, remove }) => <><Form.Item label="Câu hỏi thường gặp"><Button onClick={() => add({ question: '', answer: '' })}>Thêm câu hỏi</Button></Form.Item>{fields.map(field => <div key={field.key} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 12, alignItems: 'flex-start' }}><Form.Item {...field} name={[field.name, 'question']}><TextArea rows={3} showCount maxLength={500} placeholder="Câu hỏi"/></Form.Item><Form.Item {...field} name={[field.name, 'answer']}><TextArea rows={3} showCount maxLength={1500} placeholder="Câu trả lời chi tiết"/></Form.Item><Button danger onClick={() => remove(field.name)}>Xóa</Button></div>)}</>}</Form.List>
          </>
        )}
      </>
    ),
    about: (
      <>
        <Form.Item label="Tiêu đề" name="title">
          <Input/>
        </Form.Item>
        <Form.Item label="Nội dung giới thiệu" name="content">
          <TextArea rows={6}/>
        </Form.Item>
      </>
    ),
    service: (
      <>
        <Form.Item label="Tên dịch vụ" name="name"><Input/></Form.Item>
        <Form.Item label="Slug URL" name="slug"><Input placeholder="spa-wellness"/></Form.Item>
        <Form.Item label="Mô tả ngắn" name="summary"><TextArea rows={3}/></Form.Item>
        <Form.Item label="Nội dung chi tiết" name="content"><TextArea rows={6}/></Form.Item>
        <Form.Item label="URL ảnh" name="imageUrl"><Input placeholder="/uploads/services/yyyymm/file.jpg"/></Form.Item>
        <Form.Item label="Nhóm dịch vụ" name="category"><Input placeholder="SPA, RESTAURANT, TRANSFER..."/></Form.Item>
        <Form.Item label="Thứ tự hiển thị" name="sortOrder"><Input type="number" min={0}/></Form.Item>
        <Form.Item label="Trạng thái hiển thị" name="isPublished"><Select options={[{ value: true, label: 'Đang hiển thị' }, { value: false, label: 'Ẩn' }]}/></Form.Item>
      </>
    ),
    news: (
      <Alert
        type="info"
        showIcon
        message="Quản lý tin tức"
        description="Tạo, sửa và xóa bài viết tại chức năng này."
      />
    ),
    faq: (
      <>
        <Form.Item label="Giờ nhận phòng" name="checkIn">
          <Input/>
        </Form.Item>
        <Form.Item label="Giờ trả phòng" name="checkOut">
          <Input/>
        </Form.Item>
        <Form.Item label="Chính sách đặt / hủy" name="policy">
          <TextArea rows={5}/>
        </Form.Item>
      </>
    ),
    gallery: (
      <Alert
        type="info"
        showIcon
        message="Thư viện tệp"
        description="Tất cả tệp tải lên được lưu trong thư mục wwwroot/uploads."
      />
    )
  }
  return (
    <>
      <Card title={titles[section] || 'Cấu hình hệ thống'}>
        <Form form={form} layout="vertical">
          {panels[active] || (
            <Alert type="info" message="Chức năng đang được cấu hình."/>
          )}
          {(active !== 'contact' || contactTab === 'settings') && (
            <Button type="primary" onClick={save} loading={saving}>
              Lưu thay đổi
            </Button>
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
    </>
  )
}
export default SystemConfigPage
