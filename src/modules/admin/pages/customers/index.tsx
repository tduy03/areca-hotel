import { FC, useCallback, useEffect, useState } from 'react'
import {
  Button,
  Input,
  Select,
  Space,
  Card,
  Row,
  Col
} from 'antd'
import {
  PlusOutlined,
  SearchOutlined,
  ReloadOutlined,
  DownOutlined,
  UpOutlined
} from '@ant-design/icons'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { CustomerApi } from './api/customer.api'
import { ICustomer, ICustomerBookingSummary } from './types/customer.types'
import CustomerTable from './components/CustomerTable'
import CustomerDetailModal from './components/CustomerDetailModal'
import CustomerFormModal from './components/CustomerFormModal'

const CustomersPage: FC = () => {
  const [items, setItems] = useState<ICustomer[]>([])
  const [loading, setLoading] = useState(false)
  const [pageNumber, setPageNumber] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [totalCount, setTotalCount] = useState(0)

  // Filters
  const [search, setSearch] = useState('')
  const [gender, setGender] = useState<string | undefined>(undefined)
  const [hasBooking, setHasBooking] = useState<boolean | undefined>(undefined)
  const [sortBy, setSortBy] = useState<string>('createdAt')
  const [isDescending, setIsDescending] = useState(true)

  // Modals
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [formModalOpen, setFormModalOpen] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<ICustomer | null>(null)
  const [detailBookings, setDetailBookings] = useState<ICustomerBookingSummary[]>([])
  const [loadingDetailBookings, setLoadingDetailBookings] = useState(false)

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true)
      const res = await CustomerApi.getAll({
        pageNumber,
        pageSize,
        keyword: search.trim() || undefined,
        gender: gender || undefined,
        hasBooking,
        sortBy,
        isDescending
      })

      if (res.data?.status === 200 && res.data.data) {
        setItems(res.data.data.items || [])
        setTotalCount(res.data.data.totalCount || 0)
      } else {
        setItems([])
        setTotalCount(0)
      }
    } catch (err: any) {
      notify({
        type: ENotify.ERROR,
        message: err?.response?.data?.message || 'Lỗi khi tải danh sách khách hàng'
      })
    } finally {
      setLoading(false)
    }
  }, [pageNumber, pageSize, search, gender, hasBooking, sortBy, isDescending])

  useEffect(() => {
    fetchCustomers()
  }, [fetchCustomers])

  const handleSearch = (value: string) => {
    setSearch(value)
    setPageNumber(1)
  }

  const handleTableChange = (pagination: any, filters: any, sorter: any) => {
    if (pagination) {
      setPageNumber(pagination.current)
      setPageSize(pagination.pageSize)
    }
    if (sorter && sorter.field) {
      setSortBy(sorter.field)
      setIsDescending(sorter.order === 'descend')
    }
  }

  const openCreate = () => {
    setSelectedCustomer(null)
    setFormModalOpen(true)
  }

  const openEdit = (customer: ICustomer) => {
    setSelectedCustomer(customer)
    setFormModalOpen(true)
  }

  const openDetail = async (customer: ICustomer) => {
    setSelectedCustomer(customer)
    setDetailModalOpen(true)
    setLoadingDetailBookings(true)
    try {
      const res = await CustomerApi.getBookings(customer.id)
      if (res.data?.status === 200 && res.data.data) {
        setDetailBookings(res.data.data || [])
      }
    } catch (_error) {
      setDetailBookings([])
    } finally {
      setLoadingDetailBookings(false)
    }
  }

  const handleDelete = async (customer: ICustomer) => {
    try {
      const res = await CustomerApi.delete(customer.id)
      if (res.status === 200 || res.status === 204) {
        notify({ type: ENotify.SUCCESS, message: `Đã xóa khách hàng "${customer.fullName}"` })
        fetchCustomers()
      }
    } catch (err: any) {
      notify({ type: ENotify.ERROR, message: err?.response?.data?.message || 'Không thể xóa khách hàng' })
    }
  }

  const handleFormSuccess = () => {
    setFormModalOpen(false)
    setSelectedCustomer(null)
    fetchCustomers()
  }

  return (
    <div style={{ padding: '0 4px' }}>
      {/* Header Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16
        }}
      >
        <div>
          <h2 style={{ margin: 0, color: '#0f291e', fontSize: 20, fontWeight: 700 }}>
            Quản lý khách hàng
          </h2>
        </div>
        <Space>
          <Button icon={<ReloadOutlined/>} onClick={fetchCustomers}>
            Làm mới
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined/>}
            onClick={openCreate}
            style={{ backgroundColor: '#1677ff' }}
          >
            Thêm khách hàng
          </Button>
        </Space>
      </div>

      <Card size="small" style={{ marginBottom: 16 }}>
        {/* Filter Row */}
        <Row gutter={[12, 12]}>
          <Col xs={24} sm={8} md={6}>
            <Input
              placeholder="Tìm tên, email, SĐT, CCCD..."
              prefix={<SearchOutlined style={{ color: '#bfbfbf' }}/>}
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              onPressEnter={() => {
                setPageNumber(1)
                fetchCustomers()
              }}
              allowClear
            />
          </Col>
          <Col xs={24} sm={8} md={4}>
            <Select
              placeholder="Giới tính"
              style={{ width: '100%' }}
              allowClear
              value={gender}
              onChange={(val) => {
                setGender(val)
                setPageNumber(1)
              }}
              options={[
                { label: 'Nam', value: 'MALE' },
                { label: 'Nữ', value: 'FEMALE' },
                { label: 'Khác', value: 'OTHER' }
              ]}
            />
          </Col>
          <Col xs={24} sm={8} md={4}>
            <Select
              placeholder="Có đặt phòng"
              style={{ width: '100%' }}
              allowClear
              value={hasBooking}
              onChange={(val) => {
                setHasBooking(val)
                setPageNumber(1)
              }}
              options={[
                { label: 'Có đặt phòng', value: true },
                { label: 'Chưa đặt phòng', value: false }
              ]}
            />
          </Col>
          <Col xs={24} sm={8} md={4}>
            <Select
              placeholder="Sắp xếp"
              style={{ width: '100%' }}
              value={sortBy}
              onChange={(val) => {
                setSortBy(val)
                setPageNumber(1)
              }}
              options={[
                { label: 'Mới nhất', value: 'createdAt' },
                { label: 'Cũ nhất', value: 'createdAt_asc' },
                { label: 'Tên A-Z', value: 'fullName' },
                { label: 'Số lần đặt', value: 'bookingCount' },
                { label: 'Tổng chi tiêu', value: 'totalSpent' }
              ]}
            />
          </Col>
          <Col xs={24} sm={8} md={4}>
            <Space>
              <Button
                type={isDescending ? 'primary' : 'default'}
                size="small"
                onClick={() => { setIsDescending(true); setPageNumber(1) }}
              >
                <DownOutlined/> Giảm
              </Button>
              <Button
                type={!isDescending ? 'primary' : 'default'}
                size="small"
                onClick={() => { setIsDescending(false); setPageNumber(1) }}
              >
                <UpOutlined/> Tăng
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Customers Table */}
      <Card size="small">
        <CustomerTable
          items={items}
          loading={loading}
          page={pageNumber}
          pageSize={pageSize}
          total={totalCount}
          onTableChange={handleTableChange}
          onViewDetail={openDetail}
          onEdit={openEdit}
          onDelete={handleDelete}
          canUpdate
          canDelete
        />
      </Card>

      {/* Modals */}
      <CustomerDetailModal
        open={detailModalOpen}
        customer={selectedCustomer}
        bookings={detailBookings}
        loadingBookings={loadingDetailBookings}
        onClose={() => {
          setDetailModalOpen(false)
          setSelectedCustomer(null)
          setDetailBookings([])
        }}
      />

      <CustomerFormModal
        open={formModalOpen}
        customer={selectedCustomer}
        onClose={() => {
          setFormModalOpen(false)
          setSelectedCustomer(null)
        }}
        onSuccess={handleFormSuccess}
      />
    </div>
  )
}

export default CustomersPage
