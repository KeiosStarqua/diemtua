export type Category = 'medical' | 'assessment' | 'special'

export const CATEGORIES: Record<
  Category,
  { label: string; short: string; color: string; glyph: string }
> = {
  medical: {
    label: 'Đơn vị y khoa',
    short: 'Y khoa',
    color: '#3B6EA8',
    glyph: '+',
  },
  assessment: {
    label: 'Đơn vị lượng giá',
    short: 'Lượng giá',
    color: '#7957A8',
    glyph: '✓',
  },
  special: {
    label: 'Giáo dục đặc biệt',
    short: 'Giáo dục đặc biệt',
    color: '#278563',
    glyph: '★',
  },
}

export const CATEGORY_ORDER: Category[] = ['medical', 'assessment', 'special']

export type VerificationStatus = 'verified' | 'unverified' | 'outdated'

export const VERIFICATION: Record<
  VerificationStatus,
  { label: string; description: string }
> = {
  verified: {
    label: 'Đã xác minh',
    description:
      'Thông tin danh tính hoặc hoạt động của cơ sở đã được kiểm tra theo tiêu chí công bố. Đây không phải chứng nhận chất lượng điều trị.',
  },
  unverified: {
    label: 'Chưa xác minh',
    description:
      'Thông tin được cộng đồng đóng góp, chưa được kiểm tra đầy đủ.',
  },
  outdated: {
    label: 'Cần cập nhật',
    description: 'Thông tin có thể đã thay đổi.',
  },
}
