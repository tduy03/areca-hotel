/**
 * Tự sinh mã (code) từ tên tiếng Việt:
 * bỏ dấu, thay ký tự đặc biệt bằng "_", viết hoa.
 * Dùng khi backend yêu cầu code duy nhất nhưng UI không hiển thị/nhập mã.
 */
export const deriveCode = (name: string, fallback = 'ITEM') => {
  const slug = String(name || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toUpperCase()
    .slice(0, 50)

  return slug || fallback
}
