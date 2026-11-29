# Leonardo Studio v1.0 — Verified Pipeline Root-Cause Audit

## 1. Audited Files
- `server.py` (`build_comfyui_workflow`, `generate_via_comfyui`, `fetch_comfyui_models`)
- `public/js/director.js` (`compile`, `compileStudioPrompt`, `applyArtisticRefinement`)
- `public/js/artistic-intent-refiner.js` (`classifyContent`, `evaluateProviderCompatibility`)
- `public/js/app.js` (`generateDirectImage`, `connectComfyUi`)
- `colab/Leonardo_Studio_ComfyUI_Colab.ipynb`

---

## 2. Verified Root Causes Found in the Current Pipeline

### A. Universal Sampling Recipe for All Checkpoints (`server.py:265-294`)
- **Finding:** `build_comfyui_workflow()` hardcoded `sampler_name = "euler"`, `scheduler = "normal"`, `steps = 24`, `cfg = 5.5`, and `clip = ["4", 1]` (CLIP Skip -1) for every checkpoint.
- **Impact:**
  - `Juggernaut XL v9` performs best around `DPM++ 2M` / `Karras`, `35 steps`, `CFG 5.0`, `clipSkip -1`. Running `euler / normal / 24` softens micro-detail and contrast.
  - `Illustrious XL v0.1` and `Pony Diffusion V6 XL` require **CLIP Skip -2** (`CLIPSetLastLayer` with `stop_at_clip_layer: -2`) and `Euler a` (`euler_ancestral`); without CLIP Skip -2, anime/stylized tags and anatomy degrade severely.
  - `FLUX.1-schnell` uses `4 steps`, `CFG 1.0`, `euler / simple`, and no negative conditioning. Sending `24 steps` + `CFG 5.5` + SDXL negative tags causes over-baked artifacts and slow inference.

### B. Commercial Multi-Line Brief Sent Verbatim to Open Checkpoints (`public/js/app.js`, `public/js/director.js`)
- **Finding:** `generateDirectImage()` sent `$("#prompt-preview").value`—the multi-line natural-language brief designed for ChatGPT/Gemini (`TASK:`, `REFERENCE IMAGE ROLES: - Image 1...`, `Rules:`)—verbatim into `CLIPTextEncode` of SDXL/Illustrious/Pony checkpoints.
- **Impact:** CLIP (`77`-token chunked encoder) wastes early token weight on instructional boilerplate (`"TASK: Generate..."`, `"Image 1: Face Reference"`, `"Rules: No text..."`), while Pony V6 lacks `score_9, score_8_up, score_7_up, score_6_up` and Illustrious lacks booru tag ordering.

### C. Reference Images Ignored by ComfyUI Conditioning (`server.py`, `public/js/app.js`)
- **Finding:** `generateDirectImage()` did not transmit `lastCompiled.references` to `/api/generate`, and `build_comfyui_workflow()` contained no `LoadImage`, `ControlNetApply`, or `IPAdapterApply` nodes.
- **Impact:** Reference URLs were only mentioned in text (`Image 1`, `Image 2`, `Image 3`), which ComfyUI checkpoints cannot read without image-conditioning nodes.

### D. Missing 4-Dimension Artistic Nudity & Anatomical Distinction (`public/js/artistic-intent-refiner.js`)
- **Finding:** `ATTIRE_VALUES` stopped at `implied_nude`, lacking explicit `nude` attire, an independent `nudity` (`none | implied | partial | full`) axis, and `artisticPurpose` (`fashion | boudoir | fine_art | portrait | anatomy`). Nonsexual anatomical figure studies could not be cleanly distinguished from `explicit` sexual activity.

### E. No Reproducible Workflow/Diagnostics Export (`server.py`)
- **Finding:** `generate_via_comfyui()` only returned `{ ok, provider, url, path, checkpoint }`, discarding the `seed`, `workflow` graph, timing, and sampler parameters.

---

## 3. Before / After Comparison Instructions
1. Select an adult character in Phase 1 (e.g., `Age: 26`), attach a Pose & Lingerie/Fashion outfit in Phase 3, and open Phase 4.
2. **Before (v0.9.0):** `generateDirectImage()` sent the ChatGPT multi-line brief with `euler / normal / 24 steps / CFG 5.5 / CLIP -1` to all checkpoints.
3. **After (v1.0.0):**
   - Choose **Target Model Family** (e.g., `Illustrious XL Anime` or `Pony Diffusion V6 XL` or `Juggernaut XL (SDXL Photoreal)` or `FLUX.1-schnell`) and **Render Quality** (`Basic` / `Balanced` / `High Quality`).
   - Inspect **Prompt Compatibility Preview** (model-native Positive + Negative prompt) and **Content Classification** (independent `Attire`, `Nudity`, `Sexual`, `Purpose`, `Adult Status`).
   - When connected to ComfyUI (Colab or local), toggle **Reference Fidelity** (`Pose ControlNet`, `Identity IP-Adapter`) and **HiRes Upscale 1.5x**, generate with a fixed **Seed** (e.g., `123456`), and inspect/export **Generation Diagnostics** (`.meta.json` + workflow JSON).

---

## 4. Compatibility Notes & Remaining Limitations
- **ControlNet / IP-Adapter Nodes:** Reference-image conditioning inside ComfyUI requires `ControlNetLoader` (plus an SDXL OpenPose ControlNet model) and/or `IPAdapterUnifiedLoader` (plus `ComfyUI_IPAdapter_plus`).Leonardo Studio probes `/object_info` via `/api/comfyui/capabilities` and gracefully falls back to text-only conditioning with a clear notice if those custom nodes/models are not installed on the target ComfyUI server.
- **Open-weight vs Commercial Models:** Even with optimal samplers, CLIP Skip -2, ControlNet, and IP-Adapter, open SDXL/Illustrious/Pony checkpoints remain bound by CLIP token limits and single-pass spatial reasoning compared with large commercial multimodal models.
