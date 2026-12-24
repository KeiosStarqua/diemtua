export type ArticleKind = 'research' | 'guidance' | 'experience'

export const ARTICLE_KINDS: Record<
  ArticleKind,
  { label: string; note: string }
> = {
  research: {
    label: 'Nghiên cứu khoa học',
    note: 'Tóm tắt từ nghiên cứu đã công bố; không phải lời khuyên điều trị cá nhân.',
  },
  guidance: {
    label: 'Hướng dẫn chuyên môn',
    note: 'Hướng dẫn thực hành phổ biến, nên trao đổi thêm với chuyên gia.',
  },
  experience: {
    label: 'Trải nghiệm cá nhân',
    note: 'Chia sẻ của một gia đình, không đại diện cho mọi trẻ.',
  },
}

export type KnowledgeCategory =
  | 'Tìm hiểu ADHD'
  | 'Nghiên cứu khoa học'
  | 'Hướng dẫn phụ huynh'
  | 'Thư viện tài liệu'

export const KNOWLEDGE_CATEGORIES: KnowledgeCategory[] = [
  'Tìm hiểu ADHD',
  'Nghiên cứu khoa học',
  'Hướng dẫn phụ huynh',
  'Thư viện tài liệu',
]

export type Article = {
  slug: string
  kind: ArticleKind
  category: KnowledgeCategory
  title: string
  summary: string
  author: string
  reviewer?: string
  publishedAt: string
  updatedAt: string
  readMinutes: number
  references: string[]
  sections: { heading: string; paragraphs?: string[]; bullets?: string[] }[]
}

export const ARTICLES: Article[] = [
  {
    slug: 'hieu-adhd-o-tre',
    kind: 'guidance',
    category: 'Tìm hiểu ADHD',
    title: 'Hiểu ADHD ở trẻ: chú ý, hiếu động và xung động',
    summary:
      'ADHD ảnh hưởng đến khả năng duy trì chú ý, kiểm soát hành vi và sắp xếp công việc. Bài viết giải thích các thuật ngữ thường gặp bằng ngôn ngữ dễ hiểu.',
    author: 'Nhóm biên tập Đồng Hành',
    reviewer: 'ThS. Nguyễn Thu Hà, Chuyên viên tâm lý giáo dục',
    publishedAt: '2026-09-10',
    updatedAt: '2026-11-18',
    readMinutes: 6,
    references: [
      'Thư viện Y học Quốc gia Hoa Kỳ (MedlinePlus): ADHD — Thông tin dành cho phụ huynh.',
      'Viện Sức khỏe Tâm thần Quốc gia Hoa Kỳ (NIMH): Attention-Deficit/Hyperactivity Disorder.',
      'Hướng dẫn chẩn đoán và thống kê rối loạn tâm thần (DSM-5-TR), mục ADHD.',
    ],
    sections: [
      {
        heading: 'ADHD là gì?',
        paragraphs: [
          'ADHD (rối loạn tăng động giảm chú ý) là một dạng khác biệt trong cách não điều hòa chú ý và kiểm soát hành vi. Đây không phải do cha mẹ nuôi dạy chưa tốt, và trẻ cũng không “cố tình” làm sai.',
          'Biểu hiện có thể khác nhau nhiều giữa các trẻ: có trẻ nổi bật với vận động liên tục, có trẻ chủ yếu gặp khó khăn trong việc duy trì chú ý và tổ chức công việc.',
        ],
      },
      {
        heading: 'Ba nhóm biểu hiện thường được nhắc đến',
        bullets: [
          'Giảm chú ý: dễ bị phân tâm, quên việc, khó hoàn thành bài tập dù đã hiểu.',
          'Hiếu động: thường xuyên đứng ngồi không yên, nói nhiều, khó giữ yên trong lớp.',
          'Xung động: hành động trước khi suy nghĩ, khó chờ đến lượt, thường ngắt lời.',
        ],
        paragraphs: [
          'Không phải mọi đứa trẻ hiếu động hay mất tập trung đều có ADHD. Chuyên gia cần đánh giá nhiều nguồn thông tin và tình huống khác nhau trước khi đưa ra kết luận.',
        ],
      },
      {
        heading: 'Điều gì giúp ích?',
        paragraphs: [
          'Nhiều trẻ được hỗ trợ tốt khi có sự phối hợp giữa gia đình, nhà trường và chuyên gia: cấu trúc rõ ràng, chia nhỏ công việc, khen ngợi hành vi tích cực và điều chỉnh môi trường học tập. Một số trẻ có thể cần thêm can thiệp chuyên môn tùy hoàn cảnh.',
          'Thông tin trên trang này mang tính giáo dục, không thay thế đánh giá cá nhân của chuyên gia.',
        ],
      },
    ],
  },
  {
    slug: 'bang-chung-ve-can-thiep-hanh-vi',
    kind: 'research',
    category: 'Nghiên cứu khoa học',
    title: 'Bằng chứng hiện nay về can thiệp hành vi cho trẻ ADHD',
    summary:
      'Tổng quan ngắn gọn về các nhóm can thiệp tâm lý – hành vi và mức độ bằng chứng, cùng những giới hạn cần lưu ý.',
    author: 'Nhóm nghiên cứu Đồng Hành',
    reviewer: 'BS. Lê Ngọc Trâm, Bác sĩ tâm lý nhi khoa',
    publishedAt: '2026-10-02',
    updatedAt: '2026-11-30',
    readMinutes: 8,
    references: [
      'Cochrane Database of Systematic Reviews: Behavioural interventions for ADHD (tổng quan cập nhật gần nhất).',
      'American Academy of Pediatrics: Clinical Practice Guideline for the Diagnosis and Treatment of ADHD in Children and Adolescents.',
      'European ADHD Guidelines Group: tổng quan hướng dẫn thực hành.',
    ],
    sections: [
      {
        heading: 'Can thiệp hành vi được nghiên cứu theo hướng nào?',
        paragraphs: [
          'Các nghiên cứu thường đánh giá những chương trình dạy phụ huynh cách phản hồi nhất quán, kỹ thuật tổ chức học tập và can thiệp tại trường. Bằng chứng chung cho thấy các chương trình này có thể cải thiện hành vi trong gia đình và lớp học, với mức hiệu quả khác nhau giữa các trẻ.',
          'Đây là tóm tắt khoa học, không phải khẳng định một phương pháp cụ thể sẽ hiệu quả với từng trẻ.',
        ],
      },
      {
        heading: 'Điều cần thận trọng khi đọc kết quả nghiên cứu',
        bullets: [
          'Nhiều nghiên cứu có cỡ mẫu nhỏ hoặc thời gian theo dõi ngắn.',
          'Kết quả đo bằng thang đánh giá hoặc quan sát hành vi, không phải “chỉ số” cố định của trẻ.',
          'Quảng cáo “chữa khỏi ADHD” không phản ánh cách hiểu khoa học hiện nay.',
        ],
      },
      {
        heading: 'Cách dùng thông tin nghiên cứu',
        paragraphs: [
          'Khi trao đổi với chuyên gia, phụ huynh có thể hỏi rõ: phương pháp dựa trên bằng chứng nào, cách đánh giá tiến bộ ra sao và khi nào nên xem xét lại kế hoạch.',
        ],
      },
    ],
  },
  {
    slug: 'chuan-bi-buoi-luong-gia-dau-tien',
    kind: 'guidance',
    category: 'Hướng dẫn phụ huynh',
    title: 'Chuẩn bị cho buổi lượng giá đầu tiên của con',
    summary:
      'Những việc phụ huynh có thể làm trước, trong và sau buổi lượng giá để giảm lo lắng và hiểu rõ kết quả.',
    author: 'Nhóm biên tập Đồng Hành',
    reviewer: 'ThS. Trịnh Mai Linh, Chuyên viên tâm lý học đường',
    publishedAt: '2026-08-22',
    updatedAt: '2026-11-05',
    readMinutes: 5,
    references: [
      'Bộ Y tế Việt Nam: tài liệu truyền thông về phát triển trẻ em.',
      'Hướng dẫn của Hiệp hội Tâm lý Hoa Kỳ về đánh giá tâm lý cho trẻ em.',
    ],
    sections: [
      {
        heading: 'Trước buổi hẹn',
        bullets: [
          'Ghi lại 2–3 tình huống cụ thể ở nhà hoặc ở trường khiến bạn quan tâm, kèm thời điểm và điều gì đã thử.',
          'Mang theo sổ tiêm chủng, học bạ hoặc nhận xét của giáo viên nếu có — chỉ những gì bạn thấy cần thiết.',
          'Hỏi trước cơ sở về thời lượng buổi, chi phí và ai sẽ là người thực hiện.',
        ],
        paragraphs: [
          'Bạn không cần chuẩn bị hồ sơ chẩn đoán hay dữ liệu sức khỏe để tìm kiếm hoặc sử dụng bản đồ. Chỉ chia sẻ thông tin bạn thấy thoải mái.',
        ],
      },
      {
        heading: 'Trong và sau buổi lượng giá',
        bullets: [
          'Hỏi rõ mục đích từng bài đánh giá và cách diễn giải kết quả.',
          'Yêu cầu giải thích các thuật ngữ chuyên môn bằng ngôn ngữ thường ngày.',
          'Xin bản tóm tắt bằng văn bản và hỏi bước tiếp theo nếu cần.',
        ],
      },
    ],
  },
  {
    slug: 'chia-se-cua-mot-nguoi-me',
    kind: 'experience',
    category: 'Thư viện tài liệu',
    title: 'Một năm đồng hành cùng con: chia sẻ của một người mẹ',
    summary:
      'Trải nghiệm cá nhân về việc tìm thông tin, chọn nơi hỗ trợ và giữ kỳ vọng thực tế. Đây là chia sẻ cá nhân, không phải hướng dẫn điều trị.',
    author: 'Chị H. (phụ huynh chia sẻ, tên viết tắt theo yêu cầu)',
    publishedAt: '2026-07-14',
    updatedAt: '2026-07-14',
    readMinutes: 4,
    references: [],
    sections: [
      {
        heading: 'Bắt đầu từ việc ghi lại',
        paragraphs: [
          'Lúc đầu mình chỉ nhớ những ngày khó khăn. Sau khi ghi lại vài tuần, mình thấy có những thời điểm con hợp tác tốt hơn và những yếu tố môi trường ảnh hưởng rõ rệt.',
          'Mình học được rằng hỏi cơ sở về cách họ đánh giá tiến bộ quan trọng hơn là tìm một nơi hứa “khỏi hẳn”.',
        ],
      },
      {
        heading: 'Điều mình muốn nói với phụ huynh khác',
        bullets: [
          'Bạn có thể hỏi nhiều cơ sở trước khi quyết định.',
          'Đổi phương pháp không phải là thất bại.',
          'Giữ thông tin của con riêng tư khi không cần thiết.',
        ],
      },
    ],
  },
  {
    slug: 'thuat-ngu-thuong-gap',
    kind: 'guidance',
    category: 'Tìm hiểu ADHD',
    title: 'Giải thích một số thuật ngữ thường gặp khi tìm hỗ trợ',
    summary:
      'Lượng giá, can thiệp sớm, ngôn ngữ trị liệu, kế hoạch giáo dục cá nhân — mỗi thuật ngữ được giải thích ngắn gọn.',
    author: 'Nhóm biên tập Đồng Hành',
    reviewer: 'ThS. Đặng Thùy Dương, Chuyên viên tâm lý',
    publishedAt: '2026-09-25',
    updatedAt: '2026-11-20',
    readMinutes: 5,
    references: [
      'Từ điển Y khoa của Viện Y học Quốc gia Hoa Kỳ (từ điển ung thư và y học, bản tiếng Anh).',
      'Tài liệu tập huấn giáo dục hòa nhập dành cho giáo viên (tham khảo cách dùng thuật ngữ phổ thông).',
    ],
    sections: [
      {
        heading: 'Các thuật ngữ cần biết',
        bullets: [
          'Lượng giá: quá trình thu thập thông tin để hiểu điểm mạnh và khó khăn của trẻ, không chỉ để “dán nhãn”.',
          'Can thiệp sớm: hỗ trợ được bắt đầu khi trẻ còn nhỏ, tập trung vào kỹ năng cần thiết cho sinh hoạt và học tập.',
          'Ngôn ngữ trị liệu: hỗ trợ trình bày ý muốn, hiểu lời nói và giao tiếp trong tình huống hằng ngày.',
          'Kế hoạch cá nhân: văn bản mô tả mục tiêu và cách hỗ trợ, cần được xem xét lại định kỳ.',
        ],
      },
      {
        heading: 'Hỏi lại khi chưa rõ',
        paragraphs: [
          'Bạn có quyền đề nghị chuyên gia giải thích bằng ngôn ngữ thường ngày hoặc đưa ví dụ cụ thể. Một cơ sở hợp tác tốt sẽ sẵn lòng làm điều này.',
        ],
      },
    ],
  },
]

export function findArticle(slug: string): Article | undefined {
  return ARTICLES.find((article) => article.slug === slug)
}
