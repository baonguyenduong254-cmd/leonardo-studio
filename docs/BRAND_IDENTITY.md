# Leonardo Atelier — Brand Identity System (`v1.1.0`)

Reusable visual identity for **Leonardo Studio** and future Leonardo creative/AI products.

## 1. Brand Aesthetic
- **Theme:** *Obsidian, Antique Gold & Royal Burgundy — Medieval Atelier*
- **Mood:** Editorial craftsmanship, illuminated manuscript precision, dark velvet elegance with razor-sharp contrast and legible modern ergonomics.

## 2. Core Palette Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `--bg-mica` (Obsidian Black) | `#0B090A` | Root frame, Electron titlebar & navigation background |
| `--bg-layer` (Velvet Charcoal) | `#141012` | Workspace canvas & modal surfaces |
| `--bg-card-solid` (Smoked Onyx) | `#1A1417` | Primary card containers & pipeline panes |
| `--bg-input` (Ink Well) | `#0F0C0E` | Textareas, selects, prompt code editors |
| `--accent` (Antique Gold) | `#C9A24D` | Active borders, focus rings, step indicators, icons, brand crests |
| `--accent-hover` (Burnished Gold) | `#E2BE6B` | Hover highlights, active titles, illuminated badges |
| `--burgundy` (Royal Burgundy) | `#6E1423` | Primary CTA fill, heraldic accents, active nav sheen |
| `--burgundy-bright` (Crimson Velvet) | `#8C1D30` | Primary button hover & selected emblem fields |
| `--text` (Warm Parchment) | `#F3ECE1` | Primary readable UI copy |
| `--text-sec` (Aged Vellum) | `#B9AA96` | Secondary labels, helper copy, metadata |

### Light Theme Variant — *Illuminated Parchment*
- Canvas: `#F5EFE4` | Card: `#FCF9F2` | Primary Accent: `#6E1423` (Royal Burgundy) | Trim: `#9A7428` (Antique Gold) | Text: `#1C1416`.

## 3. Typography
- **Display / Brand Wordmarks / Section Titles:** `Cinzel` (`500`, `600`, `700`), fallback `Georgia, "Times New Roman", serif`. Uppercase tracking (`0.04em`–`0.08em`) reserved for brand headers and major titles.
- **UI Body & Controls:** `"Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif` at crisp `13px`.
- **Prompt Code & Diagnostics:** `"Cascadia Code", "Consolas", monospace` for compiled prompts, weights `(tag:1.15)`, `BREAK`, and ComfyUI workflow JSON.

## 4. Emblem & App Icon
- **Vector Master (Web / Titlebar / Favicon):** `public/assets/leonardo-crest.svg`
- **Desktop Raster Icon (Electron / Windows / Taskbar):** `public/assets/leonardo-crest.png`
- **Geometry:** Gothic heraldic shield in Royal Burgundy bordered in Antique Gold, enclosing an ornate monogram **L** intertwined with a golden quill nib and Renaissance compass ring on an Obsidian Black rounded crest plate.
