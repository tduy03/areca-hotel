import { useState, useEffect, useMemo } from 'react'
import {
  Card,
  Table,
  Button,
  Input,
  Select,
  Tag,
  Space,
  Popconfirm,
  notification,
  Row,
  Col,
  Statistic,
  Tabs,
  Form,
  Image,
  Tooltip,
  Typography
} from 'antd'
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  EyeOutlined,
  StarFilled,
  StarOutlined,
  FileTextOutlined,
  SettingOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  GlobalOutlined
} from '@ant-design/icons'
import axios from 'axios'
import NewsPostDrawer, { INewsPost, CATEGORY_OPTIONS } from './NewsPostDrawer'

const { Text, Paragraph } = Typography
const { TextArea } = Input

interface INewsPageConfig {
  eyebrow?: string
  pageTitle?: string
  pageDescription?: string
}

export default function NewsManagement() {
  const [loading, setLoading] = useState(false)
  const [savingPage, setSavingPage] = useState(false)
  const [posts, setPosts] = useState<INewsPost[]>([])
  const [pageConfig, setPageConfig] = useState<INewsPageConfig>({})

  // Filtering and Searching
  const [searchKeyword, setSearchKeyword] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>()
  const [statusFilter, setStatusFilter] = useState<string | undefined>()
  const [featuredFilter, setFeaturedFilter] = useState<string | undefined>()

  // Drawer states
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingPost, setEditingPost] = useState<INewsPost | null>(null)

  // Banner form
  const [bannerForm] = Form.useForm()

  // Fetch News Data from API
  const fetchNewsData = async () => {
    try {
      setLoading(true)
      const res = await axios.get('/api/admin/site-contents/news')
      const rawData = res.data?.data?.data || res.data?.data || '{}'
      const parsed = typeof rawData === 'string' ? JSON.parse(rawData) : rawData

      const rawPosts = Array.isArray(parsed.posts) ? parsed.posts : []
      const sanitizedPosts: INewsPost[] = rawPosts.map((p: any, index: number) => ({
        ...p,
        id: p.id || `post-${Date.now()}-${index}`,
        title: p.title || 'Bài viết chưa đặt tên',
        slug: p.slug || '',
        category: p.category || 'Tin tức',
        status: p.status === 'DRAFT' ? 'DRAFT' : 'PUBLISHED',
        featured: p.featured === 'YES' || p.featured === true ? 'YES' : 'NO',
        views: Number(p.views || 0),
        likes: Number(p.likes || 0),
        tags: Array.isArray(p.tags) ? p.tags : [],
        date: p.date || new Date().toISOString().slice(0, 10),
        readTime: p.readTime || '5 phút'
      }))

      setPosts(sanitizedPosts)
      setPageConfig({
        eyebrow: parsed.eyebrow || 'Tin tức & sự kiện',
        pageTitle: parsed.pageTitle || 'Bản tin Areca Resort',
        pageDescription: parsed.pageDescription || ''
      })
      bannerForm.setFieldsValue({
        eyebrow: parsed.eyebrow || 'Tin tức & sự kiện',
        pageTitle: parsed.pageTitle || 'Bản tin Areca Resort',
        pageDescription: parsed.pageDescription || ''
      })
    } catch {
      notification.error({
        message: 'Không thể tải danh sách tin tức',
        description: 'Vui lòng kiểm tra lại kết nối đến máy chủ.'
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNewsData()
  }, [])

  // Persist full state to backend
  const persistToServer = async (
    updatedPosts: INewsPost[],
    updatedConfig: INewsPageConfig = pageConfig
  ) => {
    const payload = {
      eyebrow: updatedConfig.eyebrow || '',
      pageTitle: updatedConfig.pageTitle || '',
      pageDescription: updatedConfig.pageDescription || '',
      posts: updatedPosts
    }

    await axios.put('/api/admin/site-contents/news', {
      key: 'news',
      data: JSON.stringify(payload)
    })
  }

  // Handle Save from Drawer (Create or Update)
  const handleSavePost = async (savedPost: INewsPost) => {
    const existingIndex = posts.findIndex((p) => p.id === savedPost.id)
    let updated: INewsPost[]
    if (existingIndex >= 0) {
      updated = [...posts]
      updated[existingIndex] = savedPost
    } else {
      updated = [savedPost, ...posts]
    }

    await persistToServer(updated)
    setPosts(updated)
    notification.success({
      message: existingIndex >= 0 ? 'Đã cập nhật bài viết!' : 'Đã tạo bài viết mới!'
    })
  }

  // Handle Delete Post
  const handleDeletePost = async (id: string) => {
    try {
      const updated = posts.filter((p) => p.id !== id)
      await persistToServer(updated)
      setPosts(updated)
      notification.success({ message: 'Đã xóa bài viết thành công!' })
    } catch {
      notification.error({ message: 'Xóa bài viết thất bại. Vui lòng thử lại!' })
    }
  }

  // Quick Toggle Status (PUBLISHED <-> DRAFT)
  const handleToggleStatus = async (post: INewsPost) => {
    try {
      const nextStatus: 'PUBLISHED' | 'DRAFT' =
        post.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED'
      const updated: INewsPost[] = posts.map((p) =>
        p.id === post.id ? { ...p, status: nextStatus } : p
      )
      await persistToServer(updated)
      setPosts(updated)
      notification.success({
        message: nextStatus === 'PUBLISHED' ? 'Đã chuyển sang công khai!' : 'Đã chuyển về bản nháp!'
      })
    } catch {
      notification.error({ message: 'Không thể đổi trạng thái bài viết' })
    }
  }

  // Quick Toggle Featured
  const handleToggleFeatured = async (post: INewsPost) => {
    try {
      const isCurrentlyFeatured = post.featured === 'YES' || post.featured === true
      const nextFeatured: 'YES' | 'NO' = isCurrentlyFeatured ? 'NO' : 'YES'
      const updated: INewsPost[] = posts.map((p) =>
        p.id === post.id ? { ...p, featured: nextFeatured } : p
      )
      await persistToServer(updated)
      setPosts(updated)
      notification.success({
        message: nextFeatured === 'YES' ? 'Đã ghim bài viết nổi bật!' : 'Đã bỏ ghim nổi bật!'
      })
    } catch {
      notification.error({ message: 'Không thể thay đổi bài viết nổi bật' })
    }
  }

  // Save Page Banner Settings
  const handleSavePageConfig = async (values: INewsPageConfig) => {
    try {
      setSavingPage(true)
      await persistToServer(posts, values)
      setPageConfig(values)
      notification.success({ message: 'Đã lưu cấu hình trang tin tức thành công!' })
    } catch {
      notification.error({ message: 'Lưu cấu hình trang tin thất bại!' })
    } finally {
      setSavingPage(false)
    }
  }

  // Filtered Posts
  const filteredPosts = useMemo(() => {
    const q = searchKeyword.trim().toLowerCase()
    return posts.filter((item) => {
      const matchSearch =
        !q ||
        item.title?.toLowerCase().includes(q) ||
        item.excerpt?.toLowerCase().includes(q) ||
        item.author?.toLowerCase().includes(q) ||
        item.slug?.toLowerCase().includes(q) ||
        (Array.isArray(item.tags) && item.tags.some((t) => t.toLowerCase().includes(q)))

      const matchCategory = !categoryFilter || item.category === categoryFilter
      const matchStatus = !statusFilter || item.status === statusFilter
      const matchFeatured = !featuredFilter || item.featured === featuredFilter

      return matchSearch && matchCategory && matchStatus && matchFeatured
    })
  }, [posts, searchKeyword, categoryFilter, statusFilter, featuredFilter])

  // Statistics Summary
  const stats = useMemo(() => {
    const total = posts.length
    const published = posts.filter((p) => p.status === 'PUBLISHED').length
    const draft = posts.filter((p) => p.status === 'DRAFT').length
    const featured = posts.filter((p) => p.featured === 'YES').length
    const totalViews = posts.reduce((sum, p) => sum + Number(p.views || 0), 0)
    return { total, published, draft, featured, totalViews }
  }, [posts])

  // Category Tag Color Mapper
  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Tin tức':
        return 'blue'
      case 'Ưu đãi':
        return 'volcano'
      case 'Sự kiện':
        return 'purple'
      case 'Xu hướng':
        return 'cyan'
      case 'Ẩm thực':
        return 'gold'
      case 'Trải nghiệm':
        return 'green'
      case 'Cẩm nang':
        return 'geekblue'
      default:
        return 'default'
    }
  }

  // Table Columns
  const columns = [
    {
      title: 'Ảnh bìa',
      dataIndex: 'image',
      key: 'image',
      width: 100,
      render: (img: string) => (
        <Image
          src={img || '/images/hotel_about.jpg'}
          alt="Bìa"
          style={{
            width: 80,
            height: 52,
            objectFit: 'cover',
            borderRadius: 6,
            boxShadow: '0 2px 6px rgba(0,0,0,0.08)'
          }}
          fallback="/images/hotel_about.jpg"
        />
      )
    },
    {
      title: 'Tiêu đề & Tóm tắt',
      dataIndex: 'title',
      key: 'title',
      render: (_: any, record: INewsPost) => (
        <div style={{ maxWidth: 420 }}>
          <div
            onClick={() => {
              setEditingPost(record)
              setDrawerOpen(true)
            }}
            style={{
              fontWeight: 600,
              fontSize: 14,
              color: '#1d5438',
              cursor: 'pointer',
              marginBottom: 4
            }}
          >
            {record.title}
          </div>

          {record.excerpt && (
            <Paragraph
              ellipsis={{ rows: 2 }}
              style={{ fontSize: 12, color: '#5b6773', marginBottom: 6 }}
            >
              {record.excerpt}
            </Paragraph>
          )}

          <Space size={6} wrap>
            {record.slug && (
              <Tag style={{ fontSize: 11, background: '#f5f5f5', color: '#666', borderRadius: 4 }}>
                /{record.slug}
              </Tag>
            )}
            {(record.tags || []).map((tag, i) => (
              <Tag key={i} color="default" style={{ fontSize: 11 }}>
                #{tag}
              </Tag>
            ))}
          </Space>
        </div>
      )
    },
    {
      title: 'Danh mục',
      dataIndex: 'category',
      key: 'category',
      width: 130,
      render: (cat: string) => (
        <Tag color={getCategoryColor(cat)} style={{ fontWeight: 500 }}>
          {cat || 'Tin tức'}
        </Tag>
      )
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 140,
      render: (status: string, record: INewsPost) => {
        const isPublished = status === 'PUBLISHED'
        return (
          <Tooltip title="Bấm để chuyển đổi giữa Công khai và Bản nháp">
            <Tag
              color={isPublished ? 'green' : 'orange'}
              onClick={() => handleToggleStatus(record)}
              style={{
                cursor: 'pointer',
                userSelect: 'none',
                padding: '3px 8px',
                fontWeight: 500
              }}
            >
              {isPublished
                ? (
                  <span>
                    <CheckCircleOutlined style={{ marginRight: 4 }}/>
                    Đang hiển thị
                  </span>
                  )
                : (
                  <span>
                    <ClockCircleOutlined style={{ marginRight: 4 }}/>
                    Bản nháp
                  </span>
                  )}
            </Tag>
          </Tooltip>
        )
      }
    },
    {
      title: 'Nổi bật',
      dataIndex: 'featured',
      key: 'featured',
      width: 90,
      align: 'center' as const,
      render: (featured: string, record: INewsPost) => {
        const isFeatured = featured === 'YES'
        return (
          <Tooltip title={isFeatured ? 'Bỏ ghim nổi bật' : 'Ghim bài viết nổi bật'}>
            <Button
              type="text"
              shape="circle"
              onClick={() => handleToggleFeatured(record)}
              icon={
                isFeatured
                  ? (
                    <StarFilled style={{ color: '#faad14', fontSize: 18 }}/>
                    )
                  : (
                    <StarOutlined style={{ color: '#bfbfbf', fontSize: 18 }}/>
                    )
              }
            />
          </Tooltip>
        )
      }
    },
    {
      title: 'Tác giả & Ngày',
      key: 'meta',
      width: 140,
      render: (_: any, record: INewsPost) => (
        <div style={{ fontSize: 12 }}>
          <Text strong style={{ color: '#262626' }}>
            {record.author || 'Areca Resort'}
          </Text>
          <div style={{ color: '#8c8c8c' }}>{record.date || '—'}</div>
          <div style={{ color: '#8c8c8c', fontSize: 11 }}>
            <EyeOutlined style={{ marginRight: 4 }}/>
            {Number(record.views || 0).toLocaleString()} lượt xem
          </div>
        </div>
      )
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 130,
      align: 'center' as const,
      render: (_: any, record: INewsPost) => (
        <Space size={4}>
          <Tooltip title="Chỉnh sửa bài viết">
            <Button
              type="primary"
              ghost
              size="small"
              icon={<EditOutlined/>}
              onClick={() => {
                setEditingPost(record)
                setDrawerOpen(true)
              }}
            />
          </Tooltip>

          <Tooltip title="Xem trên website">
            <Button
              size="small"
              icon={<GlobalOutlined/>}
              target="_blank"
              href="/news"
            />
          </Tooltip>

          <Popconfirm
            title="Xác nhận xóa bài viết"
            description={`Bạn có chắc muốn xóa bài "${record.title}"?`}
            onConfirm={() => handleDeletePost(record.id)}
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
          >
            <Tooltip title="Xóa bài viết">
              <Button size="small" danger icon={<DeleteOutlined/>}/>
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div className="news-management-container">
      {/* 1. Quick Statistics Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={12} sm={8} md={4} lg={4}>
          <Card size="small" style={{ borderRadius: 8, background: '#f6ffed', borderColor: '#b7eb8f' }}>
            <Statistic
              title={<span style={{ fontSize: 12, color: '#389e0d' }}>Tổng bài viết</span>}
              value={stats.total}
              valueStyle={{ color: '#1d5438', fontWeight: 600 }}
              prefix={<FileTextOutlined/>}
            />
          </Card>
        </Col>

        <Col xs={12} sm={8} md={5} lg={5}>
          <Card size="small" style={{ borderRadius: 8, background: '#e6f7ff', borderColor: '#91d5ff' }}>
            <Statistic
              title={<span style={{ fontSize: 12, color: '#096dd9' }}>Đang hiển thị</span>}
              value={stats.published}
              valueStyle={{ color: '#096dd9', fontWeight: 600 }}
              prefix={<CheckCircleOutlined/>}
            />
          </Card>
        </Col>

        <Col xs={12} sm={8} md={5} lg={5}>
          <Card size="small" style={{ borderRadius: 8, background: '#fffbe6', borderColor: '#ffe58f' }}>
            <Statistic
              title={<span style={{ fontSize: 12, color: '#d48806' }}>Bản nháp</span>}
              value={stats.draft}
              valueStyle={{ color: '#d48806', fontWeight: 600 }}
              prefix={<ClockCircleOutlined/>}
            />
          </Card>
        </Col>

        <Col xs={12} sm={8} md={5} lg={5}>
          <Card size="small" style={{ borderRadius: 8, background: '#fff0f6', borderColor: '#ffadd2' }}>
            <Statistic
              title={<span style={{ fontSize: 12, color: '#c41d7f' }}>Bài viết nổi bật</span>}
              value={stats.featured}
              valueStyle={{ color: '#eb2f96', fontWeight: 600 }}
              prefix={<StarFilled style={{ color: '#faad14' }}/>}
            />
          </Card>
        </Col>

        <Col xs={12} sm={8} md={5} lg={5}>
          <Card size="small" style={{ borderRadius: 8, background: '#f9f0ff', borderColor: '#d3adf7' }}>
            <Statistic
              title={<span style={{ fontSize: 12, color: '#531dab' }}>Tổng lượt xem</span>}
              value={stats.totalViews}
              valueStyle={{ color: '#531dab', fontWeight: 600 }}
              prefix={<EyeOutlined/>}
            />
          </Card>
        </Col>
      </Row>

      {/* 2. Main Tabs */}
      <Tabs
        defaultActiveKey="list"
        items={[
          {
            key: 'list',
            label: (
              <span style={{ fontSize: 15 }}>
                <FileTextOutlined style={{ marginRight: 6 }}/>
                Danh sách bài viết ({filteredPosts.length})
              </span>
            ),
            children: (
              <div>
                {/* Toolbar Filters & Action */}
                <Row gutter={[12, 12]} justify="space-between" align="middle" style={{ marginBottom: 16 }}>
                  <Col xs={24} lg={16}>
                    <Space wrap size={10} style={{ width: '100%' }}>
                      <Input
                        placeholder="Tìm theo tiêu đề, tác giả, thẻ tag..."
                        prefix={<SearchOutlined style={{ color: '#bfbfbf' }}/>}
                        value={searchKeyword}
                        onChange={(e) => setSearchKeyword(e.target.value)}
                        allowClear
                        style={{ width: 260 }}
                      />

                      <Select
                        allowClear
                        placeholder="Lọc danh mục"
                        value={categoryFilter}
                        onChange={setCategoryFilter}
                        style={{ width: 150 }}
                        options={CATEGORY_OPTIONS.map((c) => ({ value: c, label: c }))}
                      />

                      <Select
                        allowClear
                        placeholder="Trạng thái"
                        value={statusFilter}
                        onChange={setStatusFilter}
                        style={{ width: 140 }}
                        options={[
                          { value: 'PUBLISHED', label: 'Đang hiển thị' },
                          { value: 'DRAFT', label: 'Bản nháp' }
                        ]}
                      />

                      <Select
                        allowClear
                        placeholder="Nổi bật"
                        value={featuredFilter}
                        onChange={setFeaturedFilter}
                        style={{ width: 130 }}
                        options={[
                          { value: 'YES', label: '★ Nổi bật' },
                          { value: 'NO', label: 'Thường' }
                        ]}
                      />

                      <Tooltip title="Làm mới dữ liệu">
                        <Button icon={<ReloadOutlined/>} onClick={fetchNewsData}/>
                      </Tooltip>
                    </Space>
                  </Col>

                  <Col xs={24} lg={8} style={{ textAlign: 'right' }}>
                    <Button
                      type="primary"
                      icon={<PlusOutlined/>}
                      onClick={() => {
                        setEditingPost(null)
                        setDrawerOpen(true)
                      }}
                      style={{
                        backgroundColor: '#1d5438',
                        borderColor: '#1d5438',
                        fontWeight: 500,
                        height: 38
                      }}
                    >
                      Soạn bài viết mới
                    </Button>
                  </Col>
                </Row>

                {/* Main Table */}
                <Table
                  rowKey="id"
                  loading={loading}
                  columns={columns}
                  dataSource={filteredPosts}
                  pagination={{
                    pageSize: 8,
                    showSizeChanger: true,
                    pageSizeOptions: ['8', '16', '32'],
                    showTotal: (total) => `Tổng cộng ${total} bài viết`
                  }}
                  locale={{
                    emptyText: 'Không tìm thấy bài viết nào phù hợp'
                  }}
                  bordered
                  style={{ backgroundColor: '#fff', borderRadius: 8, overflow: 'hidden' }}
                />
              </div>
            )
          },
          {
            key: 'settings',
            label: (
              <span style={{ fontSize: 15 }}>
                <SettingOutlined style={{ marginRight: 6 }}/>
                Cấu hình trang tin tức
              </span>
            ),
            children: (
              <Card
                size="small"
                title={<Text strong>Thông tin hiển thị banner trang Tin tức ngoài Website</Text>}
                style={{ maxWidth: 720, marginTop: 8, borderRadius: 8 }}
              >
                <Form
                  form={bannerForm}
                  layout="vertical"
                  onFinish={handleSavePageConfig}
                >
                  <Form.Item
                    label="Nhãn phần đầu (Eyebrow)"
                    name="eyebrow"
                    extra="Ví dụ: Tin tức & sự kiện, Cẩm nang khám phá"
                  >
                    <Input placeholder="Tin tức & sự kiện"/>
                  </Form.Item>

                  <Form.Item
                    label="Tiêu đề trang tin (Page Title)"
                    name="pageTitle"
                    extra="Tiêu đề chính hiển thị tại đầu trang tin tức"
                  >
                    <Input placeholder="Bản tin Areca Resort"/>
                  </Form.Item>

                  <Form.Item
                    label="Mô tả trang tin (Page Description)"
                    name="pageDescription"
                    extra="Đoạn mô tả ngắn gọn giới thiệu về chuyên mục tin tức"
                  >
                    <TextArea rows={4} placeholder="Cập nhật những tin tức mới nhất, cẩm nang du lịch hữu ích..."/>
                  </Form.Item>

                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={savingPage}
                    style={{ backgroundColor: '#1d5438', borderColor: '#1d5438' }}
                  >
                    Lưu cấu hình trang tin
                  </Button>
                </Form>
              </Card>
            )
          }
        ]}
      />

      {/* 3. Post Editor Drawer */}
      <NewsPostDrawer
        open={drawerOpen}
        post={editingPost}
        onClose={() => {
          setDrawerOpen(false)
          setEditingPost(null)
        }}
        onSave={handleSavePost}
      />
    </div>
  )
}
