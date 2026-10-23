import { FC, useEffect, useState, useMemo } from 'react'
import {
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Checkbox,
  Row,
  Col,
  Card,
  Space
} from 'antd'
import {
  UserOutlined,
  CalendarOutlined,
  DollarOutlined,
  FileTextOutlined,
  InfoCircleOutlined,
  CheckSquareOutlined
} from '@ant-design/icons'
import dayjs, { Dayjs } from 'dayjs'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'
import { BookingApi } from '../api/booking.api'
import { RoomTypeApi } from '../../room-types/api/room-type.api'
import { RoomApi } from '../../rooms/api/room.api'
import { UserApi } from '../../users/api/user.api'
import { CustomerApi } from '../../customers/api/customer.api'
import { IRoomOption } from '../../rooms/types/room.types'
import { roomStatusLabel } from '../../rooms/constants/room.constants'
import { IRoomTypeSummary } from '../../room-types/types/room-type.types'
import { IUser } from '../../users/types/user.types'
import { EBookingPaymentMethod, BOOKING_PAYMENT_METHOD_LABELS } from '../types/payment.types'

interface CreateBookingModalProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

const CHANNEL_OPTIONS = [
  { label: 'Trực tiếp / Hotline', value: 'DIRECT' },
  { label: 'Agoda', value: 'AGODA' },
  { label: 'Booking.com', value: 'BOOKING_COM' },
  { label: 'Traveloka', value: 'TRAVELOKA' },
  { label: 'Fanpage Facebook', value: 'FACEBOOK' },
  { label: 'Zalo OA', value: 'ZALO' },
  { label: 'Website', value: 'WEBSITE' },
  { label: 'Khác', value: 'OTHER' }
]

const BOOKING_PAYMENT_METHOD_OPTIONS = [
  { label: BOOKING_PAYMENT_METHOD_LABELS[EBookingPaymentMethod.ONLINE], value: EBookingPaymentMethod.ONLINE },
  { label: BOOKING_PAYMENT_METHOD_LABELS[EBookingPaymentMethod.COUNTER], value: EBookingPaymentMethod.COUNTER }
]

const CreateBookingModal: FC<CreateBookingModalProps> = ({ open, onClose, onSuccess }) => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [roomTypes, setRoomTypes] = useState<IRoomTypeSummary[]>([])
  const [rooms, setRooms] = useState<IRoomOption[]>([])

  // State controls
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([
    dayjs().startOf('day'),
    dayjs().startOf('day').add(1, 'day')
  ])
  const [selectedRoomTypeId, setSelectedRoomTypeId] = useState<number | null>(null)
  const [isRoomAssigned, setIsRoomAssigned] = useState<boolean>(false)
  const [selectedRoomIds, setSelectedRoomIds] = useState<number[]>([])

  // Staff/Sale options
  const [staffList, setStaffList] = useState<IUser[]>([])
  const [loadingStaff, setLoadingStaff] = useState(false)

  // Số lượng phòng: mặc định 1 phòng, hoặc đúng bằng số phòng thực tế khi tích chọn xếp phòng
  const roomCount = useMemo(
    () => (isRoomAssigned ? selectedRoomIds.length || 1 : 1),
    [isRoomAssigned, selectedRoomIds]
  )

  // Pricing (giá tự động lấy theo hạng phòng / quỹ phòng)
  const [unitPrice, setUnitPrice] = useState<number>(0)
  const [surcharge, setSurcharge] = useState<number>(0)
  const [discountAmount, setDiscountAmount] = useState<number>(0)
  const [deposit, setDeposit] = useState<number>(0)

  // VAT & Invoicing
  const [isVatIncluded, setIsVatIncluded] = useState<boolean>(false)
  const [requireInvoice, setRequireInvoice] = useState<boolean>(false)

  // Load room types and rooms on open
  useEffect(() => {
    if (!open) return

    RoomTypeApi.getOptions()
      .then((res) => {
        const list = (res.data?.data || []).filter((rt) => rt.status === 'ACTIVE')
        setRoomTypes(list)
        if (list.length > 0 && !selectedRoomTypeId) {
          setSelectedRoomTypeId(list[0].id)
        }
      })
      .catch(() => {})

    RoomApi.getOptions()
      .then((res) => {
        setRooms(res.data?.data || [])
      })
      .catch(() => {})
  }, [open])

  // Load staff/sale options when modal opens
  useEffect(() => {
    if (!open) return

    setLoadingStaff(true)
    UserApi.getAll({ status: 1, pageSize: 100 })
      .then((res) => {
        const data = res.data?.data
        const users = Array.isArray(data) ? data : (data?.items || [])
        // Filter for active staff - those who could be sales (exclude SUPER_ADMIN)
        const staff = users.filter(
          (u: IUser) => u.status === 1 && !u.roles?.some((r) => r.code === 'SUPER_ADMIN')
        )
        setStaffList(staff)
      })
      .catch(() => {})
      .finally(() => setLoadingStaff(false))
  }, [open])

  // Calculate nights
  const nights = useMemo(() => {
    if (!dateRange[0] || !dateRange[1]) return 1
    const diff = dateRange[1].diff(dateRange[0], 'day')
    return diff > 0 ? diff : 1
  }, [dateRange])

  // Tự động lấy giá bán theo hạng phòng khi đổi hạng phòng / ngày lưu trú
  useEffect(() => {
    if (!open || !selectedRoomTypeId || !dateRange[0] || !dateRange[1]) return

    BookingApi.previewPrice({
      roomTypeId: selectedRoomTypeId,
      checkInDate: dateRange[0].format('YYYY-MM-DD'),
      checkOutDate: dateRange[1].format('YYYY-MM-DD'),
      roomCount: roomCount || 1
    })
      .then((res) => {
        if (res.data?.data) {
          setUnitPrice(res.data.data.unitPrice || 0)
        }
      })
      .catch(() => {})
  }, [selectedRoomTypeId, dateRange, roomCount, open])

  // Filter available rooms for selected room type
  const availableRoomsForType = useMemo(() => {
    if (!selectedRoomTypeId) return []
    return rooms.filter((r) => r.roomTypeId === selectedRoomTypeId)
  }, [rooms, selectedRoomTypeId])

  // Financial calculations
  const roomTotalPrice = useMemo(() => {
    return unitPrice * nights * (roomCount || 1)
  }, [unitPrice, nights, roomCount])

  const totalPrice = useMemo(() => {
    return roomTotalPrice + (surcharge || 0)
  }, [roomTotalPrice, surcharge])

  const payableAmount = useMemo(() => {
    return Math.max(0, totalPrice - (discountAmount || 0))
  }, [totalPrice, discountAmount])

  const remainingAmount = useMemo(() => {
    return Math.max(0, payableAmount - (deposit || 0))
  }, [payableAmount, deposit])

  const formatVND = (val: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val)
  }

  const handleSubmit = async (values: any) => {
    if (!dateRange[0] || !dateRange[1]) {
      notify({ type: ENotify.WARNING, message: 'Vui lòng chọn ngày nhận và trả phòng' })
      return
    }
    if (isRoomAssigned && selectedRoomIds.length === 0) {
      notify({ type: ENotify.WARNING, message: 'Vui lòng chọn ít nhất 1 phòng thực tế' })
      return
    }
    if (!values.customerPhone?.trim() && !values.customerEmail?.trim()) {
      notify({ type: ENotify.WARNING, message: 'Vui lòng nhập ít nhất SĐT hoặc Email khách hàng' })
      return
    }

    try {
      setLoading(true)

      // Tự động tìm hoặc tạo khách hàng theo email/SĐT
      const email = values.customerEmail?.trim() || undefined
      const phone = values.customerPhone?.trim() || undefined
      let customerId: number

      const customerRes = await CustomerApi.findOrCreate(email, phone)
      if (customerRes.data?.status === 200 && customerRes.data.data) {
        customerId = customerRes.data.data.id
      } else {
        notify({ type: ENotify.ERROR, message: 'Không thể tìm/tạo khách hàng' })
        return
      }

      const payload = {
        customerId,
        customerName: values.customerName?.trim(),
        customerPhone: phone,
        customerEmail: email,
        customerAddress: values.customerAddress?.trim() || undefined,
        channel: values.channel || 'DIRECT',
        saleStaff: values.saleStaff?.trim() || undefined,
        checkInDate: dateRange[0].format('YYYY-MM-DD'),
        checkOutDate: dateRange[1].format('YYYY-MM-DD'),
        adultCount: values.adultCount || 1,
        childCount: values.childCount || 0,
        babyCount: 0,
        roomTypeId: selectedRoomTypeId || undefined,
        roomCount,
        isRoomAssigned,
        roomIds: isRoomAssigned ? selectedRoomIds : [],
        unitPrice,
        surcharge: surcharge || 0,
        discountAmount: discountAmount || 0,
        deposit: deposit || 0,
        paymentMethod: values.paymentMethod || EBookingPaymentMethod.COUNTER,
        requireInvoice,
        isVatIncluded,
        invoiceInfo: values.invoiceInfo?.trim() || undefined,
        vatInvoiceCode: values.vatInvoiceCode?.trim() || undefined,
        specialRequest: values.specialRequest?.trim() || undefined,
        internalNote: values.internalNote?.trim() || undefined
      }

      const res = await BookingApi.create(payload)
      if (res.data?.status === 201 || res.data?.status === 200) {
        notify({
          type: ENotify.SUCCESS,
          message: isRoomAssigned
            ? 'Tạo đơn đặt phòng thành công (Đơn xác nhận)'
            : 'Tạo đơn đặt phòng thành công (Đơn xử lý - chưa xếp phòng)'
        })
        form.resetFields()
        onSuccess()
        onClose()
      } else {
        notify({ type: ENotify.ERROR, message: res.data?.message || 'Có lỗi xảy ra' })
      }
    } catch (err: any) {
      notify({ type: ENotify.ERROR, message: err?.response?.data?.message || 'Có lỗi xảy ra khi tạo booking' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <CalendarOutlined style={{ color: '#1677ff' }}/>
          <span>Tạo Booking Mới</span>
        </div>
      }
      width={900}
      style={{ top: 20 }}
      confirmLoading={loading}
      okText="Lưu & Tạo Booking"
      cancelText="Hủy bỏ"
      onOk={() => form.submit()}
      onCancel={onClose}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          adultCount: 1,
          childCount: 0,
          channel: 'DIRECT',
          paymentMethod: 'CASH'
        }}
        onFinish={handleSubmit}
      >
        {/* Logic status note alert */}
        {/* <Alert
          style={{ marginBottom: 16 }}
          type={isRoomAssigned ? 'success' : 'info'}
          showIcon
          message={
            isRoomAssigned
              ? (
                <span>
                  <strong>Đã tích Xếp phòng:</strong> Đơn sẽ vào mục <strong>"Đơn xác nhận"</strong> và được gán phòng thực tế ngay.
                </span>
                )
              : (
                <span>
                  <strong>Chưa xếp phòng:</strong> Đơn sẽ vào mục <strong>"Đơn xử lý"</strong>. Danh sách sẽ hiện icon <strong>"Tích xác nhận thành công"</strong> để xếp phòng sau.
                </span>
                )
          }
        /> */}

        {/* 1. THÔNG TIN PHÒNG & THỜI GIAN */}
        <Card
          size="small"
          title={
            <Space>
              <CalendarOutlined style={{ color: '#1677ff' }}/>
              <span>1. Phòng & Thời gian lưu trú</span>
            </Space>
          }
          style={{ marginBottom: 16, backgroundColor: '#fafcff', borderColor: '#d0e2ff' }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Ngày nhận / trả phòng" required>
                <DatePicker.RangePicker
                  style={{ width: '100%' }}
                  value={dateRange}
                  format="DD/MM/YYYY"
                  allowClear={false}
                  onChange={(val) => {
                    if (val && val[0] && val[1]) setDateRange([val[0], val[1]])
                  }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Hạng phòng" required>
                <Select
                  value={selectedRoomTypeId}
                  onChange={(val) => {
                    setSelectedRoomTypeId(val)
                    setSelectedRoomIds([])
                  }}
                  placeholder="Chọn hạng phòng"
                  options={roomTypes.map((rt) => ({
                    label: `${rt.name} (${rt.code})`,
                    value: rt.id
                  }))}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Thành tiền phòng dự kiến">
                <Input
                  disabled
                  value={`${formatVND(roomTotalPrice)} (${nights} đêm x ${roomCount} phòng)`}
                  style={{ fontWeight: 600, color: '#1677ff', backgroundColor: '#fff' }}
                />
              </Form.Item>
            </Col>
          </Row>

          {/* TÍCH CHỌN XẾP PHÒNG */}
          <div style={{ padding: '10px 14px', background: '#eef5ff', borderRadius: 6, marginTop: 4 }}>
            <Checkbox
              checked={isRoomAssigned}
              onChange={(e) => {
                setIsRoomAssigned(e.target.checked)
                if (!e.target.checked) {
                  setSelectedRoomIds([])
                }
              }}
              style={{ fontWeight: 600, color: '#0958d9' }}
            >
              <CheckSquareOutlined/> Tích chọn xếp phòng ngay
            </Checkbox>
            <div style={{ fontSize: 12, color: '#595959', marginTop: 4, marginLeft: 24 }}>
              Khi tích chọn: Đơn sẽ chuyển sang trạng thái <strong>Đơn xác nhận</strong> và gán phòng cụ thể.
              Số lượng phòng sẽ tính theo <strong>số phòng được chọn</strong>.
            </div>

            {isRoomAssigned && (
              <div style={{ marginTop: 12 }}>
                <Form.Item
                  label="Chọn phòng thực tế thuộc hạng phòng đã chọn"
                  required
                  style={{ marginBottom: 0 }}
                >
                  <Select
                    mode="multiple"
                    placeholder="Chọn các phòng thực tế"
                    value={selectedRoomIds}
                    onChange={(ids) => setSelectedRoomIds(ids)}
                    options={availableRoomsForType.map((r) => ({
                      label: `Phòng ${r.roomNumber}${r.roomName ? ` (${r.roomName})` : ''}${r.floor ? ` - Tầng ${r.floor}` : ''} [${roomStatusLabel(r.status)}]`,
                      value: r.id,
                      disabled: r.status !== 'AVAILABLE' && r.status !== 'RESERVED'
                    }))}
                    optionFilterProp="label"
                  />
                </Form.Item>
              </div>
            )}
          </div>
        </Card>

        {/* 2. THÔNG TIN KHÁCH HÀNG */}
        <Card
          size="small"
          title={
            <Space>
              <UserOutlined style={{ color: '#52c41a' }}/>
              <span>2. Thông tin khách hàng</span>
            </Space>
          }
          style={{ marginBottom: 16 }}
        >
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="customerName"
                label="Tên khách hàng"
                rules={[{ required: true, message: 'Vui lòng nhập tên khách' }]}
              >
                <Input placeholder="Nguyễn Văn A" maxLength={150}/>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="customerPhone" label="Số điện thoại" rules={[{ required: true, message: 'Vui lòng nhập SĐT' }]}>
                <Input placeholder="0912345678" maxLength={20}/>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="customerEmail" label="Email">
                <Input placeholder="khach@example.com" maxLength={150}/>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={16}>
              <Form.Item name="customerAddress" label="Địa chỉ">
                <Input placeholder="Hà Nội / TP.HCM..." maxLength={250}/>
              </Form.Item>
            </Col>
            <Col span={4}>
              <Form.Item name="adultCount" label="Người lớn">
                <InputNumber min={1} max={30} style={{ width: '100%' }}/>
              </Form.Item>
            </Col>
            <Col span={4}>
              <Form.Item name="childCount" label="Trẻ em">
                <InputNumber min={0} max={30} style={{ width: '100%' }}/>
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* 3. THÔNG TIN BOOKING */}
        <Card
          size="small"
          title={
            <Space>
              <InfoCircleOutlined style={{ color: '#fa8c16' }}/>
              <span>3. Thông tin Booking</span>
            </Space>
          }
          style={{ marginBottom: 16 }}
        >
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="channel" label="Kênh đặt phòng">
                <Select options={CHANNEL_OPTIONS} placeholder="Chọn kênh đặt"/>
              </Form.Item>
            </Col>
            <Col span={16}>
              <Form.Item name="saleStaff" label="Sale phụ trách">
                <Select
                  placeholder="Chọn nhân viên phụ trách"
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  notFoundContent={loadingStaff ? 'Đang tải...' : 'Không tìm thấy nhân viên'}
                  options={staffList.map((s) => ({
                    label: `${s.fullName}${s.phone ? ` (${s.phone})` : ''}${s.departmentName ? ` - ${s.departmentName}` : ''}`,
                    value: s.fullName
                  }))}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="specialRequest" label="Yêu cầu riêng của khách">
                <Input.TextArea rows={2} placeholder="Tầng cao, checkin sớm, view hồ..." maxLength={500}/>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="internalNote" label="Ghi chú xử lý nội bộ">
                <Input.TextArea rows={2} placeholder="Ghi chú nội bộ giữa các bộ phận..." maxLength={500}/>
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* 4. TIỀN & THANH TOÁN */}
        <Card
          size="small"
          title={
            <Space>
              <DollarOutlined style={{ color: '#eb2f96' }}/>
              <span>4. Tiền & Thanh toán</span>
            </Space>
          }
          style={{ marginBottom: 16 }}
        >
          <Row gutter={16}>
            <Col span={6}>
              <Form.Item label="Tiền phòng">
                <Input disabled value={formatVND(roomTotalPrice)} style={{ fontWeight: 600 }}/>
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label="Tiền phụ thu">
                <InputNumber
                  min={0}
                  step={10000}
                  value={surcharge}
                  onChange={(val) => setSurcharge(val || 0)}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => Number(value?.replace(/\$\s?|(,*)/g, '') || 0)}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label="Tổng tiền">
                <Input disabled value={formatVND(totalPrice)} style={{ fontWeight: 600, color: '#389e0d' }}/>
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label="Giảm trừ">
                <InputNumber
                  min={0}
                  step={10000}
                  value={discountAmount}
                  onChange={(val) => setDiscountAmount(val || 0)}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => Number(value?.replace(/\$\s?|(,*)/g, '') || 0)}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={6}>
              <Form.Item label="Số tiền cần thanh toán">
                <Input disabled value={formatVND(payableAmount)} style={{ fontWeight: 700, color: '#cf1322' }}/>
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label="Tiền khách đã cọc">
                <InputNumber
                  min={0}
                  step={50000}
                  value={deposit}
                  onChange={(val) => setDeposit(val || 0)}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => Number(value?.replace(/\$\s?|(,*)/g, '') || 0)}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label="Còn lại cần thanh toán">
                <Input disabled value={formatVND(remainingAmount)} style={{ fontWeight: 700, color: '#d46b08' }}/>
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="paymentMethod" label="Hình thức thanh toán">
                <Select
                  options={BOOKING_PAYMENT_METHOD_OPTIONS}
                  placeholder="Chọn hình thức"
                  defaultValue={EBookingPaymentMethod.COUNTER}
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* 5. VAT / HÓA ĐƠN */}
        <Card
          size="small"
          title={
            <Space>
              <FileTextOutlined style={{ color: '#722ed1' }}/>
              <span>5. VAT / Hóa đơn</span>
            </Space>
          }
        >
          <Row gutter={16} align="middle" style={{ marginBottom: 12 }}>
            <Col span={12}>
              <Checkbox
                checked={isVatIncluded}
                onChange={(e) => setIsVatIncluded(e.target.checked)}
              >
                Giá đã bao gồm VAT (10%)
              </Checkbox>
            </Col>
            <Col span={12}>
              <Checkbox
                checked={requireInvoice}
                onChange={(e) => setRequireInvoice(e.target.checked)}
              >
                Khách có lấy hóa đơn GTGT
              </Checkbox>
            </Col>
          </Row>

          {requireInvoice && (
            <Row gutter={16}>
              <Col span={16}>
                <Form.Item name="invoiceInfo" label="Thông tin xuất hóa đơn (Tên Cty, MST, Địa chỉ, Email)">
                  <Input.TextArea rows={2} placeholder="Công ty TNHH ABC - MST: 0101234567 - Địa chỉ: ... - Email: ke-toan@abc.vn"/>
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="vatInvoiceCode" label="Mã hóa đơn VAT đã xuất">
                  <Input placeholder="HD-2026-001" maxLength={50}/>
                </Form.Item>
              </Col>
            </Row>
          )}
        </Card>
      </Form>
    </Modal>
  )
}

export default CreateBookingModal
