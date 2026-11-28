# AI Art Studio MVP

Ứng dụng studio tạo ảnh AI theo luồng **0 đồng API** (tận dụng trực tiếp gói chat **ChatGPT / Venice AI / Gemini** sẵn có của người dùng) và lưu dữ liệu **Local-first** (hỗ trợ Export/Import JSON để đồng bộ qua **Google Drive**).

## Tính năng chính trong bản MVP
1. **Asset Hub (Kho tài nguyên local):**
   - **Characters:** Lưu nhân vật kèm ảnh **Portrait**, **Hero**, và đặc điểm ngoại hình cố định.
   - **Poses:** Kết nối/mở nhanh tới [AI Pose Gallery](https://ai-pose-gallery.pages.dev/) và lưu kho pose cá nhân (upload ảnh hoặc dán link + mô tả tư thế).
   - **Outfits:** Lưu trang phục từ file ảnh local hoặc link online.
2. **Studio Composer & AI Prompting:**
   - Chọn nhanh `[Character] + [Pose] + [Outfit]`, nhập ý tưởng cảnh + chọn tag phong cách.
   - **Tự ghép Final Prompt** hoặc **Copy Meta-Prompt** để nhờ AI Agent (Gemini / ChatGPT / Antigravity) viết prompt chi tiết.
3. **Sensitivity Router & Live Launcher:**
   - Tự đánh giá từ khoá nhạy cảm/tự do trong prompt để gợi ý **Venice AI** hoặc **ChatGPT** (có nút chuyển thủ công).
   - Liệt kê checklist ảnh reference cần đính kèm, mở nhanh thư mục ảnh local (`data/uploads/`), tự copy prompt và mở thẳng tab **ChatGPT** hoặc **Venice AI**.
4. **Dữ liệu Local & Google Drive:**
   - Toàn bộ ảnh và cấu hình nằm trong thư mục `data/` (`data/studio.json` và `data/uploads/`).
   - Có nút **Export JSON** / **Import JSON** để sao lưu hoặc đồng bộ qua Google Drive giữa các máy.

## Cách chạy trên Windows
- **Cách 1 (Khuyên dùng — Desktop App):** Double-click vào file `start_desktop.bat` để mở ứng dụng Electron nhúng thẳng **ChatGPT / Venice AI / Gemini / Pose-Outfit-Model Gallery** kèm tự động điền prompt 1-click.
- **Cách 2 (Web App qua trình duyệt):** Double-click vào file `start_studio.bat`.
- **Cách 3 (Chạy thủ công):** Chạy lệnh trong terminal:
  ```powershell
  py server.py
  ```
  Sau đó mở trình duyệt tại `http://127.0.0.1:8765`.
