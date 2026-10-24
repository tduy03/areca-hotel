import { useEffect, useMemo, useState } from 'react'
import { Button, DatePicker, Form, Input, InputNumber, Modal, Popconfirm, Select, Space, Table, Tabs, Tag, message } from 'antd'
import { DeleteOutlined, EditOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { OperationsApi, type HourlyRate, type InventoryProduct, type ReceiptConfig, type RoomTypeOption, type StockVoucher } from './api/operations.api'

const { TextArea } = Input
const money = (v?: number) => new Intl.NumberFormat('vi-VN').format(v || 0)
const statusTag = (v: string) => <Tag color={['ACTIVE', 'APPROVED', 'IN_STOCK'].includes(v) ? 'green' : v === 'DRAFT' ? 'gold' : 'default'}>{v}</Tag>
type Kind = 'bank' | 'hourly' | 'receipt' | 'breakfast' | 'products' | 'assets' | 'vouchers'

export default function Operations() {
  const [data, setData] = useState<Partial<Record<Kind, any[]>>>({ bank: [], hourly: [], breakfast: [], products: [], assets: [], vouchers: [] })
  const [roomTypes, setRoomTypes] = useState<RoomTypeOption[]>([])
  const [receipt, setReceipt] = useState<ReceiptConfig | null>(null)
  const [loading, setLoading] = useState(false)
  const [kind, setKind] = useState<Kind>('bank')
  const [editing, setEditing] = useState<any>(null)
  const [open, setOpen] = useState(false)
  const [voucherOpen, setVoucherOpen] = useState(false)
  const [form] = Form.useForm()
  const [voucherForm] = Form.useForm()

  const load = async () => {
    setLoading(true)
    try {
      const [bank, hourly, breakfast, products, assets, vouchers, types, config] = await Promise.all([
        OperationsApi.bankAccounts.list(), OperationsApi.hourlyRates.list(), OperationsApi.breakfasts.list(),
        OperationsApi.inventory.products(), OperationsApi.inventory.assets(), OperationsApi.inventory.vouchers(),
        OperationsApi.roomTypes(), OperationsApi.receipt.get()
      ])
      setData({ bank, hourly, breakfast, products, assets, vouchers }); setRoomTypes(types); setReceipt(config)
    } catch (e: any) { message.error(e?.response?.data?.message || 'Không tải được dữ liệu') } finally { setLoading(false) }
  }
  useEffect(() => { load().catch(() => undefined) }, [])

  const openForm = (target: Kind, item?: any) => {
    setKind(target); setEditing(item || null); setOpen(true); form.resetFields()
    form.setFieldsValue(item || { status: 'ACTIVE', isDefault: false, sortOrder: 0, startHour: 1, endHour: 2, condition: 'GOOD' })
  }
  const save = async () => {
    try {
      const p = await form.validateFields()
      if (kind === 'bank') editing ? await OperationsApi.bankAccounts.update(editing.id, p) : await OperationsApi.bankAccounts.create(p)
      if (kind === 'hourly') editing ? await OperationsApi.hourlyRates.update(editing.id, p) : await OperationsApi.hourlyRates.create(p)
      if (kind === 'breakfast') editing ? await OperationsApi.breakfasts.update(editing.id, p) : await OperationsApi.breakfasts.create(p)
      if (kind === 'products') editing ? await OperationsApi.inventory.updateProduct(editing.id, p) : await OperationsApi.inventory.createProduct(p)
      if (kind === 'assets') editing ? await OperationsApi.inventory.updateAsset(editing.id, p) : await OperationsApi.inventory.createAsset(p)
      await load(); setOpen(false); message.success('Đã lưu thành công')
    } catch (e: any) { if (!e?.errorFields) message.error(e?.response?.data?.message || 'Lưu thất bại') }
  }
  const openVoucher = () => {
    setVoucherOpen(true); voucherForm.resetFields()
    voucherForm.setFieldsValue({ type: 'IN', voucherDate: dayjs(), items: [{ quantity: 1, unitPrice: 0 }] })
  }
  const saveVoucher = async () => {
    try {
      const values = await voucherForm.validateFields()
      values.voucherDate = values.voucherDate.toISOString()
      await OperationsApi.inventory.createVoucher(values); setVoucherOpen(false); await load(); message.success('Đã tạo phiếu nháp')
    } catch (e: any) { if (!e?.errorFields) message.error(e?.response?.data?.message || 'Tạo phiếu thất bại') }
  }
  const remove = async (target: Kind, id: number) => {
    try {
      if (target === 'bank') await OperationsApi.bankAccounts.remove(id)
      if (target === 'hourly') await OperationsApi.hourlyRates.remove(id)
      if (target === 'breakfast') await OperationsApi.breakfasts.remove(id)
      if (target === 'products') await OperationsApi.inventory.deleteProduct(id)
      if (target === 'assets') await OperationsApi.inventory.deleteAsset(id)
      if (target === 'vouchers') await OperationsApi.inventory.deleteVoucher(id)
      await load(); message.success('Đã xóa')
    } catch (e: any) { message.error(e?.response?.data?.message || 'Xóa thất bại') }
  }
  const columns: Partial<Record<Kind, any[]>> = useMemo(() => ({
    bank: [
      { title: 'Ngân hàng', dataIndex: 'bankName' }, { title: 'Chi nhánh', dataIndex: 'branchName' }, { title: 'Số tài khoản', dataIndex: 'accountNumber' },
      { title: 'Chủ tài khoản', dataIndex: 'accountHolderName' }, { title: 'Mặc định', dataIndex: 'isDefault', render: (v: boolean) => v ? <Tag color="blue">Mặc định</Tag> : '-' }, { title: 'Trạng thái', dataIndex: 'status', render: statusTag }
    ],
    hourly: [
      { title: 'Hạng phòng', render: (_: unknown, r: HourlyRate) => r.roomType?.name || r.roomTypeId }, { title: 'Tên', dataIndex: 'name' },
      { title: 'Khung giờ', render: (_: unknown, r: HourlyRate) => `${r.startHour}h - ${r.endHour}h` }, { title: 'Giá', dataIndex: 'price', render: money }, { title: 'Trạng thái', dataIndex: 'status', render: statusTag }
    ],
    breakfast: [
      { title: 'Mã', dataIndex: 'code' }, { title: 'Tên', dataIndex: 'name' }, { title: 'Mô tả', dataIndex: 'description' }, { title: 'Giá', dataIndex: 'price', render: money }, { title: 'Trạng thái', dataIndex: 'status', render: statusTag }
    ],
    products: [
      { title: 'Mã', dataIndex: 'code' }, { title: 'Tên', dataIndex: 'name' }, { title: 'Đơn vị', dataIndex: 'unit' },
      { title: 'Tồn', dataIndex: 'stock', render: (v: number, r: InventoryProduct) => <span>{v} {r.unit}{r.stock <= r.minStock ? <Tag color="red"> dưới tối thiểu</Tag> : null}</span> },
      { title: 'Tối thiểu', dataIndex: 'minStock' }, { title: 'Đơn giá', dataIndex: 'unitPrice', render: money }, { title: 'Trạng thái', dataIndex: 'status', render: statusTag }
    ],
    assets: [
      { title: 'Mã', dataIndex: 'code' }, { title: 'Tên', dataIndex: 'name' }, { title: 'Serial', dataIndex: 'serialNumber' }, { title: 'Vị trí', dataIndex: 'location' }, { title: 'Tình trạng', dataIndex: 'status', render: statusTag }
    ],
    vouchers: [
      { title: 'Mã phiếu', dataIndex: 'voucherCode' }, { title: 'Loại', dataIndex: 'type', render: (v: string) => <Tag color={v === 'IN' ? 'green' : 'orange'}>{v === 'IN' ? 'Nhập' : 'Xuất'}</Tag> },
      { title: 'Ngày', dataIndex: 'voucherDate', render: (v: string) => new Date(v).toLocaleDateString('vi-VN') },
      { title: 'Chi tiết', render: (_: unknown, r: StockVoucher) => r.items?.map((i) => i.inventoryProduct?.name || i.inventoryAsset?.name).join(', ') }, { title: 'Trạng thái', dataIndex: 'status', render: statusTag }
    ]
  }), [])
  const actionColumn = (key: Kind) => ({
    title: 'Thao tác',
    key: 'action',
    render: (_: unknown, record: any) => (
      <Space>
        {key !== 'vouchers' && <Button type="text" icon={<EditOutlined/>} onClick={() => openForm(key, record)}/>}
        {key === 'vouchers' && record.status === 'DRAFT' && <Button size="small" type="primary" onClick={async () => { try { await OperationsApi.inventory.approveVoucher(record.id); await load(); message.success('Đã duyệt phiếu và cập nhật tồn kho') } catch (e: any) { message.error(e?.response?.data?.message || 'Duyệt thất bại') } }}>Duyệt</Button>}
        {record.status !== 'APPROVED' && <Popconfirm title="Xóa bản ghi?" onConfirm={() => remove(key, record.id)}><Button type="text" danger icon={<DeleteOutlined/>}/></Popconfirm>}
      </Space>
    )
  })
  const table = (key: Kind) => <Table rowKey="id" loading={loading} columns={[...(columns[key] || []), actionColumn(key)]} dataSource={data[key] || []} scroll={{ x: 850 }} pagination={{ pageSize: 10 }}/>

  const roomOptions = roomTypes.map((x) => ({ label: `${x.code} - ${x.name}`, value: x.id }))
  const renderFields = () => {
    if (kind === 'receipt') return <>{receiptFields.map(([name, label, numeric]) => <Form.Item key={name} name={name} label={label} rules={name === 'companyName' ? [{ required: true }] : undefined}>{numeric ? <InputNumber style={{ width: '100%' }}/> : <Input/>}</Form.Item>)}</>
    if (kind === 'bank') return <><Form.Item name="bankName" label="Ngân hàng" rules={[{ required: true }]}><Input/></Form.Item><Form.Item name="branchName" label="Chi nhánh"><Input/></Form.Item><Form.Item name="accountNumber" label="Số tài khoản" rules={[{ required: true }]}><Input/></Form.Item><Form.Item name="accountHolderName" label="Chủ tài khoản" rules={[{ required: true }]}><Input/></Form.Item><Form.Item name="bankCode" label="Mã ngân hàng"><Input/></Form.Item><Form.Item name="swiftCode" label="SWIFT"><Input/></Form.Item><Form.Item name="isDefault" label="Mặc định" valuePropName="checked"><Select options={[{ value: true, label: 'Có' }, { value: false, label: 'Không' }]}/></Form.Item><Form.Item name="sortOrder" label="Thứ tự"><InputNumber min={0}/></Form.Item></>
    if (kind === 'hourly') return <><Form.Item name="roomTypeId" label="Hạng phòng" rules={[{ required: true }]}><Select showSearch optionFilterProp="label" options={roomOptions}/></Form.Item><Form.Item name="name" label="Tên" rules={[{ required: true }]}><Input/></Form.Item><Form.Item name="startHour" label="Từ giờ" rules={[{ required: true }]}><InputNumber min={1} max={23}/></Form.Item><Form.Item name="endHour" label="Đến giờ" rules={[{ required: true }]}><InputNumber min={2} max={24}/></Form.Item><Form.Item name="price" label="Giá" rules={[{ required: true }]}><InputNumber min={0} style={{ width: '100%' }}/></Form.Item></>
    if (kind === 'breakfast') return <><Form.Item name="code" label="Mã" rules={[{ required: true }]}><Input/></Form.Item><Form.Item name="name" label="Tên" rules={[{ required: true }]}><Input/></Form.Item><Form.Item name="description" label="Mô tả"><TextArea/></Form.Item><Form.Item name="price" label="Giá"><InputNumber min={0} style={{ width: '100%' }}/></Form.Item><Form.Item name="sortOrder" label="Thứ tự"><InputNumber min={0}/></Form.Item></>
    if (kind === 'products') return <><Form.Item name="code" label="Mã" rules={[{ required: true }]}><Input/></Form.Item><Form.Item name="name" label="Tên" rules={[{ required: true }]}><Input/></Form.Item><Form.Item name="unit" label="Đơn vị" rules={[{ required: true }]}><Input/></Form.Item><Form.Item name="unitPrice" label="Đơn giá"><InputNumber min={0} style={{ width: '100%' }}/></Form.Item>{!editing && <Form.Item name="stock" label="Tồn đầu"><InputNumber min={0}/></Form.Item>}<Form.Item name="minStock" label="Tồn tối thiểu"><InputNumber min={0}/></Form.Item></>
    return <><Form.Item name="code" label="Mã" rules={[{ required: true }]}><Input/></Form.Item><Form.Item name="name" label="Tên" rules={[{ required: true }]}><Input/></Form.Item><Form.Item name="serialNumber" label="Serial"><Input/></Form.Item><Form.Item name="location" label="Vị trí"><Input/></Form.Item><Form.Item name="purchasePrice" label="Giá mua"><InputNumber min={0} style={{ width: '100%' }}/></Form.Item><Form.Item name="note" label="Ghi chú"><TextArea/></Form.Item></>
  }
  const receiptFields: [string, string, boolean][] = [
    ['companyName', 'Tên công ty', false], ['taxCode', 'Mã số thuế', false], ['address', 'Địa chỉ', false], ['phone', 'Điện thoại', false],
    ['email', 'Email', false], ['website', 'Website', false], ['invoicePrefix', 'Tiền tố hóa đơn', false], ['taxRate', 'Thuế suất', true],
    ['logoUrl', 'Logo URL', false], ['footerMessage', 'Chữ chân trang', false], ['signatureName', 'Người ký', false]
  ]
  const saveReceipt = async () => {
    try { setReceipt(await OperationsApi.receipt.update(await form.validateFields())); setOpen(false); message.success('Đã lưu cấu hình hóa đơn') } catch (e: any) { if (!e?.errorFields) message.error(e?.response?.data?.message || 'Lưu thất bại') }
  }
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <Button icon={<ReloadOutlined/>} onClick={() => load().catch(() => undefined)}>Tải lại</Button>
      </div>
      <Tabs items={[
        { key: 'bank', label: <Space>Ngân hàng<Button size="small" type="text" icon={<PlusOutlined/>} onClick={(e) => { e.stopPropagation(); openForm('bank') }}/></Space>, children: table('bank') },
        { key: 'hourly', label: <Space>Giá theo giờ<Button size="small" type="text" icon={<PlusOutlined/>} onClick={(e) => { e.stopPropagation(); openForm('hourly') }}/></Space>, children: table('hourly') },
        { key: 'receipt', label: 'Cấu hình hóa đơn', children: <div><Button type="primary" onClick={() => { setKind('receipt'); setEditing(receipt); setOpen(true); form.setFieldsValue(receipt || { invoicePrefix: 'HD', taxRate: 0 }) }}>Cập nhật cấu hình</Button><p>Tiền tố: <b>{receipt?.invoicePrefix}</b> · Thuế suất: <b>{receipt?.taxRate || 0}%</b> · Công ty: <b>{receipt?.companyName}</b></p></div> },
        { key: 'breakfast', label: <Space>Bữa sáng<Button size="small" type="text" icon={<PlusOutlined/>} onClick={(e) => { e.stopPropagation(); openForm('breakfast') }}/></Space>, children: table('breakfast') },
        { key: 'products', label: <Space>Vật tư<Button size="small" type="text" icon={<PlusOutlined/>} onClick={(e) => { e.stopPropagation(); openForm('products') }}/></Space>, children: table('products') },
        { key: 'assets', label: <Space>Tài sản<Button size="small" type="text" icon={<PlusOutlined/>} onClick={(e) => { e.stopPropagation(); openForm('assets') }}/></Space>, children: table('assets') },
        { key: 'vouchers', label: <Space>Phiếu kho<Button size="small" type="text" icon={<PlusOutlined/>} onClick={(e) => { e.stopPropagation(); openVoucher() }}/></Space>, children: table('vouchers') }
      ]}
      />
      <Modal open={open} title={editing ? 'Cập nhật thông tin' : 'Thêm mới'} onCancel={() => setOpen(false)} onOk={() => (kind === 'receipt' ? saveReceipt() : save()).catch(() => undefined)}>
        <Form form={form} layout="vertical">{renderFields()}{kind !== 'receipt' && kind !== 'assets' && <Form.Item name="status" label="Trạng thái"><Select options={[{ value: 'ACTIVE', label: 'Hoạt động' }, { value: 'INACTIVE', label: 'Ngừng hoạt động' }]}/></Form.Item>}</Form>
      </Modal>
      <Modal open={voucherOpen} title="Tạo phiếu kho" width={720} onCancel={() => setVoucherOpen(false)} onOk={() => saveVoucher().catch(() => undefined)}>
        <Form form={voucherForm} layout="vertical">
          <Space><Form.Item name="type" label="Loại phiếu" rules={[{ required: true }]}><Select style={{ width: 180 }} onChange={() => undefined} options={[{ value: 'IN', label: 'Nhập kho' }, { value: 'OUT', label: 'Xuất kho' }]}/></Form.Item><Form.Item name="voucherDate" label="Ngày" rules={[{ required: true }]}><DatePicker/></Form.Item><Form.Item name="supplier" label="Nhà cung cấp"><Input/></Form.Item><Form.Item name="department" label="Bộ phận"><Input/></Form.Item></Space>
          <Form.List name="items">{(fields, { add, remove: removeItem }) => <div>{fields.map((field) => <Space key={field.key} align="start"><Form.Item {...field} name={[field.name, 'inventoryProductId']} label="Vật tư" rules={[{ required: true }]}><Select style={{ width: 220 }} options={(data.products || []).map((p: any) => ({ label: `${p.code} - ${p.name}`, value: p.id }))}/></Form.Item><Form.Item {...field} name={[field.name, 'quantity']} label="SL" rules={[{ required: true }]}><InputNumber min={1}/></Form.Item><Form.Item {...field} name={[field.name, 'unitPrice']} label="Đơn giá"><InputNumber min={0}/></Form.Item><Button danger onClick={() => removeItem(field.name)}>Xóa</Button></Space>)}<Button onClick={() => add({ quantity: 1, unitPrice: 0 })}>Thêm dòng</Button></div>}</Form.List>
          <Form.Item name="note" label="Ghi chú"><TextArea/></Form.Item>
        </Form>
      </Modal>
    </>
  )
}
