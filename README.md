# Leonardo Studio

> **Local-First, Zero-API AI Art Workbench** — Select **Character / Portrait + Pose + Outfit + Style**, synthesize a complete prompt, and generate directly inside embedded **ChatGPT**, **Venice AI**, or **Gemini** using your existing chat accounts.

[English](#english) · [Tiếng Việt](#tieng-viet)

---

<a id="english"></a>

## English

### Overview
**Leonardo Studio** (`v0.4.0`) is a desktop & local-web **Art Direction Studio** designed for creators who want a **0-API-cost** workflow using their existing **ChatGPT**, **Venice AI**, or **Gemini** chat subscriptions—controlling not only **Character + Pose + Outfit + Scene**, but also **Drawing Medium**, **Linework**, **Shading**, and **Color Grading** as four independent visual systems.

### Dual-Mode Studio & Artistic Intent (`v0.9.0`)
- **Top Mode Switcher:** `Create Mode` (4 Phases: `Identity` → `Portrait & Hero Lab` → `Pose & Outfit` → `Art & Direct`), `Modify Studio` (3 Steps: `Source & Lock` → `Delta Workbench` → `Edit Director`), and `Character Vault` (`anchors.portrait`, `anchors.hero`, `variants[]`).
- **Artistic Intent Refinement System** (`public/js/artistic-intent-refiner.js`): 4-dimension classification (`attire`, `artisticIntent`, `sexualContent`, `adultStatus`), editorial vocabulary cues, minor/real-person safety gates, and provider compatibility warnings (`ChatGPT`, `Gemini`, `Venice AI`, `Custom Port`).
- **Schema v3 Migration** (`server.py`): Auto-backs up `data/studio.v2.bak.json`, migrates `characters` to `anchors`/`variants`, and adds `/api/characters/<id>/anchor` and `/api/characters/<id>/variants`.

### Zero-Cost Direct Image Generation (`v0.8.0`)
- **`✦ Generate (0đ)` Dock Tab** (`server.py` `/api/generate`, `/api/comfyui/models`):
  - **ComfyUI (Google Colab / Kaggle):** Included 1-click notebook [Leonardo_Studio_ComfyUI_Colab.ipynb](colab/Leonardo_Studio_ComfyUI_Colab.ipynb) that launches ComfyUI (`Juggernaut XL`, `Illustrious XL`, `Pony V6 XL`, or `FLUX.1-schnell`) with a public `trycloudflare.com` URL. Paste the URL into Leonardo Studio to render directly into `data/uploads/`.
  - **Hugging Face ZeroGPU (`gradio_client`):** Keyless free `FLUX.1-schnell` generation on public ZeroGPU Spaces.
  - **Cloudflare Workers AI Free Tier:** 10,000 Neurons/day free (~170 FLUX images/day).

### Windows 11 Fluent 3-Phase Studio & Unfiltered Supermarket (`v0.7.0`)
- **3-Phase Guided Pipeline** (`public/index.html`, `public/js/app.js`):
  1. **Phase 1 — Character Identity & Silhouette:** Build your character from Name, Age, Hair, Eyes, and Body Silhouette (`Slender`, `Athletic`, `Curvy / Hourglass`, `Tall Regal`, `Petite Adult`, `Muscular`), upload a custom face, or pick from **1,499 CC0 Portraits**.
  2. **Phase 2 — Pose, Outfit & Action:** Enter any action/desire (EN or VI, including NSFW) and dress the live Mannequin directly from **1,439 Poses** (Line + Angle filters) and **3,224 Outfits** (`Fashion`, `Anime`, `GIA Anime`, `Shisei`) — **unfiltered (all assets visible by default)**.
  3. **Phase 3 — Art Direction & Director Agent:** Configure `Basic` / `Advanced` Art Direction (`77` presets across 7 systems), let **Director** (`Smart Local`, `Chat AI Refine`, or `API LLM`) resolve conflicts into the Final Prompt with numbered reference roles (`Image 1..3`), and paste Prompt + Ref Images + Ref URLs straight into embedded **ChatGPT**, **Venice AI**, **Gemini**, or a **Custom Port**.
- **67 Curated Presets across 4 Independent Visual Systems** (`public/data/art-direction-presets.json`, enriched from open-source GitHub style taxonomies like `twri/sdxl_prompt_styler` and `willwulfken/MidJourney-Styles-and-Keywords-Reference`):
  1. **Base Styles (16):** `2.5D Semi-Real`, `2.5D Anime CG`, `Photorealistic`, `UE5 / 3D Render`, `Manhwa / Webtoon`, `Painterly Fantasy`, `90s Retro Cel`, `Cyberpunk`, `Art Nouveau`, `Ukiyo-e Woodblock`, `Graphic Noir Comic`, `Pastoral Anime`, `AAA Game Concept Art`, `Classical Baroque`, `Fashion Editorial`, `Retro Pixel Art`.
  2. **Drawing Medium (12):** `Model Native`, `Graphite Pencil`, `Colored Pencil`, `Digital Hand-Painted`, `Traditional Ink`, `Watercolor`, `Oil Painting`, `Marker Illustration`, `Charcoal Sketch`, `Gouache Painting`, `Sumi-e Ink Wash`, `Woodcut / Linocut Print`.
  3. **Linework (8):** `Clean Fine Lines`, `Expressive Sketch`, `Pressure-Sensitive Lines`, `Bold Ink Contours`, `Organic Rough Lines`, `Lineless Painting`, `Engraved / Woodcut Lines`, `Calligraphic Brush Line`.
  4. **Shading (10):** `Soft Gradient`, `Hard Cel Shading`, `Semi-Realistic Shading`, `Cross-Hatching`, `Graphite Blending`, `Painterly Brush Shading`, `High-Contrast Tonal`, `Subsurface Scattering`, `Ambient Occlusion`, `Flat Graphic Tone`.
  5. **Color Grading (11) + Grading Strength (0–100%):** `Neutral Natural`, `Cinematic Teal & Orange`, `Autumn Amber`, `Cold Winter`, `Vintage Film`, `Pastel Dream`, `Monochrome Graphite`, `Neon Synthwave`, `Sepia Archival`, `Verdant Pastoral`, `High-Contrast Noir B&W`.
  6. **Lighting (10):** `Auto`, `Volumetric Rim`, `Chiaroscuro`, `Golden Hour`, `Low Angle Key`, `Shallow Bokeh Glow`, `Overcast Diffused`, `Neon Rim & Backlight`, `Studio Softbox Key`, `Atmospheric God Rays`.
- **Artist Reference & GitHub Style Hub** (`public/data/reference-sources.json`): Built-in filterable directory linking to 19 curated artist reference sites (Line of Action, SketchDaily, AdorkaStock, PoseMy.Art, PoseManiacs, Proko, Drawabox, FilmGrab, Shot.Cafe, Screenmusings, Animation Screencaps, Reference.Pictures, Adobe Color, Color Hunt, Coolors) and GitHub prompt/style repositories.
- **Basic / Advanced Mode:** Toggle between quick `Style + Medium + Color Grading + Lighting` controls or full granular control with recommended shading badges.
- **Prompt Compiler & Validator** (`public/js/prompt-compiler.js`): Automatically strips conflicting default gloss phrases (e.g. `polished skin shading` when using `Graphite Pencil`), flags style/medium/color conflicts, resolves pose vs. scene collisions with pose priority, and preserves character & outfit identity.
- **Schema v2 & Migration** (`server.py`): Preserves existing `characters`, `poses`, `outfits`, and `history` while adding `schemaVersion: 2`, `stylePresets`, and `settings.artDirection`.

### Key Features
- **3-in-1 Visual Supermarket (6,100+ Assets):**
  - **Characters & Faces:** Manage your own characters (`Portrait` + `Hero` images + fixed appearance traits) or pick from **1,499 CC0 Portraits** (`Short`, `Medium`, `Long`, `Updo`) via `ai-pose-gallery.anhao.app`.
  - **Poses:** Browse **1,439 Poses** categorized by body framing (`Standard`, `Glamour`, `Upper Body`, `2 Characters`) and camera angle (`Front`, `3/4 Diagonal`, `Side`, `High Angle`, `Low Angle`).
  - **Outfits:** Browse **3,224 Outfits** across `Fashion`, `Anime`, `GIA Anime`, and `Shisei`, or save your own outfits from local images or links.
- **Embedded Model Switcher (`<webview>` in Electron):**
  - Switch effortlessly between **ChatGPT**, **Venice AI**, **Gemini**, **Pose / Outfit / Model Gallery**, or any **Custom Port** (`http://127.0.0.1:7860`, etc.) directly inside the app window with persistent login sessions.
  - **1-Click Auto-Fill & Send:** Synthesizes your selected assets + scene + style and injects/submits directly into the active embedded chat.
- **Creator Controls:**
  - **Detailed Style & Lighting Tray:** Includes `2.5D Semi-Real`, `2.5D Anime CG`, `Photorealistic`, `UE5 / 3D Render`, `Manhwa / Webtoon`, `Painterly Fantasy`, `90s Retro Cel`, `Cyberpunk`, plus `Volumetric Rim`, `Chiaroscuro`, `Golden Hour`, `Low Angle`, and `Shallow Bokeh`.
  - **No BG Mode:** 1-click toggle to isolate the character on a clean transparent/solid background.
  - **NSFW Toggle & Smart Routing:** Toggle `NSFW: ON / OFF` to show or filter glamour/sensitive items; sensitive prompts automatically highlight and offer a quick switch to **Venice AI**.
  - **Bilingual UI (`EN | VI`) & `Translate EN`:** Switch the studio interface between English and Vietnamese, and translate embedded foreign gallery sites into English in 1 click.
- **Local-First Storage & Backup:**
  - All user assets and history are stored locally under `data/` (`data/studio.json` and `data/uploads/`).
  - **Export / Import JSON** for effortless backup or syncing via **Google Drive**.

### Quick Start (Windows)
1. **Desktop App (Recommended — Full Embedded Viewports):**
   - Double-click **`start_desktop.bat`** (requires Python on PATH; portable Node.js + Electron are bundled in the portable release).
   - Or if running from source, install Electron once (`npm install`) and run `npm start`.
2. **Browser Mode:**
   - Double-click **`start_studio.bat`** or run `py server.py`, then open `http://127.0.0.1:8765`.

---

<a id="tieng-viet"></a>

## Tiếng Việt

### Tổng quan
**Leonardo Studio** (`v0.3.1`) là ứng dụng xưởng sáng tác ảnh AI theo hướng **0 đồng API** — tận dụng trực tiếp tài khoản **ChatGPT**, **Venice AI** hoặc **Gemini** sẵn có của bạn, kết hợp sẵn kho tài nguyên **Khuôn mặt · Tư thế · Trang phục** lưu cục bộ trên máy.

### Tính năng nổi bật
- **Siêu thị 3-trong-1 (hơn 6.100 mẫu có sẵn):**
  - **Nhân vật & Khuôn mặt (`Characters`):** Lưu nhân vật riêng (ảnh `Portrait`, `Hero`, mô tả ngoại hình cố định) hoặc chọn nhanh từ **1.499 khuôn mặt CC0** chia theo độ dài tóc (`Tóc ngắn`, `Tóc vừa`, `Tóc dài`, `Buộc/Búi`).
  - **Kho Pose (`Poses`):** Duyệt **1.439 mẫu tư thế** phân mục rõ ràng (`Tiêu chuẩn`, `Gợi cảm`, `Nửa thân`, `2 người`) và lọc theo góc máy (`Front`, `3/4 Diagonal`, `Side`, `High Angle`, `Low Angle`).
  - **Kho Trang phục (`Outfits`):** Duyệt **3.224 bộ trang phục** từ `anhao.app` (`Fashion`, `Anime`, `GIA Anime`, `Shisei`) hoặc tự thêm trang phục riêng từ ảnh local / link.
- **Chuyển đổi AI Agent trực tiếp ngay trong App:**
  - Chọn **`ChatGPT` | `Venice AI` | `Gemini` | `Pose / Outfit / Model` | `Custom Port`** trực tiếp trong cửa sổ Electron Desktop (nhớ đăng nhập lâu dài, không nhảy ra trình duyệt ngoài).
  - Bấm **`Send`** để tự động ghép prompt, điền thẳng vào khung chat và gửi luôn với 1 click.
- **Bộ công cụ sáng tác chuyên sâu:**
  - **Bảng Phong cách & Ánh sáng (`Styles`):** Hỗ trợ sẵn **`2.5D Semi-Real`**, **`2.5D Anime CG`**, **`Photorealistic`**, **`UE5 / 3D Render`**, **`Manhwa / Webtoon`**, **`Painterly Fantasy`**, **`90s Retro Cel`**, **`Cyberpunk`** cùng các preset ánh sáng & góc máy.
  - **Chế độ Không nền (`No BG`):** Bật 1-click để xuất nhân vật tách nền sạch.
  - **Nút bật/tắt `NSFW: ON / OFF` & Điều hướng thông minh:** Lọc nhanh nội dung SFW/Glamour và tự động gợi ý chuyển sang **Venice AI** khi prompt có yếu tố nhạy cảm.
  - **Song ngữ `EN | VI` & `Translate EN`:** Đổi giao diện Anh/Việt và dịch nhanh các kho tài nguyên tiếng Trung/Nhật sang tiếng Anh.
- **Lưu trữ Local & Đồng bộ Google Drive:**
  - Toàn bộ dữ liệu và ảnh upload lưu trong thư mục `data/` (`data/studio.json` và `data/uploads/`).
  - Hỗ trợ **Export / Import JSON** để sao lưu hoặc đồng bộ qua **Google Drive**.

### Cách chạy nhanh trên Windows
1. **Bản Desktop App (Khuyên dùng — nhúng thẳng ChatGPT / Venice / Gemini):**
   - Giải nén bản Portable và double-click **`start_desktop.bat`**.
   - Nếu chạy từ mã nguồn gốc: chạy `npm install` lần đầu rồi chạy `npm start`.
2. **Chế độ Trình duyệt Web:**
   - Double-click **`start_studio.bat`** hoặc chạy `py server.py`, sau đó mở `http://127.0.0.1:8765`.
