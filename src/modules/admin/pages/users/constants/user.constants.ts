export const USER_STATUS = {
  INACTIVE: 0,
  ACTIVE: 1
} as const

export const USER_STATUS_OPTIONS = [
  {
    label: 'Không hoạt động',
    value: USER_STATUS.INACTIVE
  },
  {
    label: 'Hoạt động',
    value: USER_STATUS.ACTIVE
  }
]

export const USER_ROLE_OPTIONS = [
  {
    label: 'Admin',
    value: 'SUPER_ADMIN'
  },
  {
    label: 'User',
    value: 'USER'
  },
  {
    label: 'Manager',
    value: 'MANAGER'
  }
]
