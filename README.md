# Language Learning

Nền tảng học ngoại ngữ cá nhân, ưu tiên tiếng Anh giao tiếp và viết cơ bản; kiến trúc nội dung có thể mở rộng thêm tiếng Trung.

## Chạy website
- Mở trực tiếp `index.html` trên trình duyệt, hoặc bật GitHub Pages.
- GitHub: **Settings → Pages → Build and deployment → Deploy from a branch**.
- Chọn branch `main`, folder `/ (root)`, sau đó Save.
- Website sẽ được GitHub Pages xuất bản tại `https://katesi1.github.io/language-learning/` sau khi hoàn tất triển khai.

## Nội dung phiên bản đầu
- Dashboard theo dõi 84 buổi học (12 tuần × 7 ngày).
- Lộ trình tiếng Anh từ A1 nền tảng: cấu trúc câu, To be, Present Simple, Present Continuous, Past Simple, tương lai, Present Perfect, modal verbs, giới từ, liên từ, viết và giao tiếp.
- Thư viện tra cứu 12 thì tiếng Anh: công thức khẳng định, phủ định, nghi vấn, cách dùng, dấu hiệu, ví dụ và lưu ý.
- Bài học có lý thuyết, ví dụ dịch nghĩa, mẹo ghi nhớ, lỗi thường gặp, quiz có giải thích, phần ghi chú.
- Từ vựng theo chủ đề, mini test và theo dõi tiến độ.
- Dữ liệu học được lưu bằng LocalStorage trên trình duyệt hiện tại; chưa đồng bộ giữa các thiết bị.

## Lộ trình 12 tuần
1. Cấu trúc câu, đại từ, To be, Present Simple.
2. Present Simple chuyên sâu và trạng từ tần suất.
3. Present Continuous.
4. Phân biệt Present Simple và Present Continuous.
5. Past Simple.
6. Will, be going to và cách diễn đạt tương lai.
7. Present Perfect.
8. Ôn tập các thì.
9. Modal verbs.
10. Giới từ và liên từ.
11. Mở rộng câu và giao tiếp.
12. Tổng ôn, hội thoại và viết.

## Kế hoạch mở rộng tiếng Trung
- Pinyin và quy tắc phát âm.
- Bốn thanh điệu + thanh nhẹ, luyện nghe/phát âm.
- Bộ thủ và cấu tạo chữ Hán.
- Từ vựng theo chủ đề và cấp độ HSK.
- Ngữ pháp, mẫu câu, hội thoại, luyện viết chữ.
- Audio và ôn tập lặp lại ngắt quãng.

## Lưu ý
Nội dung là chương trình tự học có hướng dẫn, không thay thế giáo viên hoặc đánh giá trình độ chuẩn hóa. Cần bổ sung bài học và dữ liệu theo từng giai đoạn; không nên coi toàn bộ 84 buổi đã có độ sâu như nhau ở phiên bản đầu.


## Tích hợp AI kiểm tra bài viết (Gemini + Vercel)

Website tĩnh trên GitHub Pages không thể giữ bí mật API key. Phần kiểm tra bài viết gọi một API backend trên Vercel; khóa Gemini chỉ được lưu trong Environment Variables của Vercel.

### Triển khai backend

1. Mở https://vercel.com/ và đăng nhập bằng GitHub.
2. Chọn **Add New → Project**, import repository `Katesi1/language-learning`.
3. Giữ Root Directory là `./`, Framework Preset là **Other**, sau đó Deploy.
4. Trong Google AI Studio, tạo Gemini API key tại https://aistudio.google.com/apikey.
5. Mở dự án Vercel → **Settings → Environment Variables**, thêm:
   - `GEMINI_API_KEY`: API key vừa tạo (không đưa vào mã nguồn).
   - `ALLOWED_ORIGINS`: `https://katesi1.github.io` (nếu dùng thêm domain Vercel cho frontend, thêm domain đó, phân cách bằng dấu phẩy).
   - `GEMINI_MODEL`: `gemini-3.1-flash-lite` (có thể bỏ qua để dùng mặc định).
6. Chọn **Redeploy** để áp dụng biến môi trường.
7. Kiểm tra API URL: `https://TEN-DU-AN.vercel.app/api/check-writing`.
8. Mở website GitHub Pages → **Luyện tập & kiểm tra** → phần **Kiểm tra bài viết cùng AI**. Dán URL API vào ô cấu hình; website sẽ lưu URL trong trình duyệt.

### API hoạt động thế nào

- Chấm điểm tham khảo, ước lượng trình độ bài viết, sửa toàn bài.
- Chỉ rõ lỗi ngữ pháp, gợi ý từ vựng, nhận xét độ tự nhiên.
- Giải thích bằng tiếng Việt, nêu điểm tốt và bài tập tiếp theo.
- Giới hạn bài viết 4.000 ký tự và giới hạn lượt gọi cơ bản theo IP.
- Lịch sử 10 bài gần nhất được lưu trong LocalStorage của trình duyệt hiện tại; không đồng bộ giữa thiết bị.
- Endpoint có kiểm tra CORS theo `ALLOWED_ORIGINS`. Giới hạn theo IP trong bộ nhớ serverless chỉ là lớp bảo vệ cơ bản, không thay thế hệ thống chống lạm dụng chuyên dụng.

### Lưu ý quyền riêng tư và miễn phí

Gemini API có Free Tier nhưng hạn mức, model được hỗ trợ và điều kiện có thể thay đổi. Theo trang giá chính thức của Google, nội dung gửi ở Free Tier có thể được dùng để cải thiện sản phẩm; không gửi thông tin cá nhân, tài liệu nhạy cảm hoặc nội dung bí mật. Khi vượt hạn mức, API có thể trả lỗi giới hạn và cần đợi hạn mức được làm mới.

Nguồn: https://ai.google.dev/gemini-api/docs/pricing
