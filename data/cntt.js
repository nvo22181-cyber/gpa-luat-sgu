/*
 * Chương trình đào tạo ngành Công nghệ thông tin (7480201) – Trường Đại học Sài Gòn, chu kỳ 2024–2028.
 * Cập nhật Khối kiến thức chuyên ngành theo Quyết định số 1927/QĐ-ĐHSG ngày 02/07/2026
 * (không thực hiện phân chuyên ngành; áp dụng cho khóa tuyển sinh năm 2024 và năm 2025).
 */
(function () {
  const luat = window.PROGRAM;
  if (luat) {
    luat.id = "luat";
    luat.shortName = "Luật";
    luat.storeKey = "gpa-luat-sgu-2428";
    luat.exportFile = "diem-luat-sgu.json";
    luat.footerSource = "Bảng 11 – Kế hoạch giảng dạy ngành Luật, Mô tả CTĐT chu kỳ 2024–2028";
  }

  const cntt = {
    id: "cntt",
    university: "Trường Đại học Sài Gòn",
    major: "Công nghệ thông tin",
    shortName: "CNTT",
    majorCode: "7480201",
    cohort: "2024–2028",
    totalCredits: 155,
    storeKey: "gpa-cntt-sgu-2428",
    exportFile: "diem-cntt-sgu.json",
    source: "https://daotao.sgu.edu.vn/index.php/van-ban/chuong-trinh-dao-tao/chuong-trinh-dao-tao-chu-ky-2024-2028",
    footerSource: "Kế hoạch dạy học ngành Công nghệ thông tin (CTĐT 2024–2028) & QĐ 1927/QĐ-ĐHSG ngày 02/07/2026 (bỏ phân chuyên ngành, áp dụng K2024–2025)",
    blocks: [
      {
        id: "GDDC",
        name: "I. Khối kiến thức giáo dục đại cương (không tính GDTC & GDQP-AN)",
        credits: 22,
        groups: [
          {
            id: "GDDC_BB", name: "Các học phần bắt buộc (22 TC)", type: "required", gpa: true,
            courses: [
              { code: "861301", name: "Triết học Mác - Lênin", credits: 3, semester: 2, prereq: [] },
              { code: "861302", name: "Kinh tế chính trị Mác - Lênin", credits: 2, semester: 3, prereq: ["861301"] },
              { code: "861303", name: "Chủ nghĩa xã hội khoa học", credits: 2, semester: 4, prereq: ["861302"] },
              { code: "861304", name: "Tư tưởng Hồ Chí Minh", credits: 2, semester: 5, prereq: ["861303"] },
              { code: "861305", name: "Lịch sử Đảng Cộng sản Việt Nam", credits: 2, semester: 6, prereq: ["861303"] },
              { code: "866401", name: "Tiếng Anh 1", credits: 3, semester: 2, prereq: [], note: "Đạt KSTA theo quy định" },
              { code: "866402", name: "Tiếng Anh 2", credits: 3, semester: 3, prereq: ["866401"] },
              { code: "866403", name: "Tiếng Anh 3", credits: 3, semester: 4, prereq: ["866402"] },
              { code: "865006", name: "Pháp luật đại cương", credits: 2, semester: 6, prereq: [] }
            ]
          },
          {
            id: "GDQP_GDTC", name: "Giáo dục quốc phòng – an ninh & Giáo dục thể chất (bắt buộc, không tính GPA)", type: "required", gpa: false,
            courses: [
              { code: "862406", name: "Giáo dục quốc phòng và an ninh I", credits: 3, semester: 4, prereq: [] },
              { code: "862407", name: "Giáo dục quốc phòng và an ninh II", credits: 2, semester: 5, prereq: ["862406"] },
              { code: "862408", name: "Giáo dục quốc phòng và an ninh III", credits: 2, semester: 7, prereq: ["862407"] },
              { code: "862409", name: "Giáo dục quốc phòng và an ninh IV", credits: 4, semester: 10, prereq: ["862408"] },
              { code: "862101", name: "Giáo dục thể chất (I)", credits: 1, semester: 4, prereq: [] }
            ]
          },
          {
            id: "GDTC_TC", name: "Giáo dục thể chất tự chọn (chọn 2/10 TC, không tính GPA)", type: "elective", minCredits: 2, gpa: false,
            courses: [
              { code: "BOBA11", name: "Bóng bàn 1", credits: 1, semester: 5, prereq: ["862101"] },
              { code: "BODA11", name: "Bóng đá 1", credits: 1, semester: 5, prereq: ["862101"] },
              { code: "BOCH11", name: "Bóng chuyền 1", credits: 1, semester: 5, prereq: ["862101"] },
              { code: "BORO11", name: "Bóng rổ 1", credits: 1, semester: 5, prereq: ["862101"] },
              { code: "CALO11", name: "Cầu lông 1", credits: 1, semester: 5, prereq: ["862101"] },
              { code: "BOBA12", name: "Bóng bàn 2", credits: 1, semester: 6, prereq: ["862101"] },
              { code: "BODA12", name: "Bóng đá 2", credits: 1, semester: 6, prereq: ["862101"] },
              { code: "BOCH12", name: "Bóng chuyền 2", credits: 1, semester: 6, prereq: ["862101"] },
              { code: "BORO12", name: "Bóng rổ 2", credits: 1, semester: 6, prereq: ["862101"] },
              { code: "CALO12", name: "Cầu lông 2", credits: 1, semester: 6, prereq: ["862101"] }
            ]
          }
        ]
      },
      {
        id: "CSN_NGANH",
        name: "II.1. Kiến thức cơ sở ngành & Kiến thức ngành",
        credits: 92,
        groups: [
          {
            id: "CSN_BB", name: "Các học phần bắt buộc (76 TC)", type: "required", gpa: true,
            courses: [
              { code: "864007", name: "Đại số tuyến tính", credits: 3, semester: 1, prereq: [] },
              { code: "841302", name: "Cơ sở lập trình", credits: 4, semester: 1, prereq: [] },
              { code: "841021", name: "Kiến trúc máy tính", credits: 3, semester: 1, prereq: [] },
              { code: "841403", name: "Cấu trúc rời rạc", credits: 4, semester: 1, prereq: [] },
              { code: "841501", name: "Nhập môn công nghệ thông tin và truyền thông", credits: 3, semester: 1, prereq: [] },
              { code: "864508", name: "Xác suất thống kê", credits: 3, semester: 2, prereq: [] },
              { code: "864005", name: "Giải tích 1", credits: 3, semester: 2, prereq: [] },
              { code: "841303", name: "Kỹ thuật lập trình", credits: 4, semester: 2, prereq: ["841302"] },
              { code: "841108", name: "Cấu trúc dữ liệu và giải thuật", credits: 4, semester: 2, prereq: ["841302"] },
              { code: "841404", name: "Mạng máy tính", credits: 3, semester: 2, prereq: [] },
              { code: "864006", name: "Giải tích 2", credits: 3, semester: 3, prereq: ["864005"] },
              { code: "841022", name: "Hệ điều hành", credits: 3, semester: 3, prereq: ["841021"] },
              { code: "841109", name: "Cơ sở dữ liệu", credits: 4, semester: 3, prereq: [] },
              { code: "841044", name: "Phương pháp lập trình hướng đối tượng", credits: 4, semester: 4, prereq: ["841302"] },
              { code: "872518", name: "Lý thuyết đồ thị", credits: 4, semester: 4, prereq: ["841108"] },
              { code: "841110", name: "Cơ sở trí tuệ nhân tạo", credits: 4, semester: 5, prereq: [] },
              { code: "841048", name: "Phân tích thiết kế hệ thống thông tin", credits: 4, semester: 5, prereq: ["841109"] },
              { code: "841047", name: "Công nghệ phần mềm", credits: 4, semester: 7, prereq: [] },
              { code: "841504", name: "Thiết kế và phân tích giải thuật", credits: 4, semester: 8, prereq: [] },
              { code: "841598", name: "Thực tập tốt nghiệp", credits: 8, semester: 9, prereq: [] }
            ]
          },
          {
            id: "NGANH_TC", name: "Các học phần tự chọn kiến thức ngành (chọn tối thiểu 16/30 TC)", type: "elective", minCredits: 16, gpa: true,
            courses: [
              { code: "841058", name: "Hệ điều hành mã nguồn mở", credits: 3, semester: 4, prereq: [] },
              { code: "841324", name: "Phương pháp luận nghiên cứu khoa học", credits: 2, semester: 4, prereq: [] },
              { code: "841415", name: "Luật pháp và CNTT", credits: 2, semester: 4, prereq: [] },
              { code: "841417", name: "Mỹ thuật ứng dụng trong CNTT", credits: 2, semester: 4, prereq: [] },
              { code: "841418", name: "Mô hình tài chính", credits: 3, semester: 5, prereq: [] },
              { code: "841503", name: "Lập trình web và ứng dụng", credits: 3, semester: 5, prereq: ["841302"] },
              { code: "841422", name: "Ngôn ngữ lập trình Python", credits: 4, semester: 5, prereq: [] },
              { code: "841423", name: "Ngôn ngữ lập trình C#", credits: 4, semester: 6, prereq: [] },
              { code: "841107", name: "Ngôn ngữ lập trình Java", credits: 4, semester: 6, prereq: [] },
              { code: "841502", name: "Chuyển đổi số", credits: 3, semester: 7, prereq: [] }
            ]
          }
        ]
      },
      {
        id: "CHUYEN_NGANH",
        name: "II.2. Kiến thức chuyên ngành (cập nhật QĐ 1927/QĐ-ĐHSG – bỏ phân chuyên ngành)",
        credits: 31,
        groups: [
          {
            id: "CN_BB", name: "Các học phần bắt buộc (16/16 TC)", type: "required", gpa: true,
            courses: [
              { code: "841111", name: "Phân tích thiết kế hướng đối tượng", credits: 4, semester: 7, prereq: ["841044"] },
              { code: "841322", name: "Máy học", credits: 4, semester: 7, prereq: [] },
              { code: "841438", name: "Lập trình ứng dụng mạng", credits: 4, semester: 8, prereq: [] },
              { code: "841461", name: "Nhập môn phát triển ứng dụng trên thiết bị di động", credits: 4, semester: 8, prereq: [] }
            ]
          },
          {
            id: "CN_TC", name: "Các học phần tự chọn chuyên ngành (chọn tối thiểu 15/156 TC)", type: "elective", minCredits: 15, gpa: true,
            courses: [
              { code: "841464", name: "Lập trình Web và ứng dụng nâng cao", credits: 4, semester: 5, prereq: ["841503"] },
              { code: "841429", name: "Cơ sở dữ liệu nâng cao", credits: 4, semester: 5, prereq: ["841109"] },
              { code: "841407", name: "Các hệ quản trị cơ sở dữ liệu", credits: 4, semester: 8, prereq: ["841109"] },
              { code: "841413", name: "Cơ sở dữ liệu phân tán", credits: 4, semester: 8, prereq: ["841109"] },
              { code: "841120", name: "An toàn và bảo mật dữ liệu trong HTTT", credits: 3, semester: 10, prereq: [] },
              { code: "841412", name: "Nguyên lý và phương pháp lập trình", credits: 4, semester: 8, prereq: ["841044"] },
              { code: "841068", name: "Hệ thống thông tin doanh nghiệp", credits: 3, semester: 10, prereq: ["841048"] },
              { code: "841431", name: "Quản lý dự án phần mềm", credits: 4, semester: 10, prereq: [] },
              { code: "841432", name: "Phân tích dữ liệu", credits: 4, semester: 10, prereq: [] },
              { code: "841434", name: "Thương mại điện tử & ứng dụng", credits: 4, semester: 10, prereq: ["841503"] },
              { code: "841435", name: "Hệ hỗ trợ quyết định", credits: 4, semester: 9, prereq: ["841108"] },
              { code: "841450", name: "Nhập môn dữ liệu lớn", credits: 4, semester: 11, prereq: [] },
              { code: "841479", name: "Kiến trúc phần mềm", credits: 4, semester: 12, prereq: [] },
              { code: "841440", name: "Phân tích và thiết kế mạng máy tính", credits: 4, semester: 8, prereq: [] },
              { code: "841411", name: "Quản trị mạng", credits: 4, semester: 7, prereq: [] },
              { code: "841410", name: "An ninh mạng máy tính", credits: 4, semester: 8, prereq: [] },
              { code: "841439", name: "Mạng không dây", credits: 4, semester: 11, prereq: [] },
              { code: "841442", name: "Mạng đa phương tiện và di động", credits: 3, semester: 11, prereq: [] },
              { code: "841443", name: "Phân tích mạng truyền thông xã hội", credits: 3, semester: 10, prereq: ["841303", "841404"] },
              { code: "841319", name: "An toàn mạng không dây và di động", credits: 3, semester: 9, prereq: [] },
              { code: "841444", name: "Quản trị và bảo trì hệ thống", credits: 3, semester: 10, prereq: [] },
              { code: "841445", name: "Hệ thống ảo và khả năng mở rộng dữ liệu", credits: 3, semester: 10, prereq: [] },
              { code: "841446", name: "Phân tích và xử lý ảnh", credits: 4, semester: 8, prereq: [] },
              { code: "841447", name: "Khai thác dữ liệu và ứng dụng", credits: 4, semester: 8, prereq: [] },
              { code: "841448", name: "Xử lý ngôn ngữ tự nhiên", credits: 4, semester: 7, prereq: [] },
              { code: "841451", name: "Tính toán song song", credits: 3, semester: 10, prereq: [] },
              { code: "841452", name: "Tính toán thông minh", credits: 3, semester: 11, prereq: [] },
              { code: "841116", name: "Đồ họa máy tính", credits: 3, semester: 11, prereq: [] },
              { code: "841453", name: "Phân tích và nhận dạng mẫu", credits: 4, semester: 10, prereq: [] },
              { code: "841454", name: "Xử lý ảnh nâng cao", credits: 4, semester: 10, prereq: [] },
              { code: "841456", name: "Công nghệ tri thức", credits: 4, semester: 8, prereq: [] },
              { code: "841457", name: "Học sâu", credits: 4, semester: 10, prereq: [] },
              { code: "841458", name: "Trí tuệ nhân tạo nâng cao", credits: 4, semester: 10, prereq: [] },
              { code: "841320", name: "Công nghệ Internet of Things", credits: 3, semester: 11, prereq: [] },
              { code: "841480", name: "Xây dựng phần mềm theo mô hình phân lớp", credits: 4, semester: 8, prereq: ["841111"] },
              { code: "841408", name: "Kiểm thử phần mềm", credits: 4, semester: 8, prereq: ["841047"] },
              { code: "841113", name: "Phát triển phần mềm mã nguồn mở", credits: 3, semester: 9, prereq: [] },
              { code: "841467", name: "Công nghệ .NET", credits: 4, semester: 10, prereq: ["841044"] },
              { code: "841468", name: "Chuyên đề J2EE", credits: 4, semester: 10, prereq: ["841107"] },
              { code: "841470", name: "Tương tác người máy", credits: 4, semester: 8, prereq: [] },
              { code: "841463", name: "Phát triển ứng dụng trên thiết bị di động nâng cao", credits: 4, semester: 11, prereq: ["841461"] },
              { code: "841481", name: "Thiết kế giao diện", credits: 4, semester: 8, prereq: [] }
            ]
          }
        ]
      },
      {
        id: "TOT_NGHIEP",
        name: "III. Tốt nghiệp",
        credits: 10,
        groups: [
          {
            id: "CNTT_TN", name: "Khóa luận tốt nghiệp (10 TC) hoặc học phần thay thế (10 TC)", type: "alternative", minCredits: 10, gpa: true,
            options: [
              {
                id: "KLTN", name: "Làm Khóa luận tốt nghiệp",
                courses: [
                  { code: "841099", name: "Khóa luận tốt nghiệp", credits: 10, semester: 11, prereq: [] }
                ]
              },
              {
                id: "THAY_THE", name: "Học 3 học phần thay thế Khóa luận",
                courses: [
                  { code: "841482", name: "Seminar chuyên đề", credits: 3, semester: 11, prereq: [] },
                  { code: "841072", name: "Các công nghệ lập trình hiện đại", credits: 3, semester: 11, prereq: [] },
                  { code: "841476", name: "Đồ án chuyên ngành", credits: 4, semester: 11, prereq: [] }
                ]
              }
            ]
          }
        ]
      }
    ]
  };

  window.PROGRAMS = { luat, cntt };
})();
