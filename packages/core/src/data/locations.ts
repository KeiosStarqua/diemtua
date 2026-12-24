import type { Category, VerificationStatus } from '../lib/categories'

export type ReviewMetrics = {
  quality: number
  communication: number
  environment: number
  transparency: number
}

export type Review = {
  id: string
  locationId: string
  author: string
  anonymous?: boolean
  date: string
  overall: number
  metrics: ReviewMetrics
  text: string
  providerReply?: string
  status?: 'published' | 'pending'
}

export type Professional = {
  name: string
  role: string
  note?: string
}

export type Location = {
  id: string
  name: string
  categories: Category[]
  address: string
  district: string
  lat: number
  lng: number
  phone: string
  website?: string
  hours: string
  ageMin: number
  ageMax: number
  ageLabel: string
  verification: VerificationStatus
  verifiedAt: string
  source: string
  price: string
  description: string
  services: string[]
  supportNeeds: string[]
  professionals: Professional[]
}

export const REVIEW_METRICS: {
  key: keyof ReviewMetrics
  label: string
}[] = [
  { key: 'quality', label: 'Chất lượng dịch vụ' },
  { key: 'communication', label: 'Giao tiếp với phụ huynh' },
  { key: 'environment', label: 'Môi trường dành cho trẻ' },
  { key: 'transparency', label: 'Minh bạch chi phí' },
]

// Seed data for the `location` table (migrations 0004/0006; demo rows removed by 0007).
// The database is the source of truth at runtime; static reviews are demo-only and not seeded.
export const LOCATIONS: (Location & { reviews: Review[] })[] = [
  {
    id: 'benh-vien-nhi-dong-1',
    name: 'Bệnh viện Nhi Đồng 1',
    categories: ['medical', 'assessment'],
    address: '341 Sư Vạn Hạnh, Phường Vườn Lài',
    district: 'TP.HCM',
    lat: 10.767444,
    lng: 106.671839,
    phone: '(028) 3927 1119',
    website: 'https://nhidong.org.vn',
    hours: 'Thứ 2 – Thứ 6, 07:00 – 11:00 và 12:30 – 16:00',
    ageMin: 0,
    ageMax: 18,
    ageLabel: 'Đang cập nhật',
    verification: 'verified',
    verifiedAt: '2026-12-24',
    source: 'Danh sách đơn vị do quản trị viên duyệt; đối chiếu website và Google Maps.',
    price: 'Đang cập nhật – vui lòng liên hệ cơ sở để được báo giá.',
    description:
      'Bệnh viện chuyên khoa nhi tại TP.HCM, cung cấp chẩn đoán y khoa, lượng giá và can thiệp cho trẻ có nhu cầu chăm sóc phát triển.',
    services: ['Chẩn đoán y khoa', 'Lượng giá', 'Can thiệp'],
    supportNeeds: ['Chậm phát triển', 'Rối loạn hành vi – cảm xúc', 'Khó khăn học tập'],
    professionals: [],
    reviews: [],
  },
  {
    id: 'phong-kham-tam-ly-247',
    name: 'Phòng khám Tâm lý 247',
    categories: ['medical', 'assessment'],
    address: '448 Trần Hưng Đạo, Phường Chợ Quán',
    district: 'TP.HCM',
    lat: 10.7560645,
    lng: 106.6831438,
    phone: '1900 7247',
    website: 'https://tamly247.com',
    hours: 'Đang cập nhật',
    ageMin: 0,
    ageMax: 18,
    ageLabel: 'Đang cập nhật',
    verification: 'verified',
    verifiedAt: '2026-12-24',
    source: 'Danh sách đơn vị do quản trị viên duyệt; đối chiếu website và Google Maps.',
    price: 'Đang cập nhật – vui lòng liên hệ cơ sở để được báo giá.',
    description:
      'Phòng khám tâm lý thành lập năm 2017 bởi các tiến sĩ, bác sĩ và chuyên gia tâm lý tại TP.HCM và Cần Thơ; thực hiện chẩn đoán, lượng giá và can thiệp tâm lý cho trẻ em và gia đình.',
    services: ['Chẩn đoán y khoa', 'Lượng giá', 'Can thiệp'],
    supportNeeds: ['Rối loạn lo âu', 'Trầm cảm', 'ADHD', 'Tự kỷ'],
    professionals: [],
    reviews: [],
  },
  {
    id: 'phong-kham-tam-ly-nhi-dong',
    name: 'Phòng khám Tâm lý Nhi Đồng',
    categories: ['medical', 'assessment'],
    address: '34 đường số 20, Phường Bình Phú',
    district: 'TP.HCM',
    lat: 10.7440076,
    lng: 106.6268,
    phone: '098 150 2721',
    website: 'https://tamlynhidong.vn',
    hours: 'Đang cập nhật',
    ageMin: 0,
    ageMax: 18,
    ageLabel: 'Đang cập nhật',
    verification: 'verified',
    verifiedAt: '2026-12-24',
    source: 'Danh sách đơn vị do quản trị viên duyệt; đối chiếu website và Google Maps.',
    price: 'Đang cập nhật – vui lòng liên hệ cơ sở để được báo giá.',
    description:
      'Phòng khám chuyên tâm lý nhi khoa, thực hiện chẩn đoán, lượng giá và can thiệp cho trẻ có khó khăn về phát triển, hành vi và cảm xúc.',
    services: ['Chẩn đoán y khoa', 'Lượng giá', 'Can thiệp'],
    supportNeeds: ['Chậm phát triển', 'Rối loạn hành vi', 'Khó khăn học tập'],
    professionals: [],
    reviews: [],
  },
  {
    id: 'cpar-ussh',
    name: 'Trung tâm Nghiên cứu và Ứng dụng Tâm lý – USSH (CPAR)',
    categories: ['assessment'],
    address: 'Tòa B1.1, ĐHQG-HCM, Phường Linh Xuân',
    district: 'TP.HCM',
    lat: 10.8724111,
    lng: 106.8022655,
    phone: '0703 992 659',
    website: 'https://www.facebook.com/trungtamnghiencuuvaungdungtamly/',
    hours: 'Đang cập nhật',
    ageMin: 0,
    ageMax: 18,
    ageLabel: 'Đang cập nhật',
    verification: 'verified',
    verifiedAt: '2026-12-24',
    source: 'Danh sách đơn vị do quản trị viên duyệt; đối chiếu website và Google Maps.',
    price: 'Đang cập nhật – vui lòng liên hệ cơ sở để được báo giá.',
    description:
      'Trung tâm trực thuộc Khoa Tâm lý học, Trường Đại học Khoa học Xã hội và Nhân văn – ĐHQG-HCM, hoạt động nghiên cứu và ứng dụng tâm lý trong tham vấn, lượng giá và can thiệp.',
    services: ['Lượng giá', 'Can thiệp'],
    supportNeeds: ['Tham vấn tâm lý', 'Trị liệu tâm lý', 'Khó khăn phát triển'],
    professionals: [],
    reviews: [],
  },
  {
    id: 'happy-parenting',
    name: 'Happy Parenting',
    categories: ['assessment'],
    address: '29 đường số 10, KĐT Sala',
    district: 'TP.HCM',
    lat: 10.7721623,
    lng: 106.7266799,
    phone: '037 772 7368',
    website: 'https://happyparenting.vn',
    hours: 'Đang cập nhật',
    ageMin: 0,
    ageMax: 18,
    ageLabel: 'Đang cập nhật',
    verification: 'verified',
    verifiedAt: '2026-12-24',
    source: 'Danh sách đơn vị do quản trị viên duyệt; đối chiếu website và Google Maps.',
    price: 'Đang cập nhật – vui lòng liên hệ cơ sở để được báo giá.',
    description:
      'Phòng tâm lý trẻ em và gia đình do TS. Nguyễn Tú Anh sáng lập, cung cấp lượng giá, can thiệp phát triển, parent coaching và đào tạo chuyên môn.',
    services: ['Lượng giá', 'Can thiệp', 'Parent coaching'],
    supportNeeds: ['Tự kỷ', 'ADHD', 'Rối loạn lo âu'],
    professionals: [],
    reviews: [],
  },
  {
    id: 'dr-owl-academy',
    name: 'Dr Owl Academy',
    categories: ['assessment'],
    address: '378 Minh Khai',
    district: 'Hà Nội',
    lat: 20.9954256,
    lng: 105.8640335,
    phone: '0866 620 583',
    website: 'https://www.daytrenoi.com',
    hours: 'Thứ 2 – Thứ 6, 08:00 – 17:00 (theo lịch hẹn)',
    ageMin: 0,
    ageMax: 18,
    ageLabel: 'Đang cập nhật',
    verification: 'verified',
    verifiedAt: '2026-12-24',
    source: 'Danh sách đơn vị do quản trị viên duyệt; đối chiếu website và Google Maps.',
    price: 'Đang cập nhật – vui lòng liên hệ cơ sở để được báo giá.',
    description:
      'Hệ sinh thái giáo dục đặc biệt của OWLSPEAKS – Dr Owl Academy, cung cấp lượng giá, tư vấn trị liệu, can thiệp giáo dục và đào tạo chuyên môn về phát triển ngôn ngữ – giao tiếp.',
    services: ['Lượng giá', 'Can thiệp', 'Tư vấn trị liệu', 'Đào tạo chuyên môn'],
    supportNeeds: ['Chậm phát triển ngôn ngữ', 'Khó khăn giao tiếp', 'Rối loạn phát triển'],
    professionals: [],
    reviews: [],
  },
  {
    id: 'unihub',
    name: 'Unihub – Hòa nhập & Trưởng thành',
    categories: ['special'],
    address: '8E1 đường 48, Tân Phong, Quận 7 cũ',
    district: 'TP.HCM',
    lat: 10.7388522,
    lng: 106.7073214,
    phone: '090 771 74 23',
    website: 'https://www.facebook.com/unihub.huongnghiephoanhap/',
    hours: 'Đang cập nhật',
    ageMin: 0,
    ageMax: 18,
    ageLabel: 'Đang cập nhật',
    verification: 'verified',
    verifiedAt: '2026-12-24',
    source: 'Danh sách đơn vị do quản trị viên duyệt; đối chiếu website và Google Maps.',
    price: 'Đang cập nhật – vui lòng liên hệ cơ sở để được báo giá.',
    description:
      'Đơn vị hướng nghiệp hòa nhập, hỗ trợ thanh thiếu niên và người có nhu cầu đặc biệt phát triển kỹ năng và cơ hội nghề nghiệp.',
    services: ['Can thiệp', 'Hỗ trợ hòa nhập', 'Hướng nghiệp hòa nhập'],
    supportNeeds: ['Hướng nghiệp hòa nhập', 'Kỹ năng nghề', 'Hòa nhập xã hội'],
    professionals: [],
    reviews: [],
  },
  {
    id: 'special-ems-seec',
    name: 'Trung tâm Giáo dục Special Em’s (SEEC)',
    categories: ['special'],
    address: '15 Tú Xương, Phường Xuân Hòa',
    district: 'TP.HCM',
    lat: 10.7832004,
    lng: 106.6893057,
    phone: '0901 101 926',
    website: 'https://specialems.edu.vn',
    hours: 'Đang cập nhật',
    ageMin: 0,
    ageMax: 18,
    ageLabel: 'Đang cập nhật',
    verification: 'verified',
    verifiedAt: '2026-12-24',
    source: 'Danh sách đơn vị do quản trị viên duyệt; đối chiếu website và Google Maps.',
    price: 'Đang cập nhật – vui lòng liên hệ cơ sở để được báo giá.',
    description:
      'Trung tâm giáo dục đặc biệt cung cấp can thiệp sớm, tiền tiểu học, can thiệp lớp 1, kỹ năng sống, bồi dưỡng năng lực và các dịch vụ đánh giá.',
    services: [
      'Can thiệp sớm',
      'Can thiệp tiền tiểu học',
      'Can thiệp lớp 1',
      'Kỹ năng sống',
      'Bồi dưỡng năng lực',
      'Đánh giá',
    ],
    supportNeeds: ['Chậm phát triển', 'Tự kỷ', 'Khó khăn học tập'],
    professionals: [],
    reviews: [],
  },
  {
    id: 'harmony',
    name: 'Trung tâm Giáo dục Phát triển Hòa nhập Harmony',
    categories: ['special'],
    address: '236/26 Điện Biên Phủ, Phường Gia Định',
    district: 'TP.HCM',
    lat: 10.797902,
    lng: 106.707147,
    phone: '0968 099 405 – 093 9388 029',
    website: 'https://trungtamharmony.edu.vn',
    hours: 'Đang cập nhật',
    ageMin: 0,
    ageMax: 18,
    ageLabel: 'Đang cập nhật',
    verification: 'verified',
    verifiedAt: '2026-12-24',
    source: 'Danh sách đơn vị do quản trị viên duyệt; đối chiếu website và Google Maps.',
    price: 'Đang cập nhật – vui lòng liên hệ cơ sở để được báo giá.',
    description:
      'Trung tâm giáo dục phát triển hòa nhập, cung cấp can thiệp sớm, can thiệp học đường và đánh giá cho trẻ gặp rối loạn phát triển.',
    services: ['Can thiệp sớm', 'Can thiệp học đường', 'Đánh giá'],
    supportNeeds: ['Chậm nói', 'Tự kỷ', 'Tăng động', 'Chậm phát triển'],
    professionals: [],
    reviews: [],
  },
  {
    id: 'tam-ly-247-co-so-2',
    name: 'Phòng khám Tâm lý 247 – Cơ sở 2',
    categories: ['medical', 'assessment'],
    address: '209 đường 30/4, Ninh Kiều',
    district: 'Cần Thơ',
    lat: 10.0251818,
    lng: 105.7758848,
    phone: '1900 7247',
    website: 'https://tamly247.com',
    hours: 'Đang cập nhật',
    ageMin: 0,
    ageMax: 18,
    ageLabel: 'Đang cập nhật',
    verification: 'unverified',
    verifiedAt: '',
    source: 'Do ChatGPT tìm thêm, chờ quản trị viên xác minh.',
    price: 'Đang cập nhật – vui lòng liên hệ cơ sở để được báo giá.',
    description:
      'Cơ sở 2 của Phòng khám Tâm lý 247 tại Ninh Kiều, Cần Thơ; thực hiện chẩn đoán, lượng giá và can thiệp tâm lý.',
    services: ['Chẩn đoán y khoa', 'Lượng giá', 'Can thiệp'],
    supportNeeds: ['Rối loạn lo âu', 'Trầm cảm', 'ADHD', 'Tự kỷ'],
    professionals: [],
    reviews: [],
  },
  {
    id: 'harmony-co-so-2',
    name: 'Trung tâm Giáo dục Phát triển Hòa nhập Harmony – Cơ sở 2',
    categories: ['special'],
    address: '42–44 đường 24B, KĐT An Phú',
    district: 'TP.HCM',
    lat: 10.7963756,
    lng: 106.7424291,
    phone: '0968 099 405 – 093 9388 029',
    website: 'https://trungtamharmony.edu.vn',
    hours: 'Đang cập nhật',
    ageMin: 0,
    ageMax: 18,
    ageLabel: 'Đang cập nhật',
    verification: 'unverified',
    verifiedAt: '',
    source: 'Do ChatGPT tìm thêm, chờ quản trị viên xác minh.',
    price: 'Đang cập nhật – vui lòng liên hệ cơ sở để được báo giá.',
    description:
      'Cơ sở 2 của Trung tâm Harmony tại KĐT An Phú, cung cấp can thiệp sớm, can thiệp học đường và đánh giá cho trẻ gặp rối loạn phát triển.',
    services: ['Can thiệp sớm', 'Can thiệp học đường', 'Đánh giá'],
    supportNeeds: ['Chậm nói', 'Tự kỷ', 'Tăng động', 'Chậm phát triển'],
    professionals: [],
    reviews: [],
  },
  {
    id: 'seec-co-so-go-vap',
    name: 'Trung tâm Giáo dục Special Em’s (SEEC) – Cơ sở Gò Vấp',
    categories: ['special'],
    address: 'KĐT Cityland Center Hills',
    district: 'TP.HCM',
    lat: 10.8280941,
    lng: 106.6800698,
    phone: '0901 101 926',
    website: 'https://specialems.edu.vn',
    hours: 'Đang cập nhật',
    ageMin: 0,
    ageMax: 18,
    ageLabel: 'Đang cập nhật',
    verification: 'unverified',
    verifiedAt: '',
    source: 'Do ChatGPT tìm thêm, chờ quản trị viên xác minh.',
    price: 'Đang cập nhật – vui lòng liên hệ cơ sở để được báo giá.',
    description:
      'Cơ sở mầm non hòa nhập SEEC Gò Vấp thuộc Trung tâm Giáo dục Special Em’s, can thiệp sớm và hỗ trợ hòa nhập cho trẻ.',
    services: ['Can thiệp sớm', 'Giáo dục mầm non hòa nhập', 'Đánh giá'],
    supportNeeds: ['Chậm phát triển', 'Tự kỷ', 'Khó khăn học tập'],
    professionals: [],
    reviews: [],
  },
]

export function findLocation(id: string): Location | undefined {
  return LOCATIONS.find((loc) => loc.id === id)
}
