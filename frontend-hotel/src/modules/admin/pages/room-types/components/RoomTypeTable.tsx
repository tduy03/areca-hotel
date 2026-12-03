import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined
} from '@ant-design/icons'
import { Button, Image, Popconfirm, Space, Table, Tag, Tooltip } from 'antd'
import type { ColumnsType, TableProps } from 'antd/es/table'
import { formatImage } from 'src/utils/helpers.utils'
import { getNumberWithCommas } from 'src/constants'
import { roomStatusColor } from '../constants/room-type.constants'
import { IRoomType } from '../types/room-type.types'
import AuditLogPopover from './AuditLogPopover'

interface RoomTypeTableProps {
  items: IRoomType[]
  loading: boolean
  page?: number
  pageSize?: number
  total?: number
  onTableChange?: TableProps<IRoomType>['onChange']
  onViewDetail: (item: IRoomType) => void
  onEdit: (item: IRoomType) => void
  onDelete: (item: IRoomType) => void
  canUpdate: boolean
  canDelete: boolean
}

const RoomTypeTable = ({
  items,
  loading,
  page = 1,
  pageSize = 10,
  total = 0,
  onTableChange,
  onViewDetail,
  onEdit,
  onDelete,
  canUpdate,
  canDelete
}: RoomTypeTableProps) => {
  const columns: ColumnsType<IRoomType> = [
    {
      title: 'STT',
      key: 'index',
      width: 70,
      align: 'center',
      render: (_, record, index) => (
        <Space size={2}>
          <span>{(page - 1) * pageSize + index + 1}</span>
          <AuditLogPopover module="Hạng phòng" keyword={record.name}/>
        </Space>
      )
    },
    {
      title: 'Ảnh',
      dataIndex: 'images',
      key: 'images',
      width: 90,
      render: (images: IRoomType['images']) => {
        const primary = images?.find((im) => im.isPrimary) || images?.[0]
        if (!primary) {
          return <span style={{ color: '#bbb' }}>—</span>
        }
        return (
          <Image
            src={formatImage(primary.imageUrl)}
            width={56}
            height={42}
            style={{ objectFit: 'cover', borderRadius: 6 }}
          />
        )
      }
    },
    {
      title: 'Mã hạng phòng',
      dataIndex: 'code',
      key: 'code',
      sorter: true,
      render: (v) => (
        <Tag color="cyan" style={{ fontWeight: 600 }}>{v}</Tag>
      )
    },
    {
      title: 'Tên hạng phòng',
      dataIndex: 'name',
      key: 'name',
      sorter: true,
      render: (v) => <span style={{ fontWeight: 600, color: '#173D2D' }}>{v}</span>
    },
    {
      title: 'Diện tích',
      dataIndex: 'area',
      key: 'area',
      width: 100,
      render: (v) => (v ? `${v} m²` : '—')
    },
    {
      title: 'Giường',
      dataIndex: 'beds',
      key: 'beds',
      width: 150,
      render: (v, r) => (
        <div style={{ lineHeight: 1.3 }}>
          <div style={{ fontWeight: 500 }}>{v ? `${v} giường` : '—'}</div>
          {r.bedType && (
            <div style={{ fontSize: 11, color: '#8c8c8c' }}>{r.bedType}</div>
          )}
        </div>
      )
    },
    {
      title: 'Sức chứa',
      key: 'capacity',
      width: 130,
      render: (_, r) => (
        <span>
          ({r.maxAdults || 0} NL + {r.maxChildren || 0} TE)
        </span>
      )
    },
    {
      title: 'View phòng',
      dataIndex: 'viewType',
      key: 'viewType',
      width: 160,
      render: (v: string | null) =>
        v ? <Tag color="blue">{v}</Tag> : <span style={{ color: '#bfbfbf' }}>—</span>
    },
    {
      title: 'Tiện nghi',
      key: 'amenities',
      render: (_, r) => (
        <Space wrap size={[0, 4]}>
          {(r.amenities || []).slice(0, 3).map((a) => (
            <Tag key={a.id}>{a.name}</Tag>
          ))}
          {(r.amenities || []).length > 3 && (
            <Tag>+{(r.amenities || []).length - 3}</Tag>
          )}
        </Space>
      )
    },
    {
      title: 'Số phòng',
      dataIndex: 'roomCount',
      key: 'roomCount',
      width: 90,
      align: 'center',
      render: (v) => getNumberWithCommas(Number(v || 0))
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      sorter: true,
      render: (st: string) => (
        <Tag color={roomStatusColor(st)}>
          {st === 'ACTIVE' ? 'Hoạt động' : 'Không hoạt động'}
        </Tag>
      )
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 130,
      align: 'center',
      render: (_, record) => (
        <Space size={4}>
          <Tooltip title="Xem chi tiết">
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined style={{ color: '#1890ff' }}/>}
              onClick={() => onViewDetail(record)}
            />
          </Tooltip>

          <Tooltip title="Chỉnh sửa">
            <Button
              type="text"
              size="small"
              icon={<EditOutlined style={{ color: '#fa8c16' }}/>}
              disabled={!canUpdate}
              onClick={() => onEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Xóa hạng phòng">
            <Popconfirm
              title={`Bạn có chắc muốn xóa hạng phòng "${record.name}"?`}
              description="Hành động này không thể hoàn tác."
              okText="Xóa"
              cancelText="Hủy"
              okButtonProps={{ danger: true }}
              onConfirm={() => onDelete(record)}
            >
              <Button
                type="text"
                size="small"
                danger
                disabled={!canDelete}
                icon={<DeleteOutlined/>}
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      )
    }
  ]

  return (
    <Table<IRoomType>
      rowKey="id"
      columns={columns}
      dataSource={items}
      loading={loading}
      onChange={onTableChange}
      scroll={{ x: 1080 }}
      pagination={{
        current: page,
        pageSize,
        total,
        showSizeChanger: true,
        pageSizeOptions: ['10', '20', '50', '100'],
        showTotal: (totalCount) => `Tổng cộng ${totalCount} hạng phòng`
      }}
    />
  )
}

export default RoomTypeTable
