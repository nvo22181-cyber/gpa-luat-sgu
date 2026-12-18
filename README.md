# Dự đoán GPA – Ngành Luật, Trường Đại học Sài Gòn (chu kỳ 2024–2028)

Web tĩnh (HTML/CSS/JS thuần), không cần backend. Dữ liệu điểm lưu trong `localStorage` của trình duyệt.

## Tính năng
- **Bảng điểm**: 73 học phần theo Bảng 11 – Kế hoạch giảng dạy (trang 36–41 của bản mô tả CTĐT), nhập điểm hệ 10 → tự quy đổi điểm chữ / hệ 4; chọn học phần tự chọn; chọn Khóa luận hoặc học phần thay thế.
- **Dự đoán & mục tiêu**: GPA trung bình cần đạt cho số tín chỉ còn lại; bảng kịch bản GPA tốt nghiệp.
- **Học cải thiện**: mô phỏng học lại (lấy điểm cao nhất), gợi ý ít môn nhất để đạt GPA mục tiêu.
- **Điểm thi cần đạt**: theo điểm quá trình và trọng số thi.
- Xuất/nhập dữ liệu điểm dạng JSON.

## Dữ liệu
| Tệp | Nội dung |
|---|---|
| `data/courses.js` | Nguồn dữ liệu chính (web dùng trực tiếp) + thang điểm |
| `data/courses.json` | Bản JSON đầy đủ (cấu trúc khối/nhóm + danh sách phẳng) |
| `data/courses.csv` | Bản phẳng mở bằng Excel |

Sau khi sửa `data/courses.js`, chạy `node tools/export-data.js` để cập nhật JSON/CSV.

Tổng 125 TC tính GPA = Đại cương 22 + Cơ sở ngành 21 (17 bắt buộc + 4 tự chọn) + Ngành 82 (66 bắt buộc + 6 tốt nghiệp + 10 tự chọn). GDQP-AN (11 TC) và GDTC (1 + 2 TC tự chọn) không tính GPA.

## Thang điểm
| Hệ 10 | Chữ | Hệ 4 |
|---|---|---|
| 8.5 – 10 | A | 4.0 |
| 8.0 – 8.4 | B+ | 3.5 |
| 7.0 – 7.9 | B | 3.0 |
| 6.5 – 6.9 | C+ | 2.5 |
| 5.5 – 6.4 | C | 2.0 |
| 5.0 – 5.4 | D+ | 1.5 |
| 4.0 – 4.9 | D | 1.0 |
| < 4.0 | F | 0 |

> Bảng gốc ghi D+ = 5.5 – 6.4 (trùng C); web áp dụng 5.0 – 5.4. Sửa trong `window.GRADE_SCALE` nếu cần.

## Chạy cục bộ
Mở trực tiếp `index.html` bằng trình duyệt.

## Hosting miễn phí
Bất kỳ dịch vụ web tĩnh nào: Netlify, Vercel, Cloudflare Pages, GitHub Pages.
- Netlify CLI: `npx netlify-cli deploy --prod --dir .`
- Kéo-thả: https://app.netlify.com/drop (kéo cả thư mục này vào).
