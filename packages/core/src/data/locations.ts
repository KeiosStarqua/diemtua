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

// Seed data for the `location` table (migration 0002_seed_locations.sql).
// The database is the source of truth at runtime; static reviews are demo-only and not seeded.
export const LOCATIONS: (Location & { reviews: Review[] })[] = [
  {
    id: 'anh-duong',
    name: 'Trung tâm hỗ trợ phát triển trẻ em Ánh Dương',
    categories: ['special', 'assessment'],
    address: '18 Nguyễn Du, Phường Bến Nghé',
    district: 'Quận 1',
    lat: 10.7769,
    lng: 106.7029,
    phone: '028 3822 1111',
    website: 'https://example.org/anh-duong',
    hours: 'Thứ 2 – Thứ 7, 08:00 – 17:30',
    ageMin: 3,
    ageMax: 12,
    ageLabel: '3 – 12 tuổi',
    verification: 'verified',
    verifiedAt: '2026-11-08',
    source: 'Hồ sơ đăng ký hoạt động và xác nhận trực tiếp qua điện thoại',
    price: 'Can thiệp cá nhân: 350.000 – 500.000đ/buổi. Lượng giá ban đầu: 900.000đ.',
    description:
      'Trung tâm cung cấp lượng giá phát triển và các chương trình can thiệp sớm cho trẻ có nhu cầu đặc biệt, trong đó có trẻ ADHD. Đội ngũ làm việc theo hướng phối hợp chặt với gia đình.',
    services: [
      'Lượng giá phát triển',
      'Can thiệp giáo dục',
      'Ngôn ngữ trị liệu',
      'Kỹ năng xã hội',
      'Tư vấn phụ huynh',
    ],
    supportNeeds: ['ADHD', 'Chậm phát triển ngôn ngữ', 'Khó khăn học tập'],
    professionals: [
      {
        name: 'ThS. Nguyễn Thu Hà',
        role: 'Chuyên viên tâm lý giáo dục',
        note: 'Phụ trách lượng giá và xây dựng kế hoạch cá nhân',
      },
      {
        name: 'Võ Minh An',
        role: 'Giáo viên giáo dục đặc biệt',
        note: 'Can thiệp kỹ năng học tập và hành vi',
      },
    ],
    reviews: [
      {
        id: 'r-anh-duong-1',
        locationId: 'anh-duong',
        author: 'Phụ huynh ẩn danh',
        anonymous: true,
        date: '2026-11-20',
        overall: 4.8,
        metrics: {
          quality: 5,
          communication: 5,
          environment: 4,
          transparency: 4,
        },
        text: 'Cô giáo trao đổi rõ ràng sau mỗi buổi học và hướng dẫn cách áp dụng ở nhà. Con mình dần hợp tác hơn khi làm bài.',
        providerReply:
          'Cảm ơn anh/chị đã chia sẻ. Trung tâm sẽ tiếp tục cập nhật kế hoạch cá nhân cùng gia đình.',
      },
      {
        id: 'r-anh-duong-2',
        locationId: 'anh-duong',
        author: 'Chị Lan',
        date: '2026-10-12',
        overall: 4.6,
        metrics: {
          quality: 5,
          communication: 4,
          environment: 5,
          transparency: 4,
        },
        text: 'Không gian sáng sủa, có phòng chờ riêng cho phụ huynh. Chi phí được báo trước bằng văn bản.',
      },
    ],
  },
  {
    id: 'binh-an',
    name: 'Phòng khám Nhi khoa phát triển Bình An',
    categories: ['medical', 'assessment'],
    address: '245 Hoàng Văn Thụ, Phường 8',
    district: 'Phú Nhuận',
    lat: 10.7925,
    lng: 106.683,
    phone: '028 3845 2222',
    hours: 'Thứ 2 – Thứ 6, 08:00 – 19:00; Thứ 7, 08:00 – 12:00',
    ageMin: 0,
    ageMax: 18,
    ageLabel: '0 – 18 tuổi',
    verification: 'verified',
    verifiedAt: '2026-10-30',
    source: 'Giấy phép hoạt động khám bệnh, chữa bệnh còn hiệu lực',
    price: 'Khám và tư vấn: 300.000đ/lần. Lượng giá chuyên sâu: 1.200.000đ.',
    description:
      'Phòng khám có bác sĩ chuyên khoa nhi và tâm lý nhi khoa, tiếp nhận lượng giá và theo dõi trẻ có khó khăn về chú ý, hành vi và học tập.',
    services: [
      'Khám nhi khoa phát triển',
      'Lượng giá ADHD',
      'Tư vấn kế hoạch điều trị',
      'Theo dõi tái khám',
    ],
    supportNeeds: ['ADHD', 'Lo âu', 'Khó khăn ngôn ngữ'],
    professionals: [
      {
        name: 'BS. Trần Quốc Bảo',
        role: 'Bác sĩ chuyên khoa nhi',
        note: 'Kinh nghiệm 12 năm khám phát triển trẻ',
      },
      {
        name: 'BS. Lê Ngọc Trâm',
        role: 'Bác sĩ tâm lý nhi khoa',
      },
    ],
    reviews: [
      {
        id: 'r-binh-an-1',
        locationId: 'binh-an',
        author: 'Anh Minh',
        date: '2026-11-02',
        overall: 4.5,
        metrics: {
          quality: 5,
          communication: 4,
          environment: 4,
          transparency: 5,
        },
        text: 'Bác sĩ giải thích kỹ lựa chọn can thiệp và nói rõ đây không phải cách chữa khỏi. Thời gian chờ hơi lâu vào sáng cuối tuần.',
      },
    ],
  },
  {
    id: 'nang-mai',
    name: 'Trung tâm Lượng giá và Can thiệp sớm Nắng Mai',
    categories: ['assessment', 'special'],
    address: '102 Nguyễn Thị Thập, Phường Tân Phú',
    district: 'Quận 7',
    lat: 10.732,
    lng: 106.706,
    phone: '028 5412 3333',
    hours: 'Thứ 2 – Thứ 7, 08:00 – 17:00',
    ageMin: 2,
    ageMax: 8,
    ageLabel: '2 – 8 tuổi',
    verification: 'verified',
    verifiedAt: '2026-09-18',
    source: 'Xác nhận trực tiếp và bản mô tả chương trình công bố công khai',
    price: 'Lượng giá: 800.000đ. Can thiệp nhóm nhỏ: 280.000đ/buổi.',
    description:
      'Chuyên lượng giá toàn diện và can thiệp sớm cho trẻ mầm non, có lớp học nhóm nhỏ mô phỏng môi trường lớp học.',
    services: [
      'Lượng giá phát triển toàn diện',
      'Can thiệp sớm',
      'Ngôn ngữ trị liệu',
      'Chuẩn bị vào lớp 1',
    ],
    supportNeeds: ['Chậm phát triển', 'ADHD', 'Khó khăn vận động tinh'],
    professionals: [
      {
        name: 'ThS. Đặng Thùy Dương',
        role: 'Chuyên viên tâm lý',
      },
      {
        name: 'Nguyễn Phương Thảo',
        role: 'Chuyên viên ngôn ngữ trị liệu',
      },
    ],
    reviews: [
      {
        id: 'r-nang-mai-1',
        locationId: 'nang-mai',
        author: 'Phụ huynh ẩn danh',
        anonymous: true,
        date: '2026-11-15',
        overall: 4.7,
        metrics: {
          quality: 5,
          communication: 5,
          environment: 4,
          transparency: 5,
        },
        text: 'Buổi lượng giá được giải thích từng phần, không dùng nhiều thuật ngữ khó. Sau buổi có báo cáo tóm tắt để trao đổi với gia đình.',
      },
    ],
  },
  {
    id: 'nhidong-tamly',
    name: 'Khoa Tâm lý – Bệnh viện Nhi đồng',
    categories: ['medical'],
    address: '2 Lý Tự Trọng, Phường Bến Nghé',
    district: 'Quận 1',
    lat: 10.755,
    lng: 106.665,
    phone: '028 3829 4444',
    website: 'https://example.org/nhi-dong',
    hours: 'Thứ 2 – Thứ 6, 07:30 – 16:30',
    ageMin: 0,
    ageMax: 16,
    ageLabel: '0 – 16 tuổi',
    verification: 'verified',
    verifiedAt: '2026-12-01',
    source: 'Cổng thông tin chính thức của bệnh viện',
    price: 'Khám theo bảo hiểm y tế hoặc phí dịch vụ: 250.000đ – 450.000đ.',
    description:
      'Chuyên khoa tâm lý nhi tiếp nhận các vấn đề phát triển, hành vi, cảm xúc ở trẻ em. Có thể chỉ định lượng giá chuyên sâu khi cần.',
    services: [
      'Khám và hội chẩn tâm lý nhi',
      'Lượng giá tâm lý',
      'Tư vấn hành vi cho gia đình',
    ],
    supportNeeds: ['ADHD', 'Rối loạn lo âu', 'Khó khăn học tập'],
    professionals: [
      {
        name: 'PGS.TS. Hoàng Minh Đức',
        role: 'Trưởng khoa Tâm lý',
      },
      {
        name: 'ThS. Ngô Thanh Hương',
        role: 'Tâm lý lâm sàng',
      },
    ],
    reviews: [
      {
        id: 'r-nhidong-1',
        locationId: 'nhidong-tamly',
        author: 'Chị Hạnh',
        date: '2026-10-28',
        overall: 4.4,
        metrics: {
          quality: 5,
          communication: 4,
          environment: 4,
          transparency: 4,
        },
        text: 'Chuyên môn ổn định nhưng bệnh viện khá đông. Nên đặt lịch trước qua điện thoại.',
      },
    ],
  },
  {
    id: 'mam-xanh',
    name: 'Cơ sở giáo dục đặc biệt Mầm Xanh',
    categories: ['special'],
    address: '56 Đường số 6, Phường Linh Trung',
    district: 'Thủ Đức',
    lat: 10.81,
    lng: 106.73,
    phone: '028 3720 5555',
    hours: 'Thứ 2 – Thứ 6, 07:30 – 16:30',
    ageMin: 6,
    ageMax: 15,
    ageLabel: '6 – 15 tuổi',
    verification: 'unverified',
    verifiedAt: '',
    source: 'Do cộng đồng phụ huynh đề xuất, chưa được quản trị viên kiểm tra',
    price: 'Học phí tham khảo: 4.500.000đ – 6.000.000đ/tháng. Cần liên hệ để xác nhận.',
    description:
      'Lớp học bán trú dành cho trẻ cần hỗ trợ học tập và kỹ năng xã hội, có chương trình học cá nhân hóa.',
    services: [
      'Lớp học hòa nhập',
      'Rèn kỹ năng xã hội',
      'Hỗ trợ học tập cá nhân',
      'Hoạt động nhóm buổi chiều',
    ],
    supportNeeds: ['ADHD', 'Tự kỷ', 'Khó khăn học tập'],
    professionals: [
      {
        name: 'Nguyễn Bảo Châu',
        role: 'Hiệu trưởng',
      },
    ],
    reviews: [],
  },
  {
    id: 'huong-duong',
    name: 'Trung tâm Ngôn ngữ trị liệu Hướng Dương',
    categories: ['medical', 'assessment'],
    address: '78 Tôn Đản, Phường 15',
    district: 'Quận 4',
    lat: 10.742,
    lng: 106.72,
    phone: '028 3826 6666',
    hours: 'Thứ 2 – Thứ 7, 08:00 – 19:00',
    ageMin: 2,
    ageMax: 14,
    ageLabel: '2 – 14 tuổi',
    verification: 'outdated',
    verifiedAt: '2025-06-10',
    source: 'Thông tin kiểm tra lần gần nhất năm 2025, cần cập nhật lại',
    price: 'Ngôn ngữ trị liệu: 400.000đ/buổi. Lượng giá: 850.000đ.',
    description:
      'Trung tâm chuyên đánh giá và trị liệu ngôn ngữ – giao tiếp, phối hợp với gia đình và nhà trường.',
    services: [
      'Lượng giá ngôn ngữ',
      'Ngôn ngữ trị liệu',
      'Tư vấn giao tiếp cho gia đình',
    ],
    supportNeeds: ['Chậm phát triển ngôn ngữ', 'ADHD', 'Khó khăn giao tiếp'],
    professionals: [
      {
        name: 'ThS. Phạm Lan Anh',
        role: 'Chuyên viên ngôn ngữ trị liệu',
      },
    ],
    reviews: [
      {
        id: 'r-huong-duong-1',
        locationId: 'huong-duong',
        author: 'Phụ huynh ẩn danh',
        anonymous: true,
        date: '2026-08-21',
        overall: 4.2,
        metrics: {
          quality: 4,
          communication: 4,
          environment: 4,
          transparency: 5,
        },
        text: 'Con mình chủ động nói nhiều hơn sau vài tháng. Giá dễ tiếp cận, tuy nhiên cần hỏi lại lịch làm việc vì có thay đổi.',
      },
    ],
  },
  {
    id: 'tan-binh',
    name: 'Trung tâm Phát triển trẻ em Tân Bình',
    categories: ['assessment'],
    address: '120 Cộng Hòa, Phường 4',
    district: 'Tân Bình',
    lat: 10.801,
    lng: 106.652,
    phone: '028 3811 7777',
    hours: 'Thứ 2 – Thứ 6, 08:00 – 17:00; Thứ 7, 08:00 – 11:30',
    ageMin: 3,
    ageMax: 16,
    ageLabel: '3 – 16 tuổi',
    verification: 'verified',
    verifiedAt: '2026-11-25',
    source: 'Giấy phép hoạt động và xác nhận qua điện thoại',
    price: 'Lượng giá chuyên sâu: 1.000.000đ. Tư vấn kết quả: 300.000đ.',
    description:
      'Đơn vị lượng giá độc lập, cung cấp báo cáo chi tiết về nhận thức, hành vi và học tập để gia đình tham khảo khi tìm hỗ trợ.',
    services: [
      'Lượng giá nhận thức',
      'Lượng giá hành vi – chú ý',
      'Lượng giá học tập',
      'Tư vấn kết quả cho phụ huynh',
    ],
    supportNeeds: ['ADHD', 'Khó khăn học tập'],
    professionals: [
      {
        name: 'ThS. Trịnh Mai Linh',
        role: 'Chuyên viên tâm lý học đường',
      },
    ],
    reviews: [
      {
        id: 'r-tan-binh-1',
        locationId: 'tan-binh',
        author: 'Anh Tuấn',
        date: '2026-10-05',
        overall: 4.6,
        metrics: {
          quality: 5,
          communication: 4,
          environment: 4,
          transparency: 5,
        },
        text: 'Báo cáo lượng giá dễ đọc, có phần giải thích bằng ngôn ngữ thường ngày. Không thấy đưa ra lời hứa điều trị.',
      },
    ],
  },
  {
    id: 'sao-mai',
    name: 'Lớp học hòa nhập Sao Mai',
    categories: ['special', 'medical'],
    address: '33 Nơ Trang Long, Phường 7',
    district: 'Bình Thạnh',
    lat: 10.762,
    lng: 106.732,
    phone: '028 3510 8888',
    hours: 'Thứ 2 – Thứ 6, 07:45 – 16:45',
    ageMin: 4,
    ageMax: 11,
    ageLabel: '4 – 11 tuổi',
    verification: 'unverified',
    verifiedAt: '',
    source: 'Do phụ huynh gửi đề xuất, đang chờ quản trị viên xác minh',
    price: 'Học phí tham khảo: 5.000.000đ/tháng. Có hỗ trợ buổi chiều.',
    description:
      'Nhóm lớp hòa nhập quy mô nhỏ kết hợp giáo viên giáo dục đặc biệt và chuyên viên tham vấn tâm lý cho trẻ có khó khăn chú ý.',
    services: [
      'Lớp học hòa nhập quy mô nhỏ',
      'Tham vấn tâm lý học đường',
      'Rèn nếp sinh hoạt và tổ chức công việc',
    ],
    supportNeeds: ['ADHD', 'Khó khăn học tập', 'Khó khăn cảm xúc'],
    professionals: [
      {
        name: 'Nguyễn Thanh Mai',
        role: 'Giáo viên chủ nhiệm',
      },
    ],
    reviews: [],
  },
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
