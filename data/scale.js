/*
 * Cấu hình dùng chung cho các ngành đào tạo – Trường Đại học Sài Gòn.
 * Thang điểm quy đổi theo Quyết định sửa đổi, bổ sung điểm a, d khoản 3 Điều 9
 * và khoản 2 Điều 10 (áp dụng đối với các khóa tuyển sinh từ năm 2025 trở đi).
 */
window.PROGRAMS = window.PROGRAMS || {};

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
