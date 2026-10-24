import axios from 'axios'

const get = <T>(url: string, params?: object): Promise<T> =>
  axios.get(url, { params }).then((r) => r.data.data as T)
const post = <T>(url: string, payload: object): Promise<T> =>
  axios.post(url, payload).then((r) => r.data.data as T)
const put = <T>(url: string, payload: object): Promise<T> =>
  axios.put(url, payload).then((r) => r.data.data as T)
const del = (url: string): Promise<void> => axios.delete(url).then(() => undefined)

export interface BankAccount { id: number; bankName: string; branchName?: string; accountNumber: string; accountHolderName: string; bankCode?: string; swiftCode?: string; isDefault: boolean; status: string; sortOrder: number }
export interface HourlyRate { id: number; roomTypeId: number; roomType?: { id: number; name: string; code: string }; name: string; startHour: number; endHour: number; price: number; status: string }
export interface ReceiptConfig { id: number; companyName: string; taxCode?: string; address?: string; phone?: string; email?: string; website?: string; invoicePrefix: string; taxRate: number; logoUrl?: string; footerMessage?: string; signatureName?: string }
export interface Breakfast { id: number; code: string; name: string; description?: string; price: number; status: string; sortOrder: number }
export interface RoomTypeOption { id: number; name: string; code: string }
export interface InventoryProduct { id: number; code: string; name: string; unit: string; unitPrice: number; stock: number; minStock: number; status: string }
export interface InventoryAsset { id: number; code: string; name: string; serialNumber?: string; location?: string; purchaseDate?: string; purchasePrice: number; condition: string; status: string; note?: string }
export interface StockItem { id: number; inventoryProductId?: number; inventoryAssetId?: number; quantity: number; unitPrice: number; inventoryProduct?: InventoryProduct; inventoryAsset?: InventoryAsset }
export interface StockVoucher { id: number; voucherCode: string; type: 'IN' | 'OUT'; status: string; voucherDate: string; supplier?: string; department?: string; note?: string; items: StockItem[] }
export type Payload = Record<string, unknown>

export const OperationsApi = {
  bankAccounts: {
    list: () => get<BankAccount[]>('/api/admin/bank-accounts'),
    create: (p: Payload) => post<BankAccount>('/api/admin/bank-accounts', p),
    update: (id: number, p: Payload) => put<BankAccount>(`/api/admin/bank-accounts/${id}`, p),
    remove: (id: number) => del(`/api/admin/bank-accounts/${id}`)
  },
  hourlyRates: {
    list: () => get<HourlyRate[]>('/api/admin/hourly-room-rates'),
    create: (p: Payload) => post<HourlyRate>('/api/admin/hourly-room-rates', p),
    update: (id: number, p: Payload) => put<HourlyRate>(`/api/admin/hourly-room-rates/${id}`, p),
    remove: (id: number) => del(`/api/admin/hourly-room-rates/${id}`)
  },
  receipt: {
    get: () => get<ReceiptConfig>('/api/admin/receipt-config'),
    update: (p: Payload) => put<ReceiptConfig>('/api/admin/receipt-config', p)
  },
  breakfasts: {
    list: () => get<Breakfast[]>('/api/admin/breakfasts'),
    create: (p: Payload) => post<Breakfast>('/api/admin/breakfasts', p),
    update: (id: number, p: Payload) => put<Breakfast>(`/api/admin/breakfasts/${id}`, p),
    remove: (id: number) => del(`/api/admin/breakfasts/${id}`)
  },
  roomTypes: () => get<RoomTypeOption[]>('/api/admin/roomtypes/options'),
  inventory: {
    products: () => get<InventoryProduct[]>('/api/admin/inventory/products'),
    createProduct: (p: Payload) => post<InventoryProduct>('/api/admin/inventory/products', p),
    updateProduct: (id: number, p: Payload) => put<InventoryProduct>(`/api/admin/inventory/products/${id}`, p),
    deleteProduct: (id: number) => del(`/api/admin/inventory/products/${id}`),
    assets: () => get<InventoryAsset[]>('/api/admin/inventory/assets'),
    createAsset: (p: Payload) => post<InventoryAsset>('/api/admin/inventory/assets', p),
    updateAsset: (id: number, p: Payload) => put<InventoryAsset>(`/api/admin/inventory/assets/${id}`, p),
    deleteAsset: (id: number) => del(`/api/admin/inventory/assets/${id}`),
    vouchers: () => get<StockVoucher[]>('/api/admin/inventory/vouchers'),
    createVoucher: (p: Payload) => post<StockVoucher>('/api/admin/inventory/vouchers', p),
    approveVoucher: (id: number) => post<void>(`/api/admin/inventory/vouchers/${id}/approve`, {}),
    cancelVoucher: (id: number) => post<void>(`/api/admin/inventory/vouchers/${id}/cancel`, {}),
    deleteVoucher: (id: number) => del(`/api/admin/inventory/vouchers/${id}`)
  }
}
