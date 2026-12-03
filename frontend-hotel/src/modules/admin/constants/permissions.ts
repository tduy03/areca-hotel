import type { IUserModel } from 'src/interfaces/models/user.model'
import type { AdminSection } from './admin-menu'

const SUPER_ADMIN_CODE = 'SUPER_ADMIN'

export const SECTION_PERMISSIONS: Partial<Record<AdminSection, string>> = {
  users: 'USERS_VIEW',
  departments: 'DEPARTMENTS_VIEW',
  permissions: 'ROLES_VIEW',
  logs: 'LOGS_VIEW',
  // hotel-management is a group parent — no permission required (children have their own)
  'room-types': 'ROOM_TYPES_VIEW',
  rooms: 'ROOMS_VIEW',
  'room-prices': 'ROOM_PRICES_VIEW',
  'room-calendar': 'CALENDAR_VIEW',
  bookings: 'CALENDAR_VIEW',
  customers: 'CUSTOMERS_VIEW',
  operations: 'INVENTORY_VIEW'
}

export const isSuperAdmin = (profile?: IUserModel | null): boolean =>
  Boolean(profile?.roles?.some((role) => role.code === SUPER_ADMIN_CODE))

export const hasPermission = (
  profile: IUserModel | null | undefined,
  permission?: string
): boolean => {
  if (!permission) {
    return true
  }

  const permissions = profile?.permissions || []
  return Boolean(isSuperAdmin(profile) || permissions.includes(permission))
}

export const canAccessSection = (
  profile: IUserModel | null | undefined,
  section: AdminSection
): boolean => hasPermission(profile, SECTION_PERMISSIONS[section])
