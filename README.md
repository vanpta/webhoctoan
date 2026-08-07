# EduFun - Nền tảng Học tập Tương tác

EduFun là một ứng dụng web giáo dục tương tác, được thiết kế với giao diện vui nhộn, thân thiện (lấy cảm hứng từ Kahoot, Duolingo, ClassDojo).

## 🚀 Tính năng nổi bật
- **Dashboard:** Tổng quan tình hình lớp học, bài giảng video/tài liệu.
- **Quiz Tương Tác:** Trắc nghiệm, điền khuyết, tự luận. Chấm điểm realtime, hiệu ứng đúng/sai, confetti khi đạt điểm cao.
- **Quản lí Học sinh:** Bảng xếp hạng (Leaderboard), danh sách học sinh, điểm số, huy hiệu.
- **Quản lí Bài tập:** Giao bài, theo dõi trạng thái hoàn thành.
- **Game Tương Tác:** Các trò chơi học tập (mock UI).
- **Ngân hàng Câu hỏi:** Quản lí danh sách câu hỏi.
- **Trợ lý AI (Mock):** Chatbot hỗ trợ học tập, tự động chấm điểm câu hỏi tự luận dựa trên độ tương đồng.

## 🛠️ Công nghệ sử dụng
- **Frontend:** React 19, Vite, TypeScript
- **Styling:** Tailwind CSS v4
- **Routing:** React Router DOM
- **Animation:** Framer Motion, Canvas Confetti
- **Icons:** Lucide React

## 📦 Hướng dẫn cài đặt và chạy Local

1. **Cài đặt dependencies:**
   ```bash
   npm install
   ```

2. **Chạy môi trường phát triển (Development):**
   ```bash
   npm run dev
   ```
   Ứng dụng sẽ chạy tại `http://localhost:3000` (hoặc port được cấu hình).

## 🌐 Hướng dẫn Deploy (Netlify / Vercel)

Dự án này sử dụng Vite, nên việc deploy lên các nền tảng như Netlify hoặc Vercel rất đơn giản.

### Build Production
Trước khi deploy, bạn có thể kiểm tra build local:
```bash
npm run build
```
Thư mục `dist` sẽ được tạo ra chứa các file tĩnh đã được tối ưu.

### Deploy lên Vercel
1. Đăng nhập vào [Vercel](https://vercel.com/).
2. Chọn **Add New Project**.
3. Import repository từ GitHub chứa mã nguồn này.
4. Vercel sẽ tự động nhận diện framework là **Vite**.
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. Click **Deploy**.

### Deploy lên Netlify
1. Đăng nhập vào [Netlify](https://www.netlify.com/).
2. Chọn **Add new site** -> **Import an existing project**.
3. Kết nối với GitHub và chọn repository.
4. Cấu hình build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Click **Deploy site**.

*Lưu ý: Vì sử dụng React Router (Client-side routing), bạn có thể cần cấu hình rewrite rules trên Netlify (tạo file `public/_redirects` với nội dung `/* /index.html 200`) hoặc cấu hình tương tự trên Vercel để tránh lỗi 404 khi reload trang con.*
