# Trang cá nhân

Trang tĩnh HTML/CSS/JS, không cần build: https://dungna-9720.github.io/dungna-personal-page/

## Cập nhật

Sửa file rồi push lên `main`. GitHub Actions (`.github/workflows/deploy.yml`) tự đăng bản mới.

| Muốn sửa | Ở đâu |
|---|---|
| Nội dung (dự án, kinh nghiệm, giới thiệu, liên hệ) | `index.html` |
| Màu sắc, bố cục | `style.css` (màu nằm ở `:root` đầu file) |
| Sóng EEG mô phỏng ở đầu trang | `main.js` |
| Ảnh chân dung | `assets/portrait.jpg` |

Thêm công việc mới: chép một dòng `<li>` trong `<ol class="timeline">` và đặt lên đầu danh sách.

File hoặc thư mục mới ở thư mục gốc phải được thêm vào lệnh `cp` trong workflow. File đặt trong `assets/` thì không cần.

Xem thử trên máy: `python3 -m http.server`, rồi mở http://localhost:8000
