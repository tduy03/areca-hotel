import { useState, useEffect } from 'react'
import {
  Drawer,
  Form,
  Input,
  Select,
  Button,
  Switch,
  Upload,
  Card,
  Space,
  Tag,
  Row,
  Col,
  Tabs,
  notification,
  Image,
  Typography
} from 'antd'
import {
  UploadOutlined,
  PlusOutlined,
  DeleteOutlined,
  SaveOutlined,
  ThunderboltOutlined,
  FileTextOutlined,
  SettingOutlined,
  PictureOutlined
} from '@ant-design/icons'
import axios from 'axios'

const { TextArea } = Input
const { Text } = Typography

export interface INewsSection {
  id: string
  heading: string
  text: string
  image?: string
  imageCaption?: string
}

export interface INewsPost {
  id: string
  title: string
  slug?: string
  category: string
  status: 'PUBLISHED' | 'DRAFT'
  featured: 'YES' | 'NO' | boolean
  excerpt?: string
  image?: string
  author?: string
  authorRole?: string
  date?: string
  readTime?: string
  views?: number | string
  likes?: number | string
  tags?: string[]
  content?: {
    lead?: string
    sections?: INewsSection[]
    proTips?: string[]
  }
}

interface NewsPostDrawerProps {
  open: boolean
  post: INewsPost | null
  onClose: () => void
  onSave: (savedPost: INewsPost) => Promise<void>
}

export const CATEGORY_OPTIONS = [
  'Tin tức',
  'Ưu đãi',
  'Sự kiện',
  'Xu hướng',
  'Ẩm thực',
  'Trải nghiệm',
  'Cẩm nang',
  'Di sản & Văn hóa'
]

export const slugify = (text: string) => {
  return text
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .replace(/([^0-9a-z-\s])/g, '')
    .replace(/(\s+)/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export default function NewsPostDrawer({
  open,
  post,
  onClose,
  onSave
}: NewsPostDrawerProps) {
  const [form] = Form.useForm()
  const [saving, setSaving] = useState(false)
  const [coverPreview, setCoverPreview] = useState<string>('')
  const [coverUploading, setCoverUploading] = useState(false)
  const [sectionUploadings, setSectionUploadings] = useState<Record<number, boolean>>({})
  const [activeTab, setActiveTab] = useState('content')

  const isEditing = Boolean(post?.id)

  useEffect(() => {
    if (open) {
      if (post) {
        setCoverPreview(post.image || '')
        form.setFieldsValue({
          title: post.title || '',
          slug: post.slug || '',
          category: post.category || 'Tin tức',
          status: post.status === 'PUBLISHED',
          featured: post.featured === 'YES' || post.featured === true,
          excerpt: post.excerpt || '',
          image: post.image || '',
          author: post.author || 'Areca Resort',
          authorRole: post.authorRole || 'Ban biên tập',
          date: post.date || new Date().toISOString().slice(0, 10),
          readTime: post.readTime || '5 phút',
          views: post.views ?? 0,
          tags: Array.isArray(post.tags) ? post.tags : [],
          lead: post.content?.lead || '',
          sections: post.content?.sections || []
        })
      } else {
        setCoverPreview('')
        form.setFieldsValue({
          title: '',
          slug: '',
          category: 'Tin tức',
          status: true,
          featured: false,
          excerpt: '',
          image: '',
          author: 'Areca Resort',
          authorRole: 'Ban biên tập',
          date: new Date().toISOString().slice(0, 10),
          readTime: '5 phút',
          views: 0,
          tags: ['Nghỉ dưỡng', 'Ninh Bình'],
          lead: '',
          sections: [
            {
              id: `sec-${Date.now()}`,
              heading: '1. Không gian thiên nhiên độc đáo',
              text: 'Areca Resort tọa lạc giữa khung cảnh thiên nhiên hùng vĩ...',
              image: '',
              imageCaption: ''
            }
          ]
        })
      }
    }
  }, [open, post, form])

  // Handle Cover Image Upload
  const handleUploadCover = async (file: File) => {
    try {
      setCoverUploading(true)
      const data = new FormData()
      data.append('file', file)
      const res = await axios.post('/api/admin/upload/image?folder=news', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      const url = res.data?.data || ''
      form.setFieldValue('image', url)
      setCoverPreview(url)
      notification.success({ message: 'Tải ảnh bìa thành công!' })
    } catch {
      notification.error({ message: 'Không thể tải ảnh lên. Vui lòng thử lại!' })
    } finally {
      setCoverUploading(false)
    }
    return false
  }

  // Handle Section Image Upload
  const handleUploadSectionImage = async (file: File, sectionIndex: number) => {
    try {
      setSectionUploadings((prev) => ({ ...prev, [sectionIndex]: true }))
      const data = new FormData()
      data.append('file', file)
      const res = await axios.post('/api/admin/upload/image?folder=news', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      const url = res.data?.data || ''
      const currentSections = form.getFieldValue('sections') || []
      const updated = [...currentSections]
      if (updated[sectionIndex]) {
        updated[sectionIndex] = { ...updated[sectionIndex], image: url }
        form.setFieldValue('sections', updated)
      }
      notification.success({ message: 'Đã tải ảnh minh họa mục này!' })
    } catch {
      notification.error({ message: 'Tải ảnh minh họa thất bại!' })
    } finally {
      setSectionUploadings((prev) => ({ ...prev, [sectionIndex]: false }))
    }
    return false
  }

  // Auto Generate Slug from Title
  const handleGenerateSlug = () => {
    const title = form.getFieldValue('title') || ''
    if (!title.trim()) {
      notification.warning({ message: 'Vui lòng nhập tiêu đề bài viết trước!' })
      return
    }
    const generated = slugify(title)
    form.setFieldValue('slug', generated)
    notification.info({ message: `Đã tạo slug: ${generated}` })
  }

  // Save Post
  const handleFinish = async (values: any) => {
    try {
      setSaving(true)
      const formattedPost: INewsPost = {
        id: post?.id || `post-${Date.now()}`,
        title: values.title?.trim() || 'Bài viết chưa đặt tên',
        slug: values.slug?.trim() || slugify(values.title || ''),
        category: values.category || 'Tin tức',
        status: values.status ? 'PUBLISHED' : 'DRAFT',
        featured: values.featured ? 'YES' : 'NO',
        excerpt: values.excerpt?.trim() || '',
        image: values.image?.trim() || coverPreview || '',
        author: values.author?.trim() || 'Areca Resort',
        authorRole: values.authorRole?.trim() || 'Ban biên tập',
        date: values.date || new Date().toISOString().slice(0, 10),
        readTime: values.readTime || '5 phút',
        views: Number(values.views || 0),
        likes: post?.likes ? Number(post.likes) : 0,
        tags: Array.isArray(values.tags) ? values.tags : [],
        content: {
          lead: values.lead?.trim() || '',
          sections: (values.sections || []).map((sec: any, idx: number) => ({
            id: sec.id || `sec-${Date.now()}-${idx}`,
            heading: sec.heading?.trim() || '',
            text: sec.text?.trim() || '',
            image: sec.image?.trim() || '',
            imageCaption: sec.imageCaption?.trim() || ''
          })),
          proTips: post?.content?.proTips || []
        }
      }

      await onSave(formattedPost)
      onClose()
    } catch (err: any) {
      notification.error({
        message: 'Lưu bài viết thất bại',
        description: err?.message || 'Có lỗi xảy ra khi lưu bài viết.'
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Drawer
      title={
        <Space size={12} align="center">
          <Text strong style={{ fontSize: 18 }}>
            {isEditing ? 'Chỉnh sửa bài viết' : 'Soạn thảo bài viết mới'}
          </Text>
          {isEditing && (
            <Tag color={post?.status === 'PUBLISHED' ? 'green' : 'orange'}>
              {post?.status === 'PUBLISHED' ? 'Đang hiển thị' : 'Bản nháp'}
            </Tag>
          )}
          {post?.featured === 'YES' && <Tag color="gold">★ Nổi bật</Tag>}
        </Space>
      }
      placement="right"
      width={920}
      open={open}
      onClose={onClose}
      destroyOnClose
      extra={
        <Space>
          <Button onClick={onClose}>Đóng</Button>
          <Button
            type="primary"
            icon={<SaveOutlined/>}
            loading={saving}
            onClick={() => form.submit()}
            style={{ backgroundColor: '#1d5438', borderColor: '#1d5438' }}
          >
            Lưu bài viết
          </Button>
        </Space>
      }
      styles={{
        body: { padding: '16px 24px', backgroundColor: '#fcfcfc' }
      }}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        requiredMark="optional"
      >
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'content',
              label: (
                <span>
                  <FileTextOutlined style={{ marginRight: 6 }}/>
                  Nội dung bài viết
                </span>
              ),
              children: (
                <div style={{ marginTop: 8 }}>
                  {/* Title & Slug Row */}
                  <Card size="small" style={{ marginBottom: 16, borderRadius: 8, borderColor: '#e8ecef' }}>
                    <Form.Item
                      label={<Text strong>Tiêu đề bài viết</Text>}
                      name="title"
                      rules={[{ required: true, message: 'Vui lòng nhập tiêu đề bài viết!' }]}
                    >
                      <Input
                        placeholder="Ví dụ: Khám phá vẻ đẹp non nước Tràng An mùa lúa chín"
                        style={{ fontSize: 16, fontWeight: 500, height: 42 }}
                      />
                    </Form.Item>

                    <Row gutter={12} align="bottom">
                      <Col flex="1">
                        <Form.Item
                          label={<Text type="secondary">Đường dẫn tĩnh (Slug URL)</Text>}
                          name="slug"
                          extra="Đường dẫn bài viết hiển thị trên thanh địa chỉ, ví dụ: /news/kham-pha-trang-an"
                          style={{ marginBottom: 0 }}
                        >
                          <Input placeholder="kham-pha-trang-an"/>
                        </Form.Item>
                      </Col>
                      <Col>
                        <Button
                          icon={<ThunderboltOutlined/>}
                          onClick={handleGenerateSlug}
                          title="Tạo đường dẫn thân thiện từ tiêu đề"
                        >
                          Tạo Slug tự động
                        </Button>
                      </Col>
                    </Row>
                  </Card>

                  {/* Excerpt & Lead */}
                  <Card size="small" style={{ marginBottom: 16, borderRadius: 8, borderColor: '#e8ecef' }}>
                    <Form.Item
                      label={<Text strong>Tóm tắt ngắn (Excerpt)</Text>}
                      name="excerpt"
                      extra="Hiển thị trên danh sách bài viết ngoài trang chủ và trang tin tức (khoảng 2-3 câu)."
                    >
                      <TextArea
                        rows={3}
                        placeholder="Ninh Bình không chỉ thu hút bởi cảnh sắc non nước hữu tình mà còn bởi nền ẩm thực đậm đà bản sắc..."
                        showCount
                        maxLength={350}
                      />
                    </Form.Item>

                    <Form.Item
                      label={<Text strong>Đoạn mở đầu nổi bật (Lead Paragraph)</Text>}
                      name="lead"
                      extra="Đoạn văn in đậm mở đầu trong trang chi tiết bài viết."
                      style={{ marginBottom: 0 }}
                    >
                      <TextArea
                        rows={3}
                        placeholder="Mỗi độ thu về, những cánh đồng lúa chín vàng ươm ôm trọn lấy dòng sông Ngô Đồng tạo nên bức tranh thiên nhiên tuyệt mỹ..."
                      />
                    </Form.Item>
                  </Card>

                  {/* Sections List */}
                  <Card
                    size="small"
                    title={
                      <Space>
                        <FileTextOutlined style={{ color: '#1d5438' }}/>
                        <Text strong>Các mục nội dung chi tiết (Sections)</Text>
                      </Space>
                    }
                    style={{ marginBottom: 24, borderRadius: 8, borderColor: '#e8ecef' }}
                  >
                    <Form.List name="sections">
                      {(fields, { add, remove }) => (
                        <>
                          {fields.map((field, index) => (
                            <Card
                              key={field.key}
                              size="small"
                              type="inner"
                              title={
                                <Text strong style={{ color: '#1d5438' }}>
                                  Mục {index + 1}
                                </Text>
                              }
                              extra={
                                <Button
                                  type="text"
                                  danger
                                  icon={<DeleteOutlined/>}
                                  onClick={() => remove(field.name)}
                                >
                                  Xóa mục
                                </Button>
                              }
                              style={{
                                marginBottom: 16,
                                backgroundColor: '#fcfdfd',
                                borderColor: '#dce5e0',
                                borderRadius: 6
                              }}
                            >
                              <Form.Item
                                {...field}
                                label="Tiêu đề mục con"
                                name={[field.name, 'heading']}
                              >
                                <Input placeholder="Ví dụ: 1. Đạp xe quanh thung lũng mùa lúa chín"/>
                              </Form.Item>

                              <Form.Item
                                {...field}
                                label="Nội dung chi tiết"
                                name={[field.name, 'text']}
                              >
                                <TextArea
                                  rows={6}
                                  placeholder="Nhập nội dung chi tiết cho mục này..."
                                />
                              </Form.Item>

                              {/* Section Image & Caption */}
                              <Row gutter={16} align="middle">
                                <Col xs={24} sm={10}>
                                  <Form.Item
                                    {...field}
                                    label="Ảnh minh họa"
                                    name={[field.name, 'image']}
                                  >
                                    <Input
                                      placeholder="/images/... hoặc dán link ảnh"
                                      addonAfter={
                                        <Upload
                                          accept="image/*"
                                          showUploadList={false}
                                          beforeUpload={(file) => handleUploadSectionImage(file, field.name)}
                                        >
                                          <Button
                                            type="text"
                                            size="small"
                                            icon={<UploadOutlined/>}
                                            loading={sectionUploadings[field.name]}
                                          >
                                            Tải ảnh
                                          </Button>
                                        </Upload>
                                      }
                                    />
                                  </Form.Item>
                                </Col>
                                <Col xs={24} sm={14}>
                                  <Form.Item
                                    {...field}
                                    label="Chú thích ảnh"
                                    name={[field.name, 'imageCaption']}
                                  >
                                    <Input placeholder="Ví dụ: Hoàng hôn buông trên rặng núi đá vôi Hoa Lư"/>
                                  </Form.Item>
                                </Col>
                              </Row>

                              {/* Section Image Live Preview */}
                              <Form.Item noStyle shouldUpdate>
                                {() => {
                                  const imgUrl = form.getFieldValue(['sections', field.name, 'image'])
                                  if (!imgUrl) return null
                                  return (
                                    <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 12 }}>
                                      <Image
                                        src={imgUrl}
                                        alt="Minh họa"
                                        style={{
                                          width: 120,
                                          height: 70,
                                          objectFit: 'cover',
                                          borderRadius: 4,
                                          border: '1px solid #d9d9d9'
                                        }}
                                      />
                                      <Text type="secondary" style={{ fontSize: 12 }}>
                                        Xem trước ảnh minh họa mục {index + 1}
                                      </Text>
                                    </div>
                                  )
                                }}
                              </Form.Item>
                            </Card>
                          ))}

                          <Button
                            type="dashed"
                            onClick={() =>
                              add({
                                id: `sec-${Date.now()}-${fields.length}`,
                                heading: '',
                                text: '',
                                image: '',
                                imageCaption: ''
                              })}
                            block
                            icon={<PlusOutlined/>}
                            style={{ height: 42, borderColor: '#1d5438', color: '#1d5438' }}
                          >
                            Thêm mục nội dung mới
                          </Button>
                        </>
                      )}
                    </Form.List>
                  </Card>
                </div>
              )
            },
            {
              key: 'settings',
              label: (
                <span>
                  <SettingOutlined style={{ marginRight: 6 }}/>
                  Thiết lập & Xuất bản
                </span>
              ),
              children: (
                <div style={{ marginTop: 8 }}>
                  {/* Status & Featured */}
                  <Card size="small" title={<Text strong>Trạng thái xuất bản</Text>} style={{ marginBottom: 16, borderRadius: 8 }}>
                    <Row gutter={24}>
                      <Col span={12}>
                        <Form.Item
                          label="Trạng thái hiển thị"
                          extra="Bật để xuất bản công khai lên website, tắt để lưu dạng bản nháp."
                        >
                          <Space size={12}>
                            <Form.Item name="status" valuePropName="checked" noStyle>
                              <Switch checkedChildren="Công khai" unCheckedChildren="Bản nháp"/>
                            </Form.Item>
                            <Form.Item noStyle shouldUpdate>
                              {() => (
                                <Tag color={form.getFieldValue('status') ? 'green' : 'orange'}>
                                  {form.getFieldValue('status') ? 'Đang hiển thị' : 'Bản nháp nội bộ'}
                                </Tag>
                              )}
                            </Form.Item>
                          </Space>
                        </Form.Item>
                      </Col>

                      <Col span={12}>
                        <Form.Item
                          label="Ghim bài viết nổi bật"
                          extra="Bài viết sẽ được ưu tiên hiển thị ở banner trang tin tức hoặc trang chủ."
                        >
                          <Space size={12}>
                            <Form.Item name="featured" valuePropName="checked" noStyle>
                              <Switch checkedChildren="Nổi bật" unCheckedChildren="Thường"/>
                            </Form.Item>
                            <Form.Item noStyle shouldUpdate>
                              {() =>
                                form.getFieldValue('featured')
                                  ? (
                                    <Tag color="gold">★ Ghim nổi bật</Tag>
                                    )
                                  : (
                                    <Tag>Bài viết thường</Tag>
                                    )}
                            </Form.Item>
                          </Space>
                        </Form.Item>
                      </Col>
                    </Row>

                    <Row gutter={24}>
                      <Col span={12}>
                        <Form.Item
                          label="Danh mục chuyên đề"
                          name="category"
                          rules={[{ required: true, message: 'Vui lòng chọn danh mục!' }]}
                        >
                          <Select
                            options={CATEGORY_OPTIONS.map((cat) => ({
                              value: cat,
                              label: cat
                            }))}
                          />
                        </Form.Item>
                      </Col>

                      <Col span={12}>
                        <Form.Item
                          label="Thẻ từ khóa (Tags)"
                          name="tags"
                          extra="Nhập từ khóa và bấm Enter để thêm tag mới."
                        >
                          <Select
                            mode="tags"
                            placeholder="Gõ tag và nhấn Enter (ví dụ: Nghỉ dưỡng, Món ngon, Check-in...)"
                            style={{ width: '100%' }}
                            tokenSeparators={[',']}
                          />
                        </Form.Item>
                      </Col>
                    </Row>
                  </Card>

                  {/* Cover Image */}
                  <Card
                    size="small"
                    title={
                      <Space>
                        <PictureOutlined style={{ color: '#1d5438' }}/>
                        <Text strong>Ảnh bìa đại diện (Cover Image)</Text>
                      </Space>
                    }
                    style={{ marginBottom: 16, borderRadius: 8 }}
                  >
                    <Row gutter={20} align="top">
                      <Col xs={24} md={10}>
                        <div
                          style={{
                            width: '100%',
                            height: 180,
                            borderRadius: 8,
                            backgroundColor: '#f5f5f5',
                            border: '1px dashed #d9d9d9',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            overflow: 'hidden',
                            position: 'relative'
                          }}
                        >
                          {coverPreview
                            ? (
                              <Image
                                src={coverPreview}
                                alt="Ảnh bìa"
                                style={{
                                  width: '100%',
                                  height: 180,
                                  objectFit: 'cover'
                                }}
                              />
                              )
                            : (
                              <div style={{ textAlign: 'center', color: '#8c8c8c' }}>
                                <PictureOutlined style={{ fontSize: 32, marginBottom: 8 }}/>
                                <div>Chưa có ảnh bìa</div>
                              </div>
                              )}
                        </div>
                      </Col>

                      <Col xs={24} md={14}>
                        <Form.Item
                          label="Đường dẫn ảnh bìa"
                          name="image"
                          extra="Tải ảnh lên từ máy tính hoặc dán link ảnh trực tiếp."
                        >
                          <Input
                            placeholder="/images/... hoặc URL ảnh"
                            onChange={(e) => setCoverPreview(e.target.value)}
                          />
                        </Form.Item>

                        <Space wrap style={{ marginTop: 8 }}>
                          <Upload
                            accept="image/*"
                            showUploadList={false}
                            beforeUpload={handleUploadCover}
                          >
                            <Button
                              icon={<UploadOutlined/>}
                              loading={coverUploading}
                              type="primary"
                              ghost
                            >
                              Tải ảnh từ máy tính
                            </Button>
                          </Upload>

                          {coverPreview && (
                            <Button
                              danger
                              onClick={() => {
                                form.setFieldValue('image', '')
                                setCoverPreview('')
                              }}
                            >
                              Xóa ảnh
                            </Button>
                          )}
                        </Space>
                      </Col>
                    </Row>
                  </Card>

                  {/* Metadata & Author */}
                  <Card size="small" title={<Text strong>Thông tin tác giả & Thống kê</Text>} style={{ borderRadius: 8 }}>
                    <Row gutter={16}>
                      <Col span={8}>
                        <Form.Item label="Tên tác giả" name="author">
                          <Input placeholder="Areca Resort"/>
                        </Form.Item>
                      </Col>
                      <Col span={8}>
                        <Form.Item label="Chức vụ / Vai trò" name="authorRole">
                          <Input placeholder="Ban biên tập"/>
                        </Form.Item>
                      </Col>
                      <Col span={8}>
                        <Form.Item label="Ngày đăng (YYYY-MM-DD)" name="date">
                          <Input placeholder="2026-09-21"/>
                        </Form.Item>
                      </Col>
                    </Row>

                    <Row gutter={16}>
                      <Col span={12}>
                        <Form.Item label="Thời gian đọc ước tính" name="readTime">
                          <Input placeholder="5 phút đọc"/>
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item label="Lượt xem ban đầu" name="views">
                          <Input type="number" placeholder="0"/>
                        </Form.Item>
                      </Col>
                    </Row>
                  </Card>
                </div>
              )
            }
          ]}
        />
      </Form>
    </Drawer>
  )
}
