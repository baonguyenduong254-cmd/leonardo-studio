(function () {
  "use strict";

  var PAGE_SIZE = 48;
  var LLM_STORAGE_KEY = "leonardo_director_llm";
  var GEN_STORAGE_KEY = "leonardo_gen_cfg";
  var AGENT_URLS = {
    chatgpt: "https://chatgpt.com/",
    venice: "https://venice.ai/chat",
    gemini: "https://gemini.google.com/app",
  };
  var AGENT_LABELS = {
    chatgpt: "ChatGPT",
    venice: "Venice AI",
    gemini: "Gemini",
    custom: "Custom Port",
  };

  var I18N = {
    en: {
      unfilteredBadge: "Unfiltered · All Assets",
      navStudio: "Studio",
      navHistory: "History",
      navSettings: "Settings",
      phase1Tab: "Character Identity",
      phase2Tab: "Pose, Outfit & Action",
      phase3Tab: "Art Direction & Direct",
      p1Title: "Phase 1 · Create Character Identity",
      p1Sub: "Define name, hair, eyes, body silhouette & pick or upload a portrait reference.",
      newCharBtn: "+ New",
      saveCharBtn: "Save Character",
      uploadImgBtn: "Upload Face",
      idNameLabel: "Name",
      idAgeLabel: "Age / Adult Presentation",
      idHairLabel: "Hair",
      idEyesLabel: "Eyes & Face",
      idSilhouetteLabel: "Body Silhouette",
      silhouetteHint: "Quick presets or type custom",
      idVibeLabel: "Aesthetic / Extra Fixed Traits",
      portraitMarketTitle: "Portrait Supermarket (1,499 CC0 Faces)",
      clearBtn: "Clear",
      loadMoreBtn: "Load More",
      nextP2Btn: "Next: Pose, Outfit & Action →",
      p2Title: "Phase 2 · Pose, Outfit & Action",
      p2Sub: "Enter any action/desire (EN or VI, incl. NSFW) and dress the mannequin from Poses & Outfits.",
      noBg: "No BG",
      actionLabel: "Action / Desire (EN or Tiếng Việt)",
      propsLabel: "Props",
      sceneLabel: "Scene / Environment",
      tabPoses: "Poses",
      tabOutfits: "Outfits",
      uploadOutfitBtn: "+ Upload Outfit",
      backP1Btn: "← Character Identity",
      nextP3Btn: "Next: Art Direction & Direct →",
      p3Title: "Phase 3 · Art Direction & Director",
      p3Sub: "Choose visual medium, linework, shading & grading, then let Director build the final prompt.",
      modeBasic: "Basic",
      modeAdvanced: "Advanced",
      baseStyleLabel: "Base Style",
      mediumLabel: "Drawing Medium",
      lineworkLabel: "Linework",
      shadingLabel: "Shading",
      colorGradeLabel: "Color Grading",
      gradeStrengthLabel: "Strength",
      lightingLabel: "Lighting",
      cameraLabel: "Camera",
      savePresetBtn: "+ Save Preset",
      engLocal: "Smart Local",
      engChat: "Chat AI Refine",
      engLlm: "API LLM",
      directBtn: "✦ Direct Final Prompt",
      copyPromptBtn: "Copy",
      saveHistoryBtn: "Save",
      backP2Btn: "← Pose, Outfit & Action",
      sendToChatBtn: "Paste & Send to Chat →",
      mannequinTitle: "Live Mannequin",
      chatTitle: "Integrated AI Chat",
      customPortBtn: "Custom",
      attachImagesLabel: "Paste Ref Images",
      includeRefsLabel: "Include Ref URLs",
      bridgeHint: "Running in Web Browser mode. Click Paste & Send above to copy the prompt + URLs and open the AI chat tab, or run Desktop Mode (Electron) for an embedded live chat pane.",
      openTabBtn: "Open Chat Tab ↗",
      historyTitle: "Prompt History",
      historySub: "Saved mannequin + director sessions stored locally in data/studio.json.",
      llmSettingsTitle: "API Director (Optional LLM)",
      llmSettingsSub: "Connect any OpenAI-compatible endpoint (Venice API, Gemini OpenAI-compat, Ollama, LM Studio). Keys stay in your browser localStorage.",
      backupTitle: "Local Storage & Backup",
      backupSub: "Export or import studio.json (Schema v2) or open your local uploads folder.",
      exportBtn: "Export JSON",
      importBtn: "Import JSON",
      openFolderBtn: "Open Uploads Folder",
      saveBtn: "Save",
      copied: "Final prompt copied to clipboard.",
      imageCopied: "Reference image copied! Press Ctrl+V in chat to paste.",
      savedHistory: "Saved to history.",
      presetSaved: "Art Direction preset saved.",
      charSaved: "Character saved.",
      sentBrowser: "Prompt copied! Opening AI Agent tab...",
      sentElectron: "Pasted prompt + reference images into embedded chat!",
      dockTabGen: "✦ Generate (0đ)",
      dockTabChat: "💬 AI Chat",
      connectBtn: "Connect",
      ckptLabel: "Checkpoint",
      sizeLabel: "Size",
      colabHint: "Colab notebook included: colab/Leonardo_Studio_ComfyUI_Colab.ipynb",
      hfHint: "Free ZeroGPU public inference (no API key required, rate-limited by HF).",
      cfHint: "10,000 Neurons/day free (~170 FLUX images/day).",
      genBtn: "✦ Generate Image (0đ)",
      genPlaceholder: "Generated image will appear here and save to data/uploads/.",
    },
    vi: {
      unfilteredBadge: "Mở khóa · Full Tài nguyên",
      navStudio: "Studio",
      navHistory: "Lịch sử",
      navSettings: "Cài đặt",
      phase1Tab: "Tạo Nhân vật",
      phase2Tab: "Pose, Đồ & Hành động",
      phase3Tab: "Art Direction & Xuất",
      p1Title: "Phase 1 · Tạo Nhân vật & Silhouette",
      p1Sub: "Nhập tên, tóc, mắt, vóc dáng (silhouette) và chọn hoặc tải lên ảnh khuôn mặt.",
      newCharBtn: "+ Tạo mới",
      saveCharBtn: "Lưu Nhân vật",
      uploadImgBtn: "Tải ảnh mặt",
      idNameLabel: "Tên nhân vật",
      idAgeLabel: "Độ tuổi / Hình tượng trưởng thành",
      idHairLabel: "Mái tóc",
      idEyesLabel: "Mắt & Gương mặt",
      idSilhouetteLabel: "Vóc dáng (Body Silhouette)",
      silhouetteHint: "Chọn nhanh hoặc tự gõ",
      idVibeLabel: "Phong thái / Đặc điểm cố định khác",
      portraitMarketTitle: "Siêu thị Khuôn mặt (1.499 mẫu CC0)",
      clearBtn: "Bỏ chọn",
      loadMoreBtn: "Tải thêm",
      nextP2Btn: "Tiếp: Pose, Trang phục & Hành động →",
      p2Title: "Phase 2 · Pose, Trang phục & Hành động",
      p2Sub: "Nhập hành động / mong muốn (Anh hoặc Việt, kể cả NSFW) rồi gắn Pose & Trang phục cho Mannequin.",
      noBg: "Tách nền",
      actionLabel: "Hành động / Mong muốn (Anh hoặc Tiếng Việt)",
      propsLabel: "Đạo cụ (Props)",
      sceneLabel: "Bối cảnh (Scene)",
      tabPoses: "Kho Pose",
      tabOutfits: "Trang phục",
      uploadOutfitBtn: "+ Tải trang phục",
      backP1Btn: "← Nhân vật",
      nextP3Btn: "Tiếp: Art Direction & Prompt →",
      p3Title: "Phase 3 · Art Direction & Đạo diễn Prompt",
      p3Sub: "Chọn chất liệu vẽ, nét, đánh bóng, màu sắc và để Agent tổng hợp thành prompt cuối.",
      modeBasic: "Cơ bản",
      modeAdvanced: "Nâng cao",
      baseStyleLabel: "Phong cách",
      mediumLabel: "Chất liệu vẽ",
      lineworkLabel: "Nét vẽ",
      shadingLabel: "Đánh bóng",
      colorGradeLabel: "Màu sắc",
      gradeStrengthLabel: "Cường độ",
      lightingLabel: "Ánh sáng",
      cameraLabel: "Góc máy",
      savePresetBtn: "+ Lưu Preset",
      engLocal: "Tự động Local",
      engChat: "Nhờ AI Chat",
      engLlm: "API LLM",
      directBtn: "✦ Tổng hợp Prompt Cuối",
      copyPromptBtn: "Sao chép",
      saveHistoryBtn: "Lưu",
      backP2Btn: "← Pose & Trang phục",
      sendToChatBtn: "Dán & Gửi vào Chat →",
      mannequinTitle: "Mannequin Trực tiếp",
      chatTitle: "Chat AI Tích hợp",
      customPortBtn: "Cổng riêng",
      attachImagesLabel: "Dán ảnh Ref",
      includeRefsLabel: "Kèm link Ref",
      bridgeHint: "Đang chạy trên Trình duyệt Web. Bấm Dán & Gửi ở trên để chép prompt + mở tab AI, hoặc mở bản Desktop (Electron) để nhúng khung chat trực tiếp.",
      openTabBtn: "Mở Tab Chat ↗",
      historyTitle: "Lịch sử Prompt",
      historySub: "Các phiên Mannequin + Director đã lưu cục bộ trong data/studio.json.",
      llmSettingsTitle: "API Director (Tùy chọn LLM)",
      llmSettingsSub: "Kết nối endpoint chuẩn OpenAI (Venice, Gemini, Ollama, LM Studio). API key lưu tại localStorage.",
      backupTitle: "Lưu trữ Cục bộ & Sao lưu",
      backupSub: "Xuất / nhập studio.json (Schema v2) hoặc mở thư mục ảnh uploads.",
      exportBtn: "Xuất JSON",
      importBtn: "Nhập JSON",
      openFolderBtn: "Mở thư mục Uploads",
      saveBtn: "Lưu",
      copied: "Đã sao chép prompt cuối.",
      imageCopied: "Đã chép ảnh Ref! Nhấn Ctrl+V trong khung chat để dán.",
      savedHistory: "Đã lưu vào lịch sử.",
      presetSaved: "Đã lưu preset Art Direction.",
      charSaved: "Đã lưu nhân vật.",
      sentBrowser: "Đã sao chép Prompt! Đang mở tab AI Agent...",
      sentElectron: "Đã dán Prompt + ảnh Ref thẳng vào khung chat nhúng!",
      dockTabGen: "✦ Vẽ Ảnh (0đ)",
      dockTabChat: "💬 Chat AI",
      connectBtn: "Kết nối",
      ckptLabel: "Model (Checkpoint)",
      sizeLabel: "Kích thước",
      colabHint: "Colab notebook sẵn có: colab/Leonardo_Studio_ComfyUI_Colab.ipynb",
      hfHint: "ZeroGPU miễn phí công khai (không cần API key, có giới hạn lượt/ngày).",
      cfHint: "Miễn phí 10,000 Neurons/ngày (~170 ảnh FLUX/ngày).",
      genBtn: "✦ Tạo Ảnh Ngay (0đ)",
      genPlaceholder: "Ảnh tạo ra sẽ hiển thị tại đây và tự lưu vào data/uploads/.",
    },
  };

  var state = {
    schemaVersion: 2,
    characters: [],
    poses: [],
    outfits: [],
    stylePresets: [],
    settings: {
      artDirection: {
        mode: "basic",
        style: "semi_real",
        medium: "model_native",
        linework: "clean_fine_lines",
        shading: "soft_gradient",
        colorGrade: "neutral_natural",
        gradeStrength: 50,
        lighting: "auto",
        camera: "auto",
        noBg: false,
        nsfw: true,
      },
    },
    history: [],
  };

  var registry = null;
  var catalogs = { portraits: null, poses: null, outfits: null };
  var activePhase = 1;
  var activeCharId = null;
  var activeFaceRef = null; // { id, name, thumbUrl, fullUrl }
  var activePose = null;
  var activeOutfit = null;
  var lastCompiled = { prompt: "", references: [], notes: [], blocked: false };

  var p1HairFilter = "all";
  var p1Page = 1;
  var p2Tab = "poses";
  var p2Filter = "all";
  var p2AngleFilter = "all";
  var p2CategoryFilter = "all";
  var p2Page = 1;

  var activeAgent = "chatgpt";
  var activeDockTab = "generate";
  var activeGenProvider = "comfyui";
  var lastGeneratedUrl = "";
  var saveTimer = null;
  var lang = localStorage.getItem("leonardo_lang") || "en";
  var theme = localStorage.getItem("leonardo_theme") || "dark";
  var isElectron = navigator.userAgent.indexOf("Electron") !== -1;

  function $(id) {
    return document.getElementById(id);
  }

  function showToast(msg) {
    var toast = $("win-toast");
    if (!toast || !msg) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () {
      toast.hidden = true;
    }, 2600);
  }

  function applyTheme(next) {
    theme = next === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("leonardo_theme", theme);
    if ($("theme-icon")) $("theme-icon").textContent = theme === "dark" ? "☾" : "☀";
  }

  function switchView(viewId) {
    document.querySelectorAll(".win-nav-item").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-view") === viewId);
    });
    document.querySelectorAll(".view-page").forEach(function (page) {
      page.classList.toggle("active", page.id === "view-" + viewId);
    });
  }

  function switchPhase(phaseNum) {
    activePhase = Number(phaseNum) || 1;
    document.querySelectorAll(".phase-step").forEach(function (btn) {
      btn.classList.toggle("active", Number(btn.getAttribute("data-phase")) === activePhase);
    });
    document.querySelectorAll(".phase-panel").forEach(function (panel) {
      panel.classList.toggle("active", panel.id === "phase-" + activePhase);
    });
    if (activePhase === 1) {
      loadCatalog("portraits").then(renderPhase1Portraits);
    } else if (activePhase === 2) {
      loadCatalog(p2Tab).then(renderPhase2Market);
    } else if (activePhase === 3) {
      runLocalDirector();
    }
  }

  function applyTranslations() {
    var dict = I18N[lang] || I18N.en;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var k = el.getAttribute("data-i18n");
      if (dict[k]) el.textContent = dict[k];
    });
    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
    });
    populateArtSelects();
    renderDockMannequin();
    updateAgentUi();
    renderPhase1Portraits();
    renderPhase2Market();
    runLocalDirector();
  }

  // --- Phase 1: Character Identity & Silhouette ---
  function readIdentityForm() {
    var name = ($("id-name") && $("id-name").value.trim()) || "";
    var age = ($("id-age") && $("id-age").value.trim()) || "";
    var hair = ($("id-hair") && $("id-hair").value.trim()) || "";
    var eyes = ($("id-eyes") && $("id-eyes").value.trim()) || "";
    var silhouette = ($("id-silhouette") && $("id-silhouette").value.trim()) || "";
    var vibe = ($("id-vibe") && $("id-vibe").value.trim()) || "";
    var hasAny = Boolean(name || age || hair || eyes || silhouette || vibe || activeFaceRef);
    if (!hasAny) return null;
    return {
      id: activeCharId || "char-draft",
      name: name || (activeFaceRef && activeFaceRef.name) || "Character",
      age: age,
      hair: hair,
      eyes: eyes,
      silhouette: silhouette,
      vibe: vibe,
      traits: "",
      thumbUrl: activeFaceRef ? activeFaceRef.thumbUrl : "",
      imageUrl: activeFaceRef ? activeFaceRef.fullUrl || activeFaceRef.thumbUrl : "",
      source: activeFaceRef ? "market" : "custom",
    };
  }

  function loadCharacterIntoForm(ch) {
    if (!ch) return;
    activeCharId = ch.id || null;
    $("id-name").value = ch.name || "";
    $("id-age").value = ch.age || "adult";
    $("id-hair").value = ch.hair || "";
    $("id-eyes").value = ch.eyes || "";
    $("id-silhouette").value = ch.silhouette || "";
    $("id-vibe").value = ch.vibe || ch.traits || "";
    activeFaceRef = ch.portraitUrl || ch.heroUrl
      ? { id: ch.id, name: ch.name, thumbUrl: ch.portraitUrl || ch.heroUrl, fullUrl: ch.heroUrl || ch.portraitUrl }
      : null;
    renderSavedCharChips();
    renderDockMannequin();
    runLocalDirector();
  }

  function clearIdentityForm() {
    activeCharId = null;
    ["id-name", "id-age", "id-hair", "id-eyes", "id-silhouette", "id-vibe"].forEach(function (id) {
      if ($(id)) $(id).value = "";
    });
    activeFaceRef = null;
    renderSavedCharChips();
    renderDockMannequin();
    renderPhase1Portraits();
    runLocalDirector();
  }

  function saveCurrentCharacter() {
    var identity = readIdentityForm();
    if (!identity) return;
    var existing = activeCharId
      ? state.characters.find(function (c) { return c.id === activeCharId; })
      : null;
    var record = {
      id: existing ? existing.id : "char-" + Date.now(),
      name: identity.name,
      age: identity.age,
      hair: identity.hair,
      eyes: identity.eyes,
      silhouette: identity.silhouette,
      vibe: identity.vibe,
      portraitUrl: activeFaceRef ? activeFaceRef.thumbUrl : "",
      heroUrl: activeFaceRef ? activeFaceRef.fullUrl || activeFaceRef.thumbUrl : "",
      traits: [identity.age, identity.hair, identity.eyes, identity.silhouette, identity.vibe].filter(Boolean).join(", "),
      notes: "",
    };
    if (existing) {
      Object.assign(existing, record);
    } else {
      state.characters.push(record);
      activeCharId = record.id;
    }
    renderSavedCharChips();
    persistState().then(function () {
      showToast((I18N[lang] || I18N.en).charSaved);
    });
  }

  function renderSavedCharChips() {
    var box = $("saved-char-chips");
    if (!box) return;
    box.innerHTML = "";
    (state.characters || []).forEach(function (ch) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-pill" + (ch.id === activeCharId ? " active" : "");
      btn.textContent = ch.name || ch.id;
      btn.addEventListener("click", function () { loadCharacterIntoForm(ch); });
      box.appendChild(btn);
    });
  }

  function renderPhase1Portraits() {
    var filtersEl = $("p1-filters");
    var grid = $("p1-grid");
    var statusEl = $("p1-status");
    var moreWrap = $("p1-more-wrap");
    if (!filtersEl || !grid) return;

    var hairCats = [
      { id: "all", label: { en: "All", vi: "Tất cả" } },
      { id: "short", label: { en: "Short Hair", vi: "Tóc ngắn" } },
      { id: "medium", label: { en: "Medium Hair", vi: "Tóc vừa" } },
      { id: "long", label: { en: "Long Hair", vi: "Tóc dài" } },
      { id: "updo", label: { en: "Updo / Tied", vi: "Buộc / Búi" } },
    ];
    filtersEl.innerHTML = "";
    hairCats.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "filter-pill" + (c.id === p1HairFilter ? " active" : "");
      b.textContent = c.label[lang] || c.label.en;
      b.addEventListener("click", function () {
        p1HairFilter = c.id;
        p1Page = 1;
        renderPhase1Portraits();
      });
      filtersEl.appendChild(b);
    });

    var catalog = catalogs.portraits;
    if (!catalog || !Array.isArray(catalog.items)) {
      if (statusEl) statusEl.textContent = lang === "vi" ? "Đang tải kho khuôn mặt..." : "Loading portrait catalog...";
      return;
    }

    var q = ($("p1-search") && $("p1-search").value || "").trim().toLowerCase();
    var filtered = catalog.items.filter(function (item) {
      if (p1HairFilter !== "all" && item.hair !== p1HairFilter) return false;
      if (!q) return true;
      return [item.name, item.hairEn, item.traits, item.code].filter(Boolean).join(" ").toLowerCase().indexOf(q) !== -1;
    });
    var slice = filtered.slice(0, p1Page * PAGE_SIZE);
    if (statusEl) statusEl.textContent = slice.length.toLocaleString() + " / " + filtered.length.toLocaleString();
    if (moreWrap) moreWrap.hidden = slice.length >= filtered.length;

    grid.innerHTML = "";
    slice.forEach(function (item) {
      var isSel = activeFaceRef && activeFaceRef.id === item.id;
      var card = document.createElement("button");
      card.type = "button";
      card.className = "market-card" + (isSel ? " selected" : "");
      var img = document.createElement("img");
      img.className = "market-thumb";
      img.loading = "lazy";
      img.src = item.thumbUrl || item.fullUrl || "";
      img.alt = item.name || item.code;
      var title = document.createElement("div");
      title.className = "market-card-title";
      title.textContent = item.name || item.code;
      var meta = document.createElement("div");
      meta.className = "market-card-meta";
      meta.textContent = item.hairEn || "";
      card.appendChild(img);
      card.appendChild(title);
      card.appendChild(meta);
      card.addEventListener("click", function () {
        activeFaceRef = {
          id: item.id,
          name: item.name || item.code,
          thumbUrl: item.thumbUrl,
          fullUrl: item.fullUrl || item.thumbUrl,
        };
        if (!$("id-hair").value.trim() && item.hairEn) $("id-hair").value = item.hairEn.toLowerCase();
        renderPhase1Portraits();
        renderDockMannequin();
        runLocalDirector();
      });
      grid.appendChild(card);
    });
  }

  // --- Phase 2: Pose, Outfit & Action (Always Unfiltered) ---
  function renderPhase2Market() {
    document.querySelectorAll("[data-p2-tab]").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-p2-tab") === p2Tab);
    });

    var filtersEl = $("p2-filters");
    var angleEl = $("p2-angle-filters");
    var grid = $("p2-grid");
    var statusEl = $("p2-status");
    var moreWrap = $("p2-more-wrap");
    if (!filtersEl || !grid) return;

    var mainFilters = p2Tab === "poses"
      ? [
          { id: "all", label: { en: "All Lines", vi: "Tất cả" } },
          { id: "standard", label: { en: "Standard", vi: "Tiêu chuẩn" } },
          { id: "glamour", label: { en: "Glamour / NSFW", vi: "Gợi cảm / NSFW" } },
          { id: "upper", label: { en: "Upper Body", vi: "Nửa thân" } },
          { id: "duo", label: { en: "2 Characters", vi: "2 Nhân vật" } },
        ]
      : [
          { id: "all", label: { en: "All Sources", vi: "Tất cả" } },
          { id: "fashion", label: { en: "Fashion", vi: "Fashion" } },
          { id: "anime", label: { en: "Anime", vi: "Anime" } },
          { id: "gia", label: { en: "GIA Anime", vi: "GIA Anime" } },
          { id: "shisei", label: { en: "Shisei", vi: "Shisei" } },
        ];

    filtersEl.innerHTML = "";
    mainFilters.forEach(function (f) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "filter-pill" + (f.id === p2Filter ? " active" : "");
      b.textContent = f.label[lang] || f.label.en;
      b.addEventListener("click", function () {
        p2Filter = f.id;
        p2Page = 1;
        renderPhase2Market();
      });
      filtersEl.appendChild(b);
    });

    if (angleEl) {
      angleEl.innerHTML = "";
      angleEl.hidden = false;
      if (p2Tab === "poses") {
        ["all", "Front", "3/4 Diagonal", "Side", "High Angle", "Low Angle"].forEach(function (ang) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "filter-pill" + (ang === p2AngleFilter ? " active" : "");
          b.textContent = ang === "all" ? (lang === "vi" ? "Mọi góc" : "All Angles") : ang;
          b.addEventListener("click", function () {
            p2AngleFilter = ang;
            p2Page = 1;
            renderPhase2Market();
          });
          angleEl.appendChild(b);
        });
      } else {
        var outfitCats = [
          { id: "all", en: "All Categories", vi: "Mọi loại" },
          { id: "lingerie", en: "Lingerie & Sleepwear (416)", vi: "Đồ lót & Đồ ngủ (416)" },
          { id: "sexy", en: "Sexy / Glamour (279)", vi: "Đồ Sexy (279)" },
          { id: "swimwear", en: "Swimwear (141)", vi: "Đồ bơi (141)" },
          { id: "cosplay", en: "Cosplay & Uniforms (100)", vi: "Cosplay & Đồng phục (100)" },
          { id: "party", en: "Party & Evening (114)", vi: "Dạ hội / Tiệc (114)" },
          { id: "fantasy", en: "Fantasy & Traditional (152)", vi: "Cổ trang / Fantasy (152)" },
          { id: "casual", en: "Seasonal & Casual", vi: "Thường ngày & Mùa" },
        ];
        outfitCats.forEach(function (oc) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "filter-pill" + (oc.id === p2CategoryFilter ? " active" : "");
          b.textContent = lang === "vi" ? oc.vi : oc.en;
          b.addEventListener("click", function () {
            p2CategoryFilter = oc.id;
            p2Page = 1;
            renderPhase2Market();
          });
          angleEl.appendChild(b);
        });
      }
    }

    var catalog = catalogs[p2Tab];
    if (!catalog || !Array.isArray(catalog.items)) {
      if (statusEl) statusEl.textContent = lang === "vi" ? "Đang tải..." : "Loading...";
      return;
    }

    var q = ($("p2-search") && $("p2-search").value || "").trim().toLowerCase();
    // Always unfiltered (NSFW / Lingerie / Glamour included by default!)
    var filtered = catalog.items.filter(function (item) {
      if (p2Filter !== "all") {
        if (p2Tab === "poses" && item.line !== p2Filter) return false;
        if (p2Tab === "outfits" && item.source !== p2Filter) return false;
      }
      if (p2Tab === "poses" && p2AngleFilter !== "all" && item.angleEn !== p2AngleFilter) return false;
      if (p2Tab === "outfits" && p2CategoryFilter !== "all" && item.categoryKey !== p2CategoryFilter) return false;
      if (!q) return true;
      var hay = [item.name, item.categoryEn, item.category, item.angleEn, item.description, item.sourceEn, item.code]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    var slice = filtered.slice(0, p2Page * PAGE_SIZE);
    if (statusEl) statusEl.textContent = slice.length.toLocaleString() + " / " + filtered.length.toLocaleString();
    if (moreWrap) moreWrap.hidden = slice.length >= filtered.length;

    grid.innerHTML = "";
    slice.forEach(function (item) {
      var isSel = (p2Tab === "poses" ? activePose : activeOutfit) && (p2Tab === "poses" ? activePose.id : activeOutfit.id) === item.id;
      var card = document.createElement("button");
      card.type = "button";
      card.className = "market-card" + (isSel ? " selected" : "");
      var img = document.createElement("img");
      img.className = "market-thumb";
      img.loading = "lazy";
      img.src = item.thumbUrl || item.fullUrl || "";
      img.alt = item.name || item.code;
      var title = document.createElement("div");
      title.className = "market-card-title";
      title.textContent = item.name || item.code;
      var meta = document.createElement("div");
      meta.className = "market-card-meta";
      meta.textContent = p2Tab === "poses"
        ? [item.categoryEn, item.angleEn].filter(Boolean).join(" · ")
        : [item.sourceEn, item.categoryEn || item.category].filter(Boolean).join(" · ");
      card.appendChild(img);
      card.appendChild(title);
      card.appendChild(meta);
      card.addEventListener("click", function () {
        if (p2Tab === "poses") {
          activePose = {
            id: item.id,
            source: "market",
            name: item.name || item.code,
            categoryEn: item.categoryEn,
            angleEn: item.angleEn,
            isGlamour: Boolean(item.isGlamour),
            description: [item.categoryEn, item.angleEn, item.name].filter(Boolean).join(", "),
            thumbUrl: item.thumbUrl,
            imageUrl: item.fullUrl || item.thumbUrl,
          };
        } else {
          activeOutfit = {
            id: item.id,
            source: "market",
            name: item.name || item.code,
            isGlamour: Boolean(item.isGlamour),
            description: item.description || item.name,
            thumbUrl: item.thumbUrl,
            imageUrl: item.fullUrl || item.thumbUrl,
          };
        }
        renderPhase2Market();
        renderDockMannequin();
        runLocalDirector();
      });
      grid.appendChild(card);
    });
  }

  // --- Phase 3: Art Direction & Director ---
  function populateSelect(sel, items, getLabel, selectedId) {
    if (!sel) return;
    var prev = selectedId || sel.value;
    sel.innerHTML = "";
    items.forEach(function (item) {
      var opt = document.createElement("option");
      opt.value = item.id;
      opt.textContent = getLabel(item);
      if (item.id === prev) opt.selected = true;
      sel.appendChild(opt);
    });
  }

  function populateArtSelects() {
    if (!registry) return;
    var ad = state.settings.artDirection;
    var medium = (registry.drawing_medium || []).find(function (m) { return m.id === ad.medium; });
    var recShading = (medium && medium.recommendedShading) || [];

    populateSelect($("select-style"), registry.styles || [], function (i) { return (i.label && i.label[lang]) || i.id; }, ad.style);
    populateSelect($("select-medium"), registry.drawing_medium || [], function (i) { return (i.label && i.label[lang]) || i.id; }, ad.medium);
    populateSelect($("select-linework"), registry.linework || [], function (i) { return (i.label && i.label[lang]) || i.id; }, ad.linework);
    populateSelect(
      $("select-shading"),
      registry.shading || [],
      function (i) {
        var lbl = (i.label && i.label[lang]) || i.id;
        return recShading.indexOf(i.id) !== -1 ? "★ " + lbl : lbl;
      },
      ad.shading
    );
    populateSelect($("select-color-grade"), registry.color_grading || [], function (i) { return (i.label && i.label[lang]) || i.id; }, ad.colorGrade);
    populateSelect($("select-lighting"), registry.lighting || [], function (i) { return (i.label && i.label[lang]) || i.id; }, ad.lighting);
    populateSelect($("select-camera"), registry.camera || [], function (i) { return (i.label && i.label[lang]) || i.id; }, ad.camera || "auto");

    $("shading-rec-badge").hidden = recShading.indexOf(ad.shading) === -1;
    renderSwatches(ad.colorGrade);
    populateSavedPresets();
  }

  function populateSavedPresets() {
    var sel = $("select-saved-preset");
    if (!sel) return;
    sel.innerHTML = "";
    var empty = document.createElement("option");
    empty.value = "";
    empty.textContent = lang === "vi" ? "-- Preset Art Direction --" : "-- Saved Art Presets --";
    sel.appendChild(empty);
    (state.stylePresets || []).forEach(function (p) {
      var opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.name;
      sel.appendChild(opt);
    });
  }

  function renderSwatches(gradeId) {
    var box = $("grade-swatches");
    if (!box || !registry) return;
    box.innerHTML = "";
    var grade = (registry.color_grading || []).find(function (g) { return g.id === gradeId; });
    if (!grade || !Array.isArray(grade.swatches)) return;
    grade.swatches.forEach(function (hex) {
      var s = document.createElement("span");
      s.className = "swatch";
      s.style.backgroundColor = hex;
      box.appendChild(s);
    });
  }

  function updateModeVisibility() {
    var mode = state.settings.artDirection.mode || "basic";
    document.querySelectorAll("[data-mode]").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-mode") === mode);
    });
    document.querySelectorAll(".advanced-only").forEach(function (el) {
      el.classList.toggle("is-hidden", mode !== "advanced");
    });
  }

  function buildMannequin() {
    return {
      character: readIdentityForm(),
      pose: activePose,
      outfit: activeOutfit,
      props: $("input-props") ? $("input-props").value : "",
      scene: $("input-scene") ? $("input-scene").value : "",
      isolate: Boolean(state.settings.artDirection.noBg),
      nsfw: true, // Always unfiltered
      art: state.settings.artDirection,
    };
  }

  function renderDockMannequin() {
    var mq = buildMannequin();
    var ready = window.Director ? window.Director.readiness(mq) : { filled: 0, total: 4, canDirect: false };
    var pill = $("readiness-pill");
    if (pill) {
      pill.textContent = ready.filled + " / " + ready.total;
      pill.classList.toggle("ready", ready.canDirect);
    }

    var box = $("dock-slots");
    if (!box) return;
    box.innerHTML = "";
    var slots = [
      {
        key: "character",
        phase: 1,
        label: lang === "vi" ? "1 · Nhân vật" : "1 · Identity",
        val: mq.character ? mq.character.name + (mq.character.silhouette ? " · " + mq.character.silhouette : "") : "—",
        thumb: mq.character && mq.character.thumbUrl,
        icon: "👤",
        onClear: activeFaceRef ? function () { activeFaceRef = null; renderPhase1Portraits(); renderDockMannequin(); runLocalDirector(); } : null,
      },
      {
        key: "pose",
        phase: 2,
        label: lang === "vi" ? "2 · Tư thế" : "2 · Pose",
        val: mq.pose ? mq.pose.name : "—",
        thumb: mq.pose && mq.pose.thumbUrl,
        icon: "🤸",
        onClear: mq.pose ? function () { activePose = null; renderPhase2Market(); renderDockMannequin(); runLocalDirector(); } : null,
      },
      {
        key: "outfit",
        phase: 2,
        label: lang === "vi" ? "3 · Trang phục" : "3 · Outfit",
        val: mq.outfit ? mq.outfit.name : "—",
        thumb: mq.outfit && mq.outfit.thumbUrl,
        icon: "👗",
        onClear: mq.outfit ? function () { activeOutfit = null; renderPhase2Market(); renderDockMannequin(); runLocalDirector(); } : null,
      },
    ];

    slots.forEach(function (s) {
      var row = document.createElement("div");
      row.className = "dock-slot" + (s.val !== "—" ? " filled" : "");
      if (s.thumb) {
        var img = document.createElement("img");
        img.className = "dock-slot-thumb";
        img.src = s.thumb;
        img.alt = s.label;
        row.appendChild(img);
      } else {
        var ic = document.createElement("div");
        ic.className = "dock-slot-thumb";
        ic.textContent = s.icon;
        row.appendChild(ic);
      }
      var info = document.createElement("div");
      info.className = "dock-slot-info";
      var lbl = document.createElement("div");
      lbl.className = "dock-slot-label";
      lbl.textContent = s.label;
      var val = document.createElement("div");
      val.className = "dock-slot-val";
      val.textContent = s.val;
      info.appendChild(lbl);
      info.appendChild(val);
      row.appendChild(info);

      if (s.onClear) {
        var xBtn = document.createElement("button");
        xBtn.type = "button";
        xBtn.className = "win-mini-btn";
        xBtn.textContent = "×";
        xBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          s.onClear();
        });
        row.appendChild(xBtn);
      }

      row.addEventListener("click", function () { switchPhase(s.phase); });
      box.appendChild(row);
    });
  }

  function renderDirectorResult(res) {
    lastCompiled = res || { prompt: "", references: [], notes: [], blocked: false };
    if ($("prompt-preview")) $("prompt-preview").value = lastCompiled.prompt || "";

    var notesEl = $("director-notes");
    if (notesEl) {
      notesEl.innerHTML = "";
      (lastCompiled.notes || []).forEach(function (n) {
        var div = document.createElement("div");
        div.className = "note-item " + (n.level || "info");
        div.textContent = typeof n === "string" ? n : n[lang] || n.en || "";
        notesEl.appendChild(div);
      });
    }
    renderRefPills(lastCompiled.references || []);
  }

  function renderRefPills(refs) {
    var wrap = $("ref-pills-wrap");
    var bridgeRefs = $("bridge-ref-images");
    if (wrap) wrap.innerHTML = "";
    if (bridgeRefs) bridgeRefs.innerHTML = "";

    refs.forEach(function (r) {
      if (wrap) {
        var pill = document.createElement("div");
        pill.className = "ref-pill";
        var img = document.createElement("img");
        img.src = r.thumbUrl || r.url;
        img.alt = r.slot;
        var span = document.createElement("span");
        span.textContent = "Image " + r.index + " · " + r.slot;
        var copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "win-mini-btn";
        copyBtn.textContent = "Copy";
        copyBtn.addEventListener("click", function () { copyRefImageToClipboard(r.url); });
        pill.appendChild(img);
        pill.appendChild(span);
        pill.appendChild(copyBtn);
        wrap.appendChild(pill);
      }

      if (bridgeRefs) {
        var card = document.createElement("div");
        card.className = "bridge-ref-card";
        var bImg = document.createElement("img");
        bImg.src = r.thumbUrl || r.url;
        bImg.alt = r.slot;
        var bBtn = document.createElement("button");
        bBtn.type = "button";
        bBtn.className = "win-mini-btn";
        bBtn.textContent = "Copy #" + r.index;
        bBtn.addEventListener("click", function () { copyRefImageToClipboard(r.url); });
        card.appendChild(bImg);
        card.appendChild(bBtn);
        bridgeRefs.appendChild(card);
      }
    });
  }

  function runLocalDirector() {
    if (!registry || !window.Director) return;
    var mq = buildMannequin();
    var intent = $("input-intent") ? $("input-intent").value : "";
    var engine = $("select-engine") ? $("select-engine").value : "local";
    renderDirectorResult(window.Director.compile(mq, intent, registry, { engine: engine === "chat" ? "chat" : "local" }));
  }

  function runDirector() {
    if (!registry || !window.Director) return;
    var engine = $("select-engine") ? $("select-engine").value : "local";
    var mq = buildMannequin();
    var intent = $("input-intent") ? $("input-intent").value : "";
    var draftRes = window.Director.compile(mq, intent, registry, { engine: engine === "chat" ? "chat" : "local" });
    if (engine !== "llm" || draftRes.blocked) {
      renderDirectorResult(draftRes);
      return;
    }

    var llmCfg = loadLlmConfig();
    if (!llmCfg.baseUrl || !llmCfg.model) {
      showToast(lang === "vi" ? "Chưa cấu hình API LLM trong Settings — dùng Smart Local." : "Configure API LLM in Settings first — falling back to Smart Local.");
      renderDirectorResult(draftRes);
      return;
    }

    var btn = $("btn-direct");
    if (btn) btn.disabled = true;
    fetch("/api/director", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        baseUrl: llmCfg.baseUrl,
        model: llmCfg.model,
        apiKey: llmCfg.apiKey,
        messages: window.Director.buildDirectorMessages(mq, intent, draftRes.prompt, lang),
      }),
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data.error) throw new Error(data.error);
        var parsed = window.Director.parseDirectorReply(data.content);
        renderDirectorResult({
          blocked: false,
          prompt: window.Director.ensureReferenceBlock(parsed.prompt, draftRes.prompt),
          references: draftRes.references,
          notes: parsed.notes.map(function (t) { return { level: "info", en: t, vi: t }; }),
          nsfw: draftRes.nsfw,
        });
      })
      .catch(function (err) {
        showToast("API Director error: " + err.message);
        renderDirectorResult(draftRes);
      })
      .finally(function () { if (btn) btn.disabled = false; });
  }

  // --- Image Proxy, Upload & Integrated AI Chat ---
  function uploadLocalImage(file, onDone) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, dataUrl: reader.result }),
      })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res && res.ok && res.url) onDone(res.url);
          else showToast("Upload failed: " + ((res && res.error) || "error"));
        })
        .catch(function (err) { showToast("Upload error: " + err.message); });
    };
    reader.readAsDataURL(file);
  }

  function fetchImageBlobViaProxy(url) {
    var target = url && url.indexOf("/") === 0 ? url : "/api/image-proxy?url=" + encodeURIComponent(url);
    return fetch(target).then(function (r) {
      if (!r.ok) throw new Error("Proxy HTTP " + r.status);
      return r.blob();
    });
  }

  function blobToPngDataUrl(blob) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      var objUrl = URL.createObjectURL(blob);
      img.onload = function () {
        var canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || 512;
        canvas.height = img.naturalHeight || 512;
        canvas.getContext("2d").drawImage(img, 0, 0);
        URL.revokeObjectURL(objUrl);
        resolve(canvas.toDataURL("image/png"));
      };
      img.onerror = function (err) {
        URL.revokeObjectURL(objUrl);
        reject(err);
      };
      img.src = objUrl;
    });
  }

  function copyRefImageToClipboard(url) {
    fetchImageBlobViaProxy(url)
      .then(blobToPngDataUrl)
      .then(function (dUrl) { return fetch(dUrl).then(function (r) { return r.blob(); }); })
      .then(function (pngBlob) {
        if (navigator.clipboard && window.ClipboardItem) {
          return navigator.clipboard.write([new window.ClipboardItem({ "image/png": pngBlob })]);
        }
        throw new Error("Clipboard image write unavailable");
      })
      .then(function () { showToast((I18N[lang] || I18N.en).imageCopied); })
      .catch(function (err) { showToast("Could not copy image: " + err.message); });
  }

  function getAgentTargetUrl() {
    if (activeAgent === "custom") {
      return ($("input-custom-port") && $("input-custom-port").value.trim()) || "http://127.0.0.1:7860";
    }
    return AGENT_URLS[activeAgent] || AGENT_URLS.chatgpt;
  }

  function updateAgentUi() {
    document.querySelectorAll(".agent-pill").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-agent") === activeAgent);
    });
    if ($("input-custom-port")) $("input-custom-port").hidden = activeAgent !== "custom";
    var label = AGENT_LABELS[activeAgent] || "AI Agent";
    if ($("btn-send-agent")) $("btn-send-agent").textContent = (lang === "vi" ? "Dán & Gửi vào " : "Paste & Send to ") + label;
    if ($("bridge-agent-name")) $("bridge-agent-name").textContent = label;
    if ($("ai-webview")) $("ai-webview").hidden = !isElectron;
    if ($("browser-bridge-card")) $("browser-bridge-card").hidden = isElectron;
    if ($("chat-mode-sub")) {
      $("chat-mode-sub").textContent = (isElectron ? "Electron Webview · " : "Web Bridge · ") + label;
    }
  }

  function sendToActiveAgent() {
    runLocalDirector();
    var promptText = ($("prompt-preview") && $("prompt-preview").value.trim()) || "";
    if (!promptText) return;
    var includeUrls = Boolean($("toggle-include-urls") && $("toggle-include-urls").checked);
    var attachImages = Boolean($("toggle-attach-images") && $("toggle-attach-images").checked);
    var payload = window.Director
      ? window.Director.buildSendText(promptText, lastCompiled.references, includeUrls)
      : promptText;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(payload);
    }

    var wv = $("ai-webview");
    if (isElectron && wv && typeof wv.executeJavaScript === "function") {
      var refs = attachImages ? lastCompiled.references || [] : [];
      Promise.all(
        refs.map(function (r) {
          return fetchImageBlobViaProxy(r.url)
            .then(blobToPngDataUrl)
            .then(function (dataUrl) { return { name: "ref_" + r.index + "_" + r.slot + ".png", dataUrl: dataUrl }; })
            .catch(function () { return null; });
        })
      ).then(function (imgPayloads) {
        var validImgs = imgPayloads.filter(Boolean);
        var script =
          "(async function(){var txt=" + JSON.stringify(payload) + ";var imgs=" + JSON.stringify(validImgs) + ";" +
          "function b64ToFile(n,u){var p=u.split(','),m=p[0].match(/:(.*?);/)[1],b=atob(p[1]),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new File([a],n,{type:m});}" +
          "var composer=document.querySelector('#prompt-textarea, div[contenteditable=\"true\"], textarea');" +
          "if(imgs.length){var dt=new DataTransfer();imgs.forEach(function(im){dt.items.add(b64ToFile(im.name,im.dataUrl));});" +
          "var fi=document.querySelector('input[type=\"file\"]');if(fi){fi.files=dt.files;fi.dispatchEvent(new Event('change',{bubbles:true}));}" +
          "else if(composer){composer.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:dt}));}}" +
          "if(composer){composer.focus();if(composer.tagName==='TEXTAREA'){composer.value=txt;composer.dispatchEvent(new Event('input',{bubbles:true}));}else{composer.innerText=txt;composer.dispatchEvent(new InputEvent('input',{bubbles:true,data:txt}));}}" +
          "setTimeout(function(){var btn=document.querySelector('button[data-testid=\"send-button\"], button[aria-label*=\"Send\"], button[type=\"submit\"]');if(btn&&!btn.disabled)btn.click();},350);return true;})();";
        wv.executeJavaScript(script);
        showToast((I18N[lang] || I18N.en).sentElectron);
      });
      return;
    }

    window.open(getAgentTargetUrl(), "_blank", "noopener,noreferrer");
    showToast((I18N[lang] || I18N.en).sentBrowser);
  }

  // --- Catalog Loader, History & Settings ---
  function loadCatalog(name) {
    var endpoints = {
      portraits: "/api/portrait-catalog",
      poses: "/api/pose-catalog",
      outfits: "/api/outfit-catalog",
    };
    if (!endpoints[name]) return Promise.resolve(null);
    if (catalogs[name]) return Promise.resolve(catalogs[name]);
    return fetch(endpoints[name])
      .then(function (r) { return r.json(); })
      .then(function (data) {
        catalogs[name] = data;
        if (data && typeof data.total === "number" && $("count-" + name)) {
          $("count-" + name).textContent = data.total.toLocaleString();
        }
        return data;
      })
      .catch(function () { return null; });
  }

  function renderHistory() {
    var list = $("history-list");
    if (!list) return;
    list.innerHTML = "";
    (state.history || []).slice(0, 30).forEach(function (item) {
      var li = document.createElement("li");
      li.className = "history-item";
      var head = document.createElement("div");
      head.className = "row-between";
      var title = document.createElement("strong");
      title.textContent = (item.title || "Directed Prompt") + " · " + (item.createdAt || "");
      var restoreBtn = document.createElement("button");
      restoreBtn.type = "button";
      restoreBtn.className = "win-mini-btn";
      restoreBtn.textContent = lang === "vi" ? "Nạp lại" : "Restore";
      restoreBtn.addEventListener("click", function () {
        if ($("prompt-preview")) $("prompt-preview").value = item.prompt || "";
        if ($("input-intent") && item.intent !== undefined) $("input-intent").value = item.intent;
        switchView("studio");
        switchPhase(3);
      });
      head.appendChild(title);
      head.appendChild(restoreBtn);
      var pre = document.createElement("pre");
      pre.className = "history-prompt";
      pre.textContent = (item.prompt || "").slice(0, 260);
      li.appendChild(head);
      li.appendChild(pre);
      list.appendChild(li);
    });
  }

  function schedulePersist() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(persistState, 250);
  }

  function persistState() {
    return fetch("/api/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state),
    })
      .then(function (r) { return r.json(); })
      .then(function (res) { if (res && res.state) state = res.state; })
      .catch(function (err) { console.error("Save error:", err); });
  }

  function loadLlmConfig() {
    try { return JSON.parse(localStorage.getItem(LLM_STORAGE_KEY) || "{}") || {}; }
    catch (_e) { return {}; }
  }

  function syncArtControlsFromState() {
    var ad = state.settings.artDirection;
    if ($("toggle-nobg")) $("toggle-nobg").checked = Boolean(ad.noBg);
    if ($("range-grade-strength")) {
      $("range-grade-strength").value = Number(ad.gradeStrength !== undefined ? ad.gradeStrength : 50);
      $("grade-strength-val").textContent = $("range-grade-strength").value + "%";
    }
    updateModeVisibility();
    populateArtSelects();
  }

  function bindEvents() {
    document.querySelectorAll(".win-nav-item").forEach(function (btn) {
      btn.addEventListener("click", function () { switchView(btn.getAttribute("data-view")); });
    });
    document.querySelectorAll(".phase-step, [data-goto-phase]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-phase") || btn.getAttribute("data-goto-phase");
        switchPhase(target);
      });
    });

    $("btn-theme-toggle").addEventListener("click", function () {
      applyTheme(theme === "dark" ? "light" : "dark");
    });
    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        lang = btn.getAttribute("data-lang");
        localStorage.setItem("leonardo_lang", lang);
        applyTranslations();
      });
    });

    // Phase 1 Identity Events
    ["id-name", "id-age", "id-hair", "id-eyes", "id-silhouette", "id-vibe"].forEach(function (id) {
      $(id).addEventListener("input", function () {
        renderDockMannequin();
        runLocalDirector();
      });
    });
    document.querySelectorAll("[data-sil]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        $("id-silhouette").value = btn.getAttribute("data-sil");
        renderDockMannequin();
        runLocalDirector();
      });
    });
    $("btn-char-new").addEventListener("click", clearIdentityForm);
    $("btn-char-save").addEventListener("click", saveCurrentCharacter);
    $("btn-clear-face").addEventListener("click", function () {
      activeFaceRef = null;
      renderPhase1Portraits();
      renderDockMannequin();
      runLocalDirector();
    });
    $("upload-portrait-input").addEventListener("change", function (e) {
      var f = e.target.files && e.target.files[0];
      uploadLocalImage(f, function (url) {
        activeFaceRef = { id: "upload-" + Date.now(), name: f.name, thumbUrl: url, fullUrl: url };
        renderDockMannequin();
        runLocalDirector();
      });
    });
    $("p1-search").addEventListener("input", function () { p1Page = 1; renderPhase1Portraits(); });
    $("btn-p1-more").addEventListener("click", function () { p1Page += 1; renderPhase1Portraits(); });

    // Phase 2 Pose, Outfit & Action Events
    ["input-intent", "input-props", "input-scene"].forEach(function (id) {
      $(id).addEventListener("input", function () {
        renderDockMannequin();
        runLocalDirector();
      });
    });
    $("toggle-nobg").addEventListener("change", function (e) {
      state.settings.artDirection.noBg = e.target.checked;
      renderDockMannequin();
      runLocalDirector();
      schedulePersist();
    });
    document.querySelectorAll("[data-p2-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        p2Tab = btn.getAttribute("data-p2-tab");
        p2Filter = "all";
        p2AngleFilter = "all";
        p2CategoryFilter = "all";
        p2Page = 1;
        loadCatalog(p2Tab).then(renderPhase2Market);
      });
    });
    $("p2-search").addEventListener("input", function () { p2Page = 1; renderPhase2Market(); });
    $("btn-p2-more").addEventListener("click", function () { p2Page += 1; renderPhase2Market(); });
    $("btn-clear-p2").addEventListener("click", function () {
      if (p2Tab === "poses") activePose = null;
      else activeOutfit = null;
      renderPhase2Market();
      renderDockMannequin();
      runLocalDirector();
    });
    $("upload-outfit-input").addEventListener("change", function (e) {
      var f = e.target.files && e.target.files[0];
      uploadLocalImage(f, function (url) {
        activeOutfit = {
          id: "outfit-up-" + Date.now(),
          source: "custom",
          name: f.name.replace(/\.[^.]+$/, ""),
          description: "custom uploaded outfit reference",
          thumbUrl: url,
          imageUrl: url,
        };
        renderDockMannequin();
        runLocalDirector();
      });
    });

    // Phase 3 Art Direction & Director Events
    document.querySelectorAll("[data-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.settings.artDirection.mode = btn.getAttribute("data-mode");
        updateModeVisibility();
        schedulePersist();
      });
    });
    [
      ["select-style", "style"],
      ["select-medium", "medium"],
      ["select-linework", "linework"],
      ["select-shading", "shading"],
      ["select-color-grade", "colorGrade"],
      ["select-lighting", "lighting"],
      ["select-camera", "camera"],
    ].forEach(function (pair) {
      $(pair[0]).addEventListener("change", function (e) {
        state.settings.artDirection[pair[1]] = e.target.value;
        if (pair[1] === "medium") populateArtSelects();
        if (pair[1] === "colorGrade") renderSwatches(e.target.value);
        runLocalDirector();
        schedulePersist();
      });
    });
    $("range-grade-strength").addEventListener("input", function (e) {
      var val = Number(e.target.value);
      state.settings.artDirection.gradeStrength = val;
      $("grade-strength-val").textContent = val + "%";
      runLocalDirector();
      schedulePersist();
    });
    $("select-saved-preset").addEventListener("change", function (e) {
      var preset = (state.stylePresets || []).find(function (p) { return p.id === e.target.value; });
      if (!preset || !preset.artDirection) return;
      state.settings.artDirection = Object.assign({}, state.settings.artDirection, preset.artDirection);
      syncArtControlsFromState();
      runLocalDirector();
      schedulePersist();
    });
    $("btn-save-preset").addEventListener("click", function () {
      var name = window.prompt(lang === "vi" ? "Tên preset Art Direction:" : "Art Direction preset name:");
      if (!name || !name.trim()) return;
      state.stylePresets.push({ id: "preset-" + Date.now(), name: name.trim(), artDirection: Object.assign({}, state.settings.artDirection) });
      populateSavedPresets();
      persistState().then(function () { showToast((I18N[lang] || I18N.en).presetSaved); });
    });

    $("select-engine").addEventListener("change", runLocalDirector);
    $("btn-direct").addEventListener("click", runDirector);
    $("btn-copy-prompt").addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText($("prompt-preview").value);
      showToast((I18N[lang] || I18N.en).copied);
    });
    $("btn-save-history").addEventListener("click", function () {
      var ch = readIdentityForm();
      state.history.unshift({
        id: "hist-" + Date.now(),
        title: ch ? ch.name : "Custom Mannequin",
        intent: $("input-intent").value,
        prompt: $("prompt-preview").value,
        createdAt: new Date().toLocaleTimeString(),
      });
      state.history = state.history.slice(0, 50);
      renderHistory();
      persistState().then(function () { showToast((I18N[lang] || I18N.en).savedHistory); });
    });
    $("btn-send-from-p3").addEventListener("click", sendToActiveAgent);

    // Integrated AI Chat & 0đ Image Gen Events
    document.querySelectorAll("[data-dock-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () { switchDockTab(btn.getAttribute("data-dock-tab")); });
    });
    document.querySelectorAll("[data-gen-provider]").forEach(function (btn) {
      btn.addEventListener("click", function () { switchGenProvider(btn.getAttribute("data-gen-provider")); });
    });
    $("btn-comfy-connect").addEventListener("click", connectComfyUi);
    $("btn-generate-img").addEventListener("click", generateDirectImage);
    $("btn-gen-save-hist").addEventListener("click", function () {
      if (!lastGeneratedUrl) return;
      var ch = readIdentityForm();
      state.history.unshift({
        id: "hist-" + Date.now(),
        title: (ch ? ch.name : "Generated") + " [IMG]",
        intent: $("input-intent").value,
        prompt: $("prompt-preview").value,
        imageUrl: lastGeneratedUrl,
        createdAt: new Date().toLocaleTimeString(),
      });
      state.history = state.history.slice(0, 50);
      renderHistory();
      persistState().then(function () { showToast((I18N[lang] || I18N.en).savedHistory); });
    });
    ["gen-comfy-url", "gen-hf-space", "gen-cf-account", "gen-cf-token"].forEach(function (id) {
      if ($(id)) $(id).addEventListener("change", saveGenConfig);
    });

    document.querySelectorAll(".agent-pill").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeAgent = btn.getAttribute("data-agent");
        updateAgentUi();
        if (isElectron && $("ai-webview")) $("ai-webview").src = getAgentTargetUrl();
      });
    });
    $("btn-send-agent").addEventListener("click", sendToActiveAgent);
    $("btn-open-agent-tab").addEventListener("click", function () {
      window.open(getAgentTargetUrl(), "_blank", "noopener,noreferrer");
    });
    $("btn-reload-webview").addEventListener("click", function () {
      var wv = $("ai-webview");
      if (wv && typeof wv.reload === "function") wv.reload();
    });

    // Settings
    $("btn-save-llm").addEventListener("click", function () {
      localStorage.setItem(LLM_STORAGE_KEY, JSON.stringify({
        baseUrl: $("cfg-base-url").value.trim(),
        model: $("cfg-model").value.trim(),
        apiKey: $("cfg-api-key").value.trim(),
      }));
      showToast(lang === "vi" ? "Đã lưu cấu hình API Director." : "API Director settings saved.");
    });
    $("btn-export").addEventListener("click", function () { window.location.href = "/api/export"; });
    $("input-import-json").addEventListener("change", function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          state = JSON.parse(reader.result);
          persistState().then(function () {
            if (state.characters && state.characters[0]) loadCharacterIntoForm(state.characters[0]);
            syncArtControlsFromState();
            renderHistory();
            runLocalDirector();
            showToast("Imported studio.json");
          });
        } catch (err) { showToast("Invalid JSON: " + err.message); }
      };
      reader.readAsText(file);
    });
    $("btn-open-uploads").addEventListener("click", function () { fetch("/api/open-folder", { method: "POST" }); });
  }

  function switchDockTab(tab) {
    activeDockTab = tab === "chat" ? "chat" : "generate";
    document.querySelectorAll("[data-dock-tab]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-dock-tab") === activeDockTab);
    });
    document.querySelectorAll(".dock-panel").forEach(function (p) {
      p.classList.toggle("active", p.id === "dock-panel-" + activeDockTab);
    });
  }

  function switchGenProvider(provider) {
    activeGenProvider = provider || "comfyui";
    document.querySelectorAll("[data-gen-provider]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-gen-provider") === activeGenProvider);
    });
    if ($("cfg-gen-comfyui")) $("cfg-gen-comfyui").hidden = activeGenProvider !== "comfyui";
    if ($("cfg-gen-hf")) $("cfg-gen-hf").hidden = activeGenProvider !== "hf_space";
    if ($("cfg-gen-cf")) $("cfg-gen-cf").hidden = activeGenProvider !== "cloudflare";
    saveGenConfig();
  }

  function saveGenConfig() {
    localStorage.setItem(
      GEN_STORAGE_KEY,
      JSON.stringify({
        provider: activeGenProvider,
        comfyUrl: $("gen-comfy-url") ? $("gen-comfy-url").value.trim() : "",
        hfSpace: $("gen-hf-space") ? $("gen-hf-space").value.trim() : "black-forest-labs/FLUX.1-schnell",
        cfAccount: $("gen-cf-account") ? $("gen-cf-account").value.trim() : "",
        cfToken: $("gen-cf-token") ? $("gen-cf-token").value.trim() : "",
      })
    );
  }

  function loadGenConfig() {
    try { return JSON.parse(localStorage.getItem(GEN_STORAGE_KEY) || "{}") || {}; }
    catch (_e) { return {}; }
  }

  function connectComfyUi() {
    var baseUrl = ($("gen-comfy-url") && $("gen-comfy-url").value.trim()) || "";
    if (!baseUrl) {
      showToast(lang === "vi" ? "Hãy dán URL ComfyUI từ Colab." : "Paste your Colab ComfyUI URL first.");
      return;
    }
    saveGenConfig();
    var btn = $("btn-comfy-connect");
    if (btn) btn.disabled = true;
    fetch("/api/comfyui/models?baseUrl=" + encodeURIComponent(baseUrl))
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (!data.ok) throw new Error(data.error || "Connection failed");
        var sel = $("gen-comfy-ckpt");
        if (sel) {
          sel.innerHTML = "";
          (data.models || []).forEach(function (m) {
            var opt = document.createElement("option");
            opt.value = m;
            opt.textContent = m;
            sel.appendChild(opt);
          });
        }
        showToast((lang === "vi" ? "Đã kết nối ComfyUI: " : "Connected ComfyUI: ") + (data.models || []).length + " models");
      })
      .catch(function (err) { showToast("ComfyUI: " + err.message); })
      .finally(function () { if (btn) btn.disabled = false; });
  }

  function generateDirectImage() {
    runLocalDirector();
    var promptText = ($("prompt-preview") && $("prompt-preview").value.trim()) || "";
    if (!promptText) return;

    var sizeVal = ($("gen-size") && $("gen-size").value) || "832x1216";
    var parts = sizeVal.split("x");
    var width = Number(parts[0]) || 832;
    var height = Number(parts[1]) || 1216;

    var body = {
      provider: activeGenProvider,
      prompt: promptText,
      negativePrompt: $("gen-neg") ? $("gen-neg").value : "",
      baseUrl: $("gen-comfy-url") ? $("gen-comfy-url").value.trim() : "",
      checkpoint: $("gen-comfy-ckpt") ? $("gen-comfy-ckpt").value : "",
      width: width,
      height: height,
      steps: activeGenProvider === "hf_space"
        ? Number(($("gen-hf-steps") && $("gen-hf-steps").value) || 4)
        : Number(($("gen-steps") && $("gen-steps").value) || 24),
      cfg: Number(($("gen-cfg") && $("gen-cfg").value) || 5.5),
      space: ($("gen-hf-space") && $("gen-hf-space").value.trim()) || "black-forest-labs/FLUX.1-schnell",
      accountId: $("gen-cf-account") ? $("gen-cf-account").value.trim() : "",
      apiToken: $("gen-cf-token") ? $("gen-cf-token").value.trim() : "",
    };

    var btn = $("btn-generate-img");
    var ph = $("gen-placeholder");
    if (btn) btn.disabled = true;
    if (ph) {
      ph.hidden = false;
      ph.textContent = lang === "vi" ? "Đang vẽ ảnh trên GPU miễn phí..." : "Generating image on free GPU...";
    }
    if ($("gen-result-img")) $("gen-result-img").hidden = true;
    if ($("gen-result-actions")) $("gen-result-actions").hidden = true;

    fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (!data.ok || !data.url) throw new Error(data.error || "Generation failed");
        lastGeneratedUrl = data.url;
        if (ph) ph.hidden = true;
        if ($("gen-result-img")) {
          $("gen-result-img").src = data.url;
          $("gen-result-img").hidden = false;
        }
        if ($("btn-gen-download")) $("btn-gen-download").href = data.url;
        if ($("btn-gen-open")) $("btn-gen-open").href = data.url;
        if ($("gen-result-actions")) $("gen-result-actions").hidden = false;
        showToast(lang === "vi" ? "Đã tạo & lưu ảnh vào data/uploads/" : "Image generated & saved to data/uploads/");
      })
      .catch(function (err) {
        if (ph) {
          ph.hidden = false;
          ph.textContent = "Error: " + err.message;
        }
        showToast("Generate error: " + err.message);
      })
      .finally(function () { if (btn) btn.disabled = false; });
  }

  function init() {
    if (isElectron) document.documentElement.classList.add("is-electron");
    applyTheme(theme);

    var llmCfg = loadLlmConfig();
    if ($("cfg-base-url")) $("cfg-base-url").value = llmCfg.baseUrl || "";
    if ($("cfg-model")) $("cfg-model").value = llmCfg.model || "";
    if ($("cfg-api-key")) $("cfg-api-key").value = llmCfg.apiKey || "";

    var genCfg = loadGenConfig();
    if ($("gen-comfy-url") && genCfg.comfyUrl) $("gen-comfy-url").value = genCfg.comfyUrl;
    if ($("gen-hf-space") && genCfg.hfSpace) $("gen-hf-space").value = genCfg.hfSpace;
    if ($("gen-cf-account") && genCfg.cfAccount) $("gen-cf-account").value = genCfg.cfAccount;
    if ($("gen-cf-token") && genCfg.cfToken) $("gen-cf-token").value = genCfg.cfToken;
    switchGenProvider(genCfg.provider || "comfyui");
    switchDockTab("generate");

    bindEvents();
    Promise.all([
      fetch("/api/state").then(function (r) { return r.json(); }),
      fetch("/data/art-direction-presets.json").then(function (r) { return r.json(); }),
    ])
      .then(function (results) {
        state = results[0] || state;
        registry = results[1];
        if (state.characters && state.characters[0]) loadCharacterIntoForm(state.characters[0]);
        else renderSavedCharChips();
        syncArtControlsFromState();
        renderHistory();
        applyTranslations();
        loadCatalog("portraits").then(renderPhase1Portraits);
        loadCatalog("poses");
        loadCatalog("outfits");
      })
      .catch(function (err) { console.error("Init error:", err); });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
