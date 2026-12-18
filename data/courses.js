/*
 * Chương trình đào tạo ngành Luật (7380101) – Trường Đại học Sài Gòn, chu kỳ 2024–2028.
 * Nguồn: "Luat_MoTa_CTDT_2428.pdf", mục 15 – Bảng 11. Kế hoạch giảng dạy ngành Luật (trang in 36–41).
 *
 * Trường dữ liệu của mỗi học phần:
 *   code     – mã học phần
 *   name     – tên học phần
 *   credits  – số tín chỉ
 *   semester – học kỳ thực hiện dự kiến (1–10)
 *   prereq   – mã học phần học trước
 *
 * Trường dữ liệu của mỗi nhóm:
 *   type     – "required" (bắt buộc) | "elective" (tự chọn, cần đủ `minCredits`) | "alternative"
 *              (chọn 1 trong các phương án, ví dụ Khóa luận hoặc học phần thay thế)
 *   gpa      – có tính vào GPA tích lũy hay không (GDTC & GDQP-AN không tính)
 */
window.PROGRAM = {
  university: "Trường Đại học Sài Gòn",
  major: "Luật",
  majorCode: "7380101",
  cohort: "2024–2028",
  totalCredits: 125,
  source: "https://daotao.sgu.edu.vn/index.php/van-ban/chuong-trinh-dao-tao/chuong-trinh-dao-tao-chu-ky-2024-2028",
  blocks: [
    {
      id: "GDDC",
      name: "I. Khối kiến thức giáo dục đại cương (không tính GDTC & GDQP-AN)",
      credits: 22,
      groups: [
        {
          id: "GDDC_BB", name: "Các học phần bắt buộc", type: "required", gpa: true,
          courses: [
            { code: "861301", name: "Triết học Mác - Lênin", credits: 3, semester: 1, prereq: [] },
            { code: "861302", name: "Kinh tế chính trị Mác - Lênin", credits: 2, semester: 2, prereq: ["861301"] },
            { code: "861303", name: "Chủ nghĩa xã hội khoa học", credits: 2, semester: 3, prereq: ["861302"] },
            { code: "861304", name: "Tư tưởng Hồ Chí Minh", credits: 2, semester: 6, prereq: ["861303"] },
            { code: "861305", name: "Lịch sử Đảng Cộng sản Việt Nam", credits: 2, semester: 7, prereq: ["861303"] },
            { code: "866401", name: "Tiếng Anh 1", credits: 3, semester: 4, prereq: [], note: "Thi xếp lớp theo quy định" },
            { code: "866402", name: "Tiếng Anh 2", credits: 3, semester: 5, prereq: ["866401"] },
            { code: "866403", name: "Tiếng Anh 3", credits: 3, semester: 6, prereq: ["866402"] }
          ]
        },
        {
          id: "GDDC_TC1", name: "Các học phần tự chọn 1 (chọn 2/4 TC)", type: "elective", minCredits: 2, gpa: true,
          courses: [
            { code: "843501", name: "Tâm lý học pháp lý", credits: 2, semester: 1, prereq: [] },
            { code: "865007", name: "Đại cương xã hội học", credits: 2, semester: 1, prereq: [] }
          ]
        },
        {
          id: "GDQP_GDTC", name: "Giáo dục quốc phòng – an ninh & Giáo dục thể chất (bắt buộc, không tính GPA)", type: "required", gpa: false,
          courses: [
            { code: "862406", name: "Giáo dục quốc phòng và an ninh I", credits: 3, semester: 2, prereq: [] },
            { code: "862407", name: "Giáo dục quốc phòng và an ninh II", credits: 2, semester: 3, prereq: ["862406"] },
            { code: "862408", name: "Giáo dục quốc phòng và an ninh III", credits: 2, semester: 4, prereq: ["862407"] },
            { code: "862409", name: "Giáo dục quốc phòng và an ninh IV", credits: 4, semester: 5, prereq: ["862408"] },
            { code: "862101", name: "Giáo dục thể chất (I)", credits: 1, semester: 1, prereq: [] }
          ]
        },
        {
          id: "GDTC_TC2", name: "Các học phần tự chọn 2 – Giáo dục thể chất (chọn 2/10 TC, không tính GPA)", type: "elective", minCredits: 2, gpa: false,
          courses: [
            { code: "BOBA11", name: "Bóng bàn 1", credits: 1, semester: 2, prereq: ["862101"] },
            { code: "BODA11", name: "Bóng đá 1", credits: 1, semester: 2, prereq: ["862101"] },
            { code: "BOCH11", name: "Bóng chuyền 1", credits: 1, semester: 2, prereq: ["862101"] },
            { code: "BORO11", name: "Bóng rổ 1", credits: 1, semester: 2, prereq: ["862101"] },
            { code: "CALO11", name: "Cầu lông 1", credits: 1, semester: 2, prereq: ["862101"] },
            { code: "BOBA12", name: "Bóng bàn 2", credits: 1, semester: 3, prereq: ["862101"] },
            { code: "BODA12", name: "Bóng đá 2", credits: 1, semester: 3, prereq: ["862101"] },
            { code: "BOCH12", name: "Bóng chuyền 2", credits: 1, semester: 3, prereq: ["862101"] },
            { code: "BORO12", name: "Bóng rổ 2", credits: 1, semester: 3, prereq: ["862101"] },
            { code: "CALO12", name: "Cầu lông 2", credits: 1, semester: 3, prereq: ["862101"] }
          ]
        }
      ]
    },
    {
      id: "CSN",
      name: "II.1. Kiến thức cơ sở của ngành",
      credits: 21,
      groups: [
        {
          id: "CSN_BB", name: "Các học phần bắt buộc (17 TC)", type: "required", gpa: true,
          courses: [
            { code: "865005", name: "Logic học", credits: 2, semester: 1, prereq: [] },
            { code: "843070", name: "Luật Hiến pháp", credits: 3, semester: 2, prereq: ["843069"] },
            { code: "843502", name: "Phương pháp nghiên cứu khoa học ngành Luật", credits: 3, semester: 1, prereq: [] },
            { code: "843069", name: "Lý luận chung về nhà nước và pháp luật", credits: 4, semester: 1, prereq: [] },
            { code: "843503", name: "Lịch sử nhà nước và pháp luật Việt Nam và thế giới", credits: 3, semester: 2, prereq: ["843069"] },
            { code: "843504", name: "Kỹ thuật xây dựng văn bản pháp luật", credits: 2, semester: 3, prereq: ["843403"] }
          ]
        },
        {
          id: "CSN_TC", name: "Các học phần tự chọn (chọn 4/14 TC)", type: "elective", minCredits: 4, gpa: true,
          courses: [
            { code: "843067", name: "Pháp luật về thanh tra", credits: 2, semester: 5, prereq: ["843404"] },
            { code: "843505", name: "Kỹ năng soạn thảo văn bản hành chính thông dụng", credits: 2, semester: 4, prereq: ["843504"] },
            { code: "843412", name: "Tội phạm học", credits: 2, semester: 6, prereq: ["843032"] },
            { code: "843401", name: "Nghề luật và phương pháp học luật", credits: 2, semester: 4, prereq: [] },
            { code: "843302", name: "Lý luận và pháp luật về quyền con người", credits: 2, semester: 4, prereq: ["843069"] },
            { code: "843419", name: "Kỹ năng nghiên cứu hồ sơ vụ án hình sự", credits: 2, semester: 6, prereq: ["843033"] },
            { code: "843051", name: "Luật Hiến pháp nước ngoài", credits: 2, semester: 4, prereq: ["843070"] }
          ]
        }
      ]
    },
    {
      id: "NGANH",
      name: "II.2. Kiến thức ngành",
      credits: 82,
      groups: [
        {
          id: "NGANH_BB", name: "Các học phần bắt buộc (66 TC + 6 TC tốt nghiệp)", type: "required", gpa: true,
          courses: [
            { code: "843403", name: "Luật Hành chính 1", credits: 3, semester: 2, prereq: ["843069"] },
            { code: "843404", name: "Luật Hành chính 2", credits: 2, semester: 4, prereq: ["843403"] },
            { code: "843506", name: "Luật Tố tụng hành chính", credits: 2, semester: 5, prereq: ["843404"] },
            { code: "843032", name: "Luật Hình sự 1 - Phần chung", credits: 3, semester: 4, prereq: ["843069"] },
            { code: "843033", name: "Luật Hình sự 2 - Phần các tội phạm", credits: 3, semester: 5, prereq: ["843032"] },
            { code: "843034", name: "Luật Tố tụng hình sự", credits: 3, semester: 7, prereq: ["843033"] },
            { code: "843405", name: "Luật Dân sự 1 - Những vấn đề chung của pháp luật dân sự", credits: 3, semester: 2, prereq: ["843070"] },
            { code: "843406", name: "Luật Dân sự 2 - Tài sản, sở hữu và thừa kế tài sản", credits: 3, semester: 3, prereq: ["843405"] },
            { code: "843407", name: "Luật Dân sự 3 - Nghĩa vụ và hợp đồng, trách nhiệm bồi thường thiệt hại ngoài hợp đồng", credits: 3, semester: 4, prereq: ["843406"] },
            { code: "843507", name: "Luật Hôn nhân và gia đình", credits: 2, semester: 5, prereq: ["843405"] },
            { code: "843307", name: "Luật Thương mại 1", credits: 3, semester: 4, prereq: ["843069"] },
            { code: "843481", name: "Luật Thương mại 2", credits: 3, semester: 7, prereq: ["843307"] },
            { code: "843043", name: "Luật Lao động", credits: 3, semester: 5, prereq: ["843069"] },
            { code: "843038", name: "Luật Đất đai", credits: 3, semester: 7, prereq: ["843406", "843404"] },
            { code: "843410", name: "Luật Sở hữu trí tuệ", credits: 3, semester: 7, prereq: ["843407"] },
            { code: "844053", name: "Luật Thương mại quốc tế", credits: 3, semester: 9, prereq: ["843310"] },
            { code: "843411", name: "Công pháp quốc tế", credits: 3, semester: 6, prereq: ["843070", "843503"] },
            { code: "843310", name: "Tư pháp quốc tế", credits: 3, semester: 8, prereq: ["843407", "843507", "843307"] },
            { code: "843309", name: "Luật Tố tụng dân sự", credits: 3, semester: 8, prereq: ["843407", "843507"] },
            { code: "843482", name: "Pháp luật về thuế", credits: 3, semester: 8, prereq: ["843307"] },
            { code: "843416", name: "Pháp luật về môi trường", credits: 3, semester: 7, prereq: ["843404"] },
            { code: "843301", name: "Luật Tài chính - Ngân hàng", credits: 3, semester: 8, prereq: ["843307"] },
            { code: "843598", name: "Thực tập tốt nghiệp", credits: 3, semester: 10, prereq: [] }
          ]
        },
        {
          id: "NGANH_TN", name: "Tốt nghiệp: Khóa luận (6 TC) hoặc học phần thay thế (6 TC)", type: "alternative", minCredits: 6, gpa: true,
          options: [
            {
              id: "KLTN", name: "Làm Khóa luận tốt nghiệp",
              courses: [
                { code: "843599", name: "Khóa luận tốt nghiệp", credits: 6, semester: 10, prereq: [] }
              ]
            },
            {
              id: "THAY_THE", name: "Học các học phần thay thế Khóa luận",
              courses: [
                { code: "843417", name: "Kỹ năng xác lập, thực hiện và giải quyết tranh chấp hợp đồng", credits: 2, semester: 10, prereq: ["843407"] },
                { code: "843508", name: "Pháp luật về khiếu nại và tố cáo", credits: 2, semester: 10, prereq: ["843407"] },
                { code: "843509", name: "Pháp luật về hợp đồng thương mại quốc tế", credits: 2, semester: 10, prereq: ["843310"] }
              ]
            }
          ]
        },
        {
          id: "NGANH_TC", name: "Các học phần tự chọn (chọn 10/17 TC)", type: "elective", minCredits: 10, gpa: true,
          courses: [
            { code: "843056", name: "Pháp luật về công chứng, chứng thực", credits: 2, semester: 6, prereq: ["843404", "843407"] },
            { code: "843414", name: "Kỹ năng hòa giải ngoài tố tụng", credits: 2, semester: 9, prereq: ["843309"] },
            { code: "843049", name: "Pháp luật về an sinh xã hội", credits: 2, semester: 6, prereq: ["843043"] },
            { code: "843052", name: "Pháp luật về thi hành án dân sự", credits: 2, semester: 9, prereq: ["843309"] },
            { code: "843510", name: "Pháp luật về nhà ở và kinh doanh bất động sản", credits: 2, semester: 8, prereq: ["843406", "843038", "843481"] },
            { code: "843421", name: "Luật học so sánh", credits: 3, semester: 5, prereq: ["843407", "843307"] },
            { code: "843418", name: "Kỹ năng tham gia giải quyết vụ án hành chính", credits: 2, semester: 6, prereq: ["843506"] },
            { code: "845064", name: "Kỹ năng giải quyết tranh chấp trong kinh doanh", credits: 2, semester: 9, prereq: ["843309"] }
          ]
        }
      ]
    }
  ]
};

/*
 * Thang điểm quy đổi theo Quyết định sửa đổi, bổ sung điểm a, d khoản 3 Điều 9
 * và khoản 2 Điều 10 (áp dụng đối với các khóa tuyển sinh từ năm 2025 trở đi).
 */
window.GRADE_SCALE = [
  { min: 8.5, max: 10.0, letter: "A",  gpa: 4.0, rank: "Giỏi" },
  { min: 7.8, max: 8.4,  letter: "B+", gpa: 3.5, rank: "Khá giỏi" },
  { min: 7.0, max: 7.7,  letter: "B",  gpa: 3.0, rank: "Khá" },
  { min: 6.3, max: 6.9,  letter: "C+", gpa: 2.5, rank: "Trung bình khá" },
  { min: 5.5, max: 6.2,  letter: "C",  gpa: 2.0, rank: "Trung bình" },
  { min: 4.8, max: 5.4,  letter: "D+", gpa: 1.5, rank: "Trung bình yếu" },
  { min: 4.0, max: 4.7,  letter: "D",  gpa: 1.0, rank: "Yếu" },
  { min: 0.0, max: 3.9,  letter: "F",  gpa: 0.0, rank: "Kém (không đạt)" }
];

window.SPECIAL_GRADES = [
  { letter: "M", creditCounted: true,  desc: "Điểm học phần được miễn học và công nhận tín chỉ (không tính GPA)" },
  { letter: "H", creditCounted: false, desc: "Điểm chưa hoàn thiện do được phép hoãn thi, kiểm tra (không tính GPA)" },
  { letter: "X", creditCounted: false, desc: "Điểm chưa hoàn thiện do chưa đủ dữ liệu (không tính GPA)" },
  { letter: "R", creditCounted: false, desc: "Điểm học phần do sinh viên rút học phần (không tính GPA)" }
];
