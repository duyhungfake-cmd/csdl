# Luyện Tập Đại Số Quan Hệ — Ôn Tập CSDL SC6206 (Câu 1)

Trang web tương tác giúp luyện tập trọn vẹn dạng bài **Câu 1 (Truy vấn bằng ngôn ngữ Đại số quan hệ)** theo đúng tài liệu *Ôn tập CSDL — SC6206*.

## Cách mở và sử dụng
- **Cách nhanh nhất:** Mở trực tiếp tệp `index.html` bằng trình duyệt web bất kỳ (Chrome, Edge, Firefox) — không cần cài đặt hay chạy server.
- Hoặc mở thư mục này làm Workspace và chạy bằng Live Server / HTTP server cục bộ.

## Tính năng chính
1. **Đầy đủ 4 bộ đề trong tài liệu PDF + Chế độ Tự do (`+ Đề tự do`)**:
   - **Đề mẫu (QLHT)**: `SV(MaSV, Ho, Ten, TenLop)`, `MON(MaMH, TenMH, SoTC)`, `KQ(MaSV, MaMH, Diem)` — 6 ý (`a`–`f`).
   - **Bài 1 (QLHT mở rộng)**: `SV(MaSV, Ho, Ten, Que, TenLop)`, `MON(MaMon, TenMon, SoTC)`, `KQ(MaSV, MaMon, Diem)` — 6 ý (`a`–`f`).
   - **Bài 2 (QLGD)**: `GV(MaGV, TenGV, MaDV, Que)`, `DV(MaDV, TenDV, DT)`, `GD(Thang, Nam, MaGV, Sotiet)` — 6 ý (`a`–`f`).
   - **Bài 3 (QLNH)**: `HANG(Mah, Tenh, Mau, Slco)`, `PHIEUNHAP(SoPN, Ngay, TenNcc)`, `HANGNHAP(SoPN, Mah, Sl, Gia)` — 6 ý (`a`–`f`).
   - **+ Đề tự do**: Cho phép tự gõ lược đồ bảng (VD: `NV(MaNV*, HoTen, Luong, MaPB)`) để tự động sinh toàn bộ nút bảng & thuộc tính cho mọi đề thi khác.
2. **Đầy đủ nút ký hiệu Đại số quan hệ & Bảng/Thuộc tính/Giá trị**:
   - Phép toán ĐSQH: `Π`, `σ`, `*`, `⋈`, `⋈_{ }`, `÷`, `∩`, `∪`, `−`, `×`, `ρ`.
   - Logic & so sánh: `∧`, `∨`, `¬`, `=`, `≠`, `<`, `>`, `≤`, `≥`.
   - Cú pháp & gán bước trung gian: `( )`, `(`, `)`, `_{ }`, `' '`, `,`, `.`, `←`, kèm **6 mẫu khung nhanh** cho 6 dạng chuẩn Câu 1.
   - Nút **Tên bảng**, nút **Thuộc tính** (gạch chân khóa chính + giải thích tiếng Việt), và nút **Giá trị nhanh** theo từng câu hỏi (VD `'CNTT1'`, `'Lê'`, `4`, `'IT6006'`, `'20/05/2025'`...).
3. **Hiển thị công thức toán học chuẩn & Bộ chấm bài theo ngữ nghĩa**:
   - Hiển thị trực tiếp công thức chuẩn tài liệu với chỉ số dưới thật (`Π_{Ho, Ten}(σ_{...}(SV))`).
   - Thực thi thật trên dữ liệu mẫu, chấp nhận mọi cách viết tương đương (đổi thứ tự kết nối, đẩy phép chọn vào trong, dùng `⋈` hay `*`, viết nhiều bước trung gian với `←`, hay không gõ `_{}`).
   - So sánh bảng kết quả song song khi sai, gợi ý 3 mức độ, đồng hồ thi thử 15 phút, và xuất bài làm ra văn bản / LaTeX.

## Kiểm thử tự động
```bash
node tests/engine.test.js
```
