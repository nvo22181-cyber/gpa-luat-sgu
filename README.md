# Dự đoán GPA – Trường Đại học Sài Gòn (chu kỳ 2024–2028)

Web tĩnh (HTML/CSS/JS thuần), hỗ trợ nhiều ngành đào tạo (hiện có **Luật `7380101`** và **Công nghệ thông tin `7480201`**). Dữ liệu điểm của từng ngành lưu riêng trong `localStorage` của trình duyệt.

## Tính năng
- **Bảng điểm**: 73 học phần theo Bảng 11 – Kế hoạch giảng dạy (trang 36–41 của bản mô tả CTĐT), nhập điểm hệ 10 → tự quy đổi điểm chữ / hệ 4; chọn học phần tự chọn; chọn Khóa luận hoặc học phần thay thế.
- **Dự đoán & mục tiêu**: GPA trung bình cần đạt cho số tín chỉ còn lại; bảng kịch bản GPA tốt nghiệp.
- **Học cải thiện**: mô phỏng học lại (lấy điểm cao nhất), gợi ý ít môn nhất để đạt GPA mục tiêu.
- **Điểm thi cần đạt**: theo điểm quá trình và trọng số thi.
- Xuất/nhập dữ liệu điểm dạng JSON.

## Dữ liệu
| Tệp | Nội dung |
|---|---|
| `data/scale.js` | Thang điểm quy đổi dùng chung (áp dụng từ khóa 2025) & registry `window.PROGRAMS` |
| `data/luat.js` | Chương trình đào tạo ngành Luật (`7380101`, 125 TC) |
| `data/cntt.js` | Chương trình đào tạo ngành Công nghệ thông tin (`7480201`, 155 TC, cập nhật QĐ 1927/QĐ-ĐHSG) |

Để thêm ngành mới: tạo `data/<id>.js` đăng ký `window.PROGRAMS.<id>` và nhúng `<script src="data/<id>.js">` trong `index.html`.
Chạy `node tools/export-data.js` để xuất JSON/CSV cho tất cả các ngành.

Tổng 125 TC tính GPA = Đại cương 22 + Cơ sở ngành 21 (17 bắt buộc + 4 tự chọn) + Ngành 82 (66 bắt buộc + 6 tốt nghiệp + 10 tự chọn). GDQP-AN (11 TC) và GDTC (1 + 2 TC tự chọn) không tính GPA.

## Thang điểm (áp dụng từ khóa tuyển sinh 2025)
| Hệ 10 | Chữ | Hệ 4 |
|---|---|---|
| 8.5 – 10.0 | A | 4.0 |
| 7.8 – 8.4 | B+ | 3.5 |
| 7.0 – 7.7 | B | 3.0 |
| 6.3 – 6.9 | C+ | 2.5 |
| 5.5 – 6.2 | C | 2.0 |
| 4.8 – 5.4 | D+ | 1.5 |
| 4.0 – 4.7 | D | 1.0 |
| < 4.0 | F | 0 |

Điểm chữ đặc biệt (không tính vào GPA): `M` (miễn học & công nhận TC), `H` (hoãn thi), `X` (chưa đủ dữ liệu), `R` (rút học phần).

## Chạy cục bộ
Mở trực tiếp `index.html` bằng trình duyệt.

## Hosting miễn phí
Bất kỳ dịch vụ web tĩnh nào: Netlify, Vercel, Cloudflare Pages, GitHub Pages.
- Netlify CLI: `npx netlify-cli deploy --prod --dir .`
- Kéo-thả: https://app.netlify.com/drop (kéo cả thư mục này vào).
