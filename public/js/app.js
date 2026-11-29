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

  var BASE_I18N = {
    en: {
      modeCreate: "Create Mode",
      modeModify: "Modify Studio",
      modeVault: "Character Vault",
      unfilteredBadge: "Unfiltered · All Assets",
      navStudio: "Studio",
      navHistory: "History",
      navSettings: "Settings",
      phase1Tab: "Identity",
      phase2AnchorsTab: "Portrait & Hero",
      phase3SceneTab: "Pose & Outfit",
      phase4ArtTab: "Art & Direct",
      p1Title: "Identity",
      p1Sub: "",
      newCharBtn: "+ New",
      saveCharBtn: "Save to Vault",
      uploadImgBtn: "Upload Face",
      idNameLabel: "Name",
      idAgeLabel: "Age / Adult Presentation",
      idHairLabel: "Hair",
      idEyesLabel: "Eyes & Face",
      idSilhouetteLabel: "Body Silhouette",
      silhouetteHint: "",
      idVibeLabel: "Fixed Traits / Aesthetic",
      sigOutfitLabel: "Signature Outfit Summary",
      portraitMarketTitle: "Portrait Supermarket (1,499 Faces)",
      clearBtn: "Clear",
      loadMoreBtn: "Load More",
      nextP2AnchorsBtn: "Next: Portrait & Hero →",
      p2LabTitle: "Portrait & Hero",
      p2LabSub: "",
      card2ATitle: "2A · Canonical Portrait",
      card2BTitle: "2B · Canonical Hero Shot",
      compilePortraitBtn: "Compile Portrait",
      compileHeroBtn: "Compile Hero",
      pinPortraitBtn: "Pin Upload",
      pinHeroBtn: "Pin Upload",
      pinGeneratedBtn: "Pin Generated",
      backP1Btn: "← Identity",
      openModifyBtn: "Modify Studio →",
      nextP3SceneBtn: "Next: Pose & Outfit →",
      p2Title: "Pose & Outfit",
      p2Sub: "",
      noBg: "No BG",
      actionLabel: "Action / Desire (EN or VI)",
      propsLabel: "Props",
      sceneLabel: "Scene / Environment",
      tabPoses: "Poses",
      tabOutfits: "Outfits",
      uploadOutfitBtn: "+ Upload Outfit",
      backP2AnchorsBtn: "← Portrait & Hero",
      nextP4Btn: "Next: Art Direction →",
      p3Title: "Art Direction",
      p3Sub: "",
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
      savePresetBtn: "+ Save",
      backP3Btn: "← Pose & Outfit",
      sendToChatBtn: "Paste & Send to Chat →",
      modStep1: "Source & Lock",
      modStep2: "Delta Workbench",
      modStep3: "Edit Director",
      m1Title: "M1 · Character Source & Identity Lock",
      m1Sub: "Pick a saved character from Vault or upload an existing image, then lock what stays unchanged.",
      modSrcVault: "From Vault",
      modSrcUpload: "Quick Upload",
      identityLockTitle: "Identity Lock Matrix",
      m2Title: "M2 · Delta Edit Workbench",
      m2Sub: "Toggle Modify only on the parts you want changed; everything else stays locked.",
      saveVariantBtn: "Save Result as Variant",
      vaultTitle: "Character Vault",
      vaultSub: "All saved characters with Canonical Portrait & Hero anchors and Modify Variants.",
      engLocal: "Smart Local",
      engChat: "Chat AI Refine",
      engLlm: "API LLM",
      directBtn: "✦ Direct Final Prompt",
      copyPromptBtn: "Copy",
      saveHistoryBtn: "Save",
      mannequinTitle: "Live Mannequin",
      dockTabGen: "✦ Generate (0đ)",
      dockTabChat: "💬 AI Chat",
      connectBtn: "Connect",
      ckptLabel: "Checkpoint",
      sizeLabel: "Size",
      colabHint: "Colab notebook included: colab/Leonardo_Studio_ComfyUI_Colab.ipynb",
      hfHint: "Free ZeroGPU public inference (no API key required, rate-limited by HF).",
      cfHint: "10,000 Neurons/day free (~170 FLUX images/day).",
      transpilerTitle: "Prompt Transpiler",
      transpilePullBtn: "Pull from Studio",
      transpileRunBtn: "⚡ Transpile for Model",
      genBtn: "✦ Generate Image (0đ)",
      genPlaceholder: "Ready to render",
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
      backupSub: "Export or import studio.json (Schema v3) or open your local uploads folder.",
      exportBtn: "Export JSON",
      importBtn: "Import JSON",
      openFolderBtn: "Open Uploads Folder",
      saveBtn: "Save",
      copied: "Final prompt copied to clipboard.",
      imageCopied: "Reference image copied! Press Ctrl+V in chat to paste.",
      savedHistory: "Saved to history.",
      presetSaved: "Art Direction preset saved.",
      charSaved: "Character saved to Vault.",
      sentBrowser: "Prompt copied! Opening AI Agent tab...",
      sentElectron: "Pasted prompt + reference images into embedded chat!",
    },
    vi: {
      modeCreate: "Tạo nhân vật mới",
      modeModify: "Modify Studio",
      modeVault: "Kho nhân vật",
      unfilteredBadge: "Mở khóa · Full Tài nguyên",
      navStudio: "Studio",
      navHistory: "Lịch sử",
      navSettings: "Cài đặt",
      phase1Tab: "Nhân vật",
      phase2AnchorsTab: "Portrait & Hero",
      phase3SceneTab: "Pose & Đồ",
      phase4ArtTab: "Art & Xuất",
      p1Title: "Nhân vật & Vóc dáng",
      p1Sub: "",
      newCharBtn: "+ Tạo mới",
      saveCharBtn: "Lưu vào Kho",
      uploadImgBtn: "Tải ảnh mặt",
      idNameLabel: "Tên nhân vật",
      idAgeLabel: "Độ tuổi (18+)",
      idHairLabel: "Mái tóc",
      idEyesLabel: "Mắt & Gương mặt",
      idSilhouetteLabel: "Vóc dáng",
      silhouetteHint: "",
      idVibeLabel: "Đặc điểm cố định",
      sigOutfitLabel: "Trang phục đặc trưng",
      portraitMarketTitle: "Siêu thị Khuôn mặt (1.499 mẫu)",
      clearBtn: "Bỏ chọn",
      loadMoreBtn: "Tải thêm",
      nextP2AnchorsBtn: "Tiếp: Portrait & Hero →",
      p2LabTitle: "Portrait & Hero",
      p2LabSub: "",
      card2ATitle: "2A · Portrait Chuẩn",
      card2BTitle: "2B · Hero Shot Chuẩn",
      compilePortraitBtn: "Tạo Portrait",
      compileHeroBtn: "Tạo Hero",
      pinPortraitBtn: "Chốt ảnh lên",
      pinHeroBtn: "Chốt ảnh lên",
      pinGeneratedBtn: "Chốt ảnh vừa vẽ",
      backP1Btn: "← Nhân vật",
      openModifyBtn: "Mở Modify Studio →",
      nextP3SceneBtn: "Tiếp: Pose & Đồ →",
      p2Title: "Pose & Trang phục",
      p2Sub: "",
      noBg: "Tách nền",
      actionLabel: "Hành động / Mong muốn",
      propsLabel: "Đạo cụ",
      sceneLabel: "Bối cảnh",
      tabPoses: "Kho Pose",
      tabOutfits: "Trang phục",
      uploadOutfitBtn: "+ Tải trang phục",
      backP2AnchorsBtn: "← Portrait & Hero",
      nextP4Btn: "Tiếp: Art Direction →",
      p3Title: "Art Direction",
      p3Sub: "",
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
      savePresetBtn: "+ Lưu",
      backP3Btn: "← Pose & Đồ",
      sendToChatBtn: "Dán & Gửi vào Chat →",
      modStep1: "Nguồn & Khóa",
      modStep2: "Chỉnh sửa Delta",
      modStep3: "Xuất Prompt sửa",
      m1Title: "M1 · Nguồn nhân vật & Khóa danh tính",
      m1Sub: "Chọn nhân vật từ Kho hoặc tải ảnh có sẵn lên, sau đó bật công tắc khóa các phần cần giữ nguyên.",
      modSrcVault: "Từ Kho nhân vật",
      modSrcUpload: "Tải ảnh ngoài",
      identityLockTitle: "Ma trận Khóa Danh tính",
      m2Title: "M2 · Khu vực thay đổi (Delta)",
      m2Sub: "Chỉ bật Modify ở những phần muốn thay đổi; phần còn lại được giữ nguyên.",
      saveVariantBtn: "Lưu làm Variant của nhân vật",
      vaultTitle: "Kho Nhân vật (Character Vault)",
      vaultSub: "Toàn bộ nhân vật đã lưu kèm ảnh Portrait & Hero chuẩn và các bản Variant.",
      engLocal: "Tự động Local",
      engChat: "Nhờ AI Chat",
      engLlm: "API LLM",
      directBtn: "✦ Tổng hợp Prompt Cuối",
      copyPromptBtn: "Sao chép",
      saveHistoryBtn: "Lưu",
      mannequinTitle: "Mannequin Trực tiếp",
      dockTabGen: "✦ Vẽ Ảnh (0đ)",
      dockTabChat: "💬 Chat AI",
      connectBtn: "Kết nối",
      ckptLabel: "Model (Checkpoint)",
      sizeLabel: "Kích thước",
      colabHint: "Colab notebook sẵn có: colab/Leonardo_Studio_ComfyUI_Colab.ipynb",
      hfHint: "ZeroGPU miễn phí công khai (không cần API key, có giới hạn lượt/ngày).",
      cfHint: "Miễn phí 10,000 Neurons/ngày (~170 ảnh FLUX/ngày).",
      transpilerTitle: "Chuyển hóa Prompt",
      transpilePullBtn: "Lấy từ Studio",
      transpileRunBtn: "⚡ Chuyển hóa cho Model",
      genBtn: "✦ Tạo Ảnh Ngay (0đ)",
      genPlaceholder: "Sẵn sàng tạo ảnh",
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
      backupSub: "Xuất / nhập studio.json (Schema v3) hoặc mở thư mục ảnh uploads.",
      exportBtn: "Xuất JSON",
      importBtn: "Nhập JSON",
      openFolderBtn: "Mở thư mục Uploads",
      saveBtn: "Lưu",
      copied: "Đã sao chép prompt cuối.",
      imageCopied: "Đã chép ảnh Ref! Nhấn Ctrl+V trong khung chat để dán.",
      savedHistory: "Đã lưu vào lịch sử.",
      presetSaved: "Đã lưu preset Art Direction.",
      charSaved: "Đã lưu nhân vật vào Kho.",
      sentBrowser: "Đã sao chép Prompt! Đang mở tab AI Agent...",
      sentElectron: "Đã dán Prompt + ảnh Ref thẳng vào khung chat nhúng!",
    },
  };

  var state = {
    schemaVersion: 3,
    ui: { activeMode: "create", activeCreatePhase: 1, activeModifyStep: 1, lang: "en" },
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
        artisticIntent: "auto",
      },
    },
    modifyDraft: {
      sourceType: "vault",
      characterId: null,
      externalPrimaryRef: null,
      externalPortraitRef: null,
      locks: { lockFace: true, lockHair: true, lockBody: true, lockTraits: true, lockStyle: false },
      deltas: {
        outfit: { enabled: false, refUrl: null, text: "" },
        pose: { enabled: false, refUrl: null, camera: "" },
        expressionHair: { enabled: false, expression: "", hairOverride: "" },
        actionProps: { enabled: false, action: "", props: "" },
        sceneLighting: { enabled: false, scene: "", lighting: "", noBg: false },
        artDirection: { enabled: false },
      },
    },
    history: [],
  };

  var registry = null;
  var catalogs = { portraits: null, poses: null, outfits: null };
  var studioMode = "create";
  var activePhase = 1;
  var activeModifyStep = 1;
  var activeCharId = null;
  var activeFaceRef = null;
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
  var lastDiagnostics = null;
  var saveTimer = null;
  var persistSeq = 0;
  var manualPromptOverride = false;
  var lang = localStorage.getItem("leonardo_lang") || "en";
  var theme = localStorage.getItem("leonardo_theme") || "dark";
  var isElectron = navigator.userAgent.indexOf("Electron") !== -1;

  function $(id) { return document.getElementById(id); }

  function showToast(msg) {
    var toast = $("win-toast");
    if (!toast || !msg) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toast.hidden = true; }, 2600);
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

  function switchStudioMode(mode) {
    studioMode = mode === "modify" || mode === "vault" ? mode : "create";
    document.querySelectorAll("[data-studio-mode]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-studio-mode") === studioMode);
    });
    document.querySelectorAll(".mode-container").forEach(function (c) {
      c.classList.toggle("active", c.id === "mode-" + studioMode);
    });
    if ($("shared-director-box")) {
      $("shared-director-box").hidden = studioMode === "vault";
    }
    if (studioMode === "vault") renderVaultGrid();
    if (studioMode === "modify") {
      populateModifyCharSelect();
      runModifyDirector();
    } else if (studioMode === "create") {
      runCreateDirector();
    }
    renderDockMannequin();
  }

  function switchPhase(phaseNum) {
    activePhase = Number(phaseNum) || 1;
    document.querySelectorAll("[data-phase]").forEach(function (btn) {
      btn.classList.toggle("active", Number(btn.getAttribute("data-phase")) === activePhase);
    });
    document.querySelectorAll(".phase-panel").forEach(function (panel) {
      panel.classList.toggle("active", panel.id === "phase-" + activePhase);
    });
    if (activePhase === 1) loadCatalog("portraits").then(renderPhase1Portraits);
    else if (activePhase === 2) renderAnchorLab();
    else if (activePhase === 3) loadCatalog(p2Tab).then(renderPhase3Market);
    else if (activePhase === 4) runCreateDirector();
  }

  function switchModifyStep(stepNum) {
    activeModifyStep = Number(stepNum) || 1;
    document.querySelectorAll("[data-modify-step]").forEach(function (btn) {
      btn.classList.toggle("active", Number(btn.getAttribute("data-modify-step")) === activeModifyStep);
    });
    document.querySelectorAll(".modify-panel").forEach(function (panel) {
      panel.classList.toggle("active", panel.id === "modify-step-" + activeModifyStep);
    });
    if (activeModifyStep === 3) runModifyDirector();
  }

  function applyTranslations() {
    var dict = BASE_I18N[lang] || BASE_I18N.en;
    var refinerI18n = (window.LeonardoArtisticRefiner && window.LeonardoArtisticRefiner.I18N_ARTISTIC_INTENT[lang]) || {};
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var k = el.getAttribute("data-i18n");
      if (dict[k]) el.textContent = dict[k];
      else if (k && k.indexOf("artisticIntent.") === 0 && refinerI18n[k.slice(15)]) {
        el.textContent = refinerI18n[k.slice(15)];
      }
    });
    if ($("artistic-intent-select") && refinerI18n.label) {
      var lbl = document.querySelector('label[for="artistic-intent-select"]');
      if (lbl) lbl.textContent = refinerI18n.label;
      if ($("artistic-classification-panel")) {
        var h = $("artistic-classification-panel").querySelector("strong");
        if (h && refinerI18n.panelTitle) h.textContent = refinerI18n.panelTitle;
      }
      Array.from($("artistic-intent-select").options).forEach(function (opt) {
        var key = "intent_" + opt.value;
        if (refinerI18n[key]) opt.textContent = refinerI18n[key];
      });
    }
    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
    });
    populateArtSelects();
    renderDockMannequin();
    updateAgentUi();
    renderPhase1Portraits();
    renderPhase3Market();
    if (studioMode === "modify") runModifyDirector();
    else runCreateDirector();
  }

  // --- Character Identity & Vault Helpers ---
  function getCurrentVaultCharacter() {
    return activeCharId ? state.characters.find(function (c) { return c.id === activeCharId; }) || null : null;
  }

  var DEFAULT_ADULT_AGE = "24-year-old adult";

  function readIdentityForm() {
    var name = ($("id-name") && $("id-name").value.trim()) || "";
    var age = ($("id-age") && $("id-age").value.trim()) || "";
    var hair = ($("id-hair") && $("id-hair").value.trim()) || "";
    var eyes = ($("id-eyes") && $("id-eyes").value.trim()) || "";
    var silhouette = ($("id-silhouette") && $("id-silhouette").value.trim()) || "";
    var vibe = ($("id-vibe") && $("id-vibe").value.trim()) || "";
    var sigOutfit = ($("id-signature-outfit") && $("id-signature-outfit").value.trim()) || "";
    var saved = getCurrentVaultCharacter();
    var hasCustomAge = Boolean(age && age !== DEFAULT_ADULT_AGE);
    var hasAny = Boolean(name || hasCustomAge || hair || eyes || silhouette || vibe || sigOutfit || activeFaceRef);
    if (!hasAny) return null;
    return {
      id: activeCharId || "char-draft",
      name: name || (activeFaceRef && activeFaceRef.name) || "Character",
      age: age || DEFAULT_ADULT_AGE,
      hair: hair,
      eyes: eyes,
      eyesFace: eyes,
      silhouette: silhouette,
      bodySilhouette: silhouette,
      vibe: vibe,
      fixedTraits: vibe,
      signatureOutfit: sigOutfit,
      traits: "",
      faceRef: activeFaceRef ? activeFaceRef.fullUrl || activeFaceRef.thumbUrl : "",
      thumbUrl: activeFaceRef ? activeFaceRef.thumbUrl : "",
      imageUrl: activeFaceRef ? activeFaceRef.fullUrl || activeFaceRef.thumbUrl : "",
      anchors: (saved && saved.anchors) || { portrait: null, hero: null },
      variants: (saved && saved.variants) || [],
      source: activeFaceRef ? "market" : "custom",
    };
  }

  function loadCharacterIntoForm(ch) {
    if (!ch) return;
    activeCharId = ch.id || null;
    $("id-name").value = ch.name || "";
    $("id-age").value = ch.age || DEFAULT_ADULT_AGE;
    $("id-hair").value = ch.hair || "";
    $("id-eyes").value = ch.eyesFace || ch.eyes || "";
    $("id-silhouette").value = ch.bodySilhouette || ch.silhouette || "";
    $("id-vibe").value = ch.fixedTraits || ch.vibe || ch.traits || "";
    if ($("id-signature-outfit")) $("id-signature-outfit").value = ch.signatureOutfit || "";
    var faceUrl = (ch.anchors && ch.anchors.portrait && ch.anchors.portrait.imageUrl) || ch.faceRef || ch.portraitUrl || ch.heroUrl || "";
    activeFaceRef = faceUrl ? { id: ch.id, name: ch.name, thumbUrl: faceUrl, fullUrl: faceUrl } : null;
    renderSavedCharChips();
    renderAnchorLab();
    renderDockMannequin();
    runCreateDirector();
  }

  function clearIdentityForm() {
    activeCharId = null;
    ["id-name", "id-hair", "id-eyes", "id-silhouette", "id-vibe", "id-signature-outfit"].forEach(function (id) {
      if ($(id)) $(id).value = "";
    });
    if ($("id-age")) $("id-age").value = DEFAULT_ADULT_AGE;
    activeFaceRef = null;
    renderSavedCharChips();
    renderAnchorLab();
    renderDockMannequin();
    renderPhase1Portraits();
    runCreateDirector();
  }

  function ensureSavedCharacterRecord() {
    var identity = readIdentityForm();
    if (!identity) return Promise.resolve(null);
    var existing = getCurrentVaultCharacter();
    var nowIso = new Date().toISOString();
    var record = {
      id: existing ? existing.id : "char_" + Date.now(),
      name: identity.name,
      age: identity.age,
      hair: identity.hair,
      eyesFace: identity.eyes,
      bodySilhouette: identity.silhouette,
      fixedTraits: identity.vibe,
      signatureOutfit: identity.signatureOutfit,
      faceRef: activeFaceRef ? activeFaceRef.fullUrl || activeFaceRef.thumbUrl : "",
      portraitUrl: activeFaceRef ? activeFaceRef.thumbUrl : "",
      heroUrl: (existing && existing.heroUrl) || "",
      anchors: (existing && existing.anchors) || { portrait: null, hero: null },
      variants: (existing && existing.variants) || [],
      traits: [identity.age, identity.hair, identity.eyes, identity.silhouette, identity.vibe].filter(Boolean).join(", "),
      createdAt: (existing && existing.createdAt) || nowIso,
      updatedAt: nowIso,
    };
    if (existing) Object.assign(existing, record);
    else {
      state.characters.push(record);
      activeCharId = record.id;
    }
    renderSavedCharChips();
    populateModifyCharSelect();
    return persistState().then(function () { return record; });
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

  // --- Phase 2: Portrait & Hero Lab ---
  function renderAnchorLab() {
    var ch = getCurrentVaultCharacter();
    var anchors = (ch && ch.anchors) || {};
    var pUrl = anchors.portrait && anchors.portrait.imageUrl;
    var hUrl = anchors.hero && anchors.hero.imageUrl;
    var count = (pUrl ? 1 : 0) + (hUrl ? 1 : 0);
    if ($("anchor-status-pill")) {
      $("anchor-status-pill").textContent = count + " / 2 Anchors";
      $("anchor-status-pill").classList.toggle("ready", count === 2);
    }
    if ($("badge-portrait-pinned")) $("badge-portrait-pinned").textContent = pUrl ? "Pinned ✓" : "Pending";
    if ($("badge-hero-pinned")) $("badge-hero-pinned").textContent = hUrl ? "Pinned ✓" : "Pending";

    if ($("preview-anchor-portrait")) {
      $("preview-anchor-portrait").innerHTML = pUrl ? '<img src="' + pUrl + '" alt="Canonical Portrait" />' : "No Portrait pinned";
    }
    if ($("preview-anchor-hero")) {
      $("preview-anchor-hero").innerHTML = hUrl ? '<img src="' + hUrl + '" alt="Canonical Hero" />' : "No Hero pinned";
    }
  }

  function compileAnchorPrompt(anchorType) {
    var ch = readIdentityForm() || {};
    var anchorOpts = anchorType === "portrait"
      ? {
          framing: $("anchor-p-framing") ? $("anchor-p-framing").value : "Bust-Up Portrait",
          lighting: $("anchor-p-lighting") ? $("anchor-p-lighting").value : "",
          expression: $("anchor-p-expression") ? $("anchor-p-expression").value : "",
        }
      : {
          shot: $("anchor-h-shot") ? $("anchor-h-shot").value : "Full-Body Heroic Stance",
          signatureOutfitText: ($("anchor-h-outfit") && $("anchor-h-outfit").value.trim()) || ch.signatureOutfit || "",
          signatureOutfitRef: activeOutfit ? activeOutfit.imageUrl || activeOutfit.thumbUrl : null,
          heroPoseRef: activePose ? activePose.imageUrl || activePose.thumbUrl : null,
        };

    var plan = window.Director.resolveDirectorPlan({
      compileMode: anchorType,
      character: ch,
      anchorOpts: anchorOpts,
      artDirection: state.settings.artDirection,
    });
    var rawPrompt = window.Director.compileStudioPrompt({
      plan: plan,
      character: ch,
      anchorOpts: anchorOpts,
      registry: registry,
    });
    applyAndRenderFinalPrompt(rawPrompt, plan.refs, plan.warnings.map(function (w) { return { level: "warning", en: w, vi: w }; }), {
      character: ch,
      outfitText: anchorOpts.signatureOutfitText || "",
      actionText: anchorOpts.expression || anchorOpts.shot || "",
    });
  }

  function pinAnchor(anchorType, payload) {
    ensureSavedCharacterRecord().then(function (record) {
      if (!record) {
        showToast(lang === "vi" ? "Hãy nhập tên nhân vật ở Phase 1 trước." : "Enter a character name in Phase 1 first.");
        return;
      }
      var reqBody = Object.assign({
        anchorType: anchorType,
        prompt: $("prompt-preview") ? $("prompt-preview").value : "",
        framing: $("anchor-p-framing") ? $("anchor-p-framing").value : "",
        lighting: $("anchor-p-lighting") ? $("anchor-p-lighting").value : "",
        shot: $("anchor-h-shot") ? $("anchor-h-shot").value : "",
      }, payload);

      fetch("/api/characters/" + encodeURIComponent(record.id) + "/anchor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reqBody),
      })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (!res.ok) throw new Error(res.error || "Pin failed");
          state = res.state;
          renderAnchorLab();
          renderDockMannequin();
          showToast(anchorType.toUpperCase() + " pinned ✓");
        })
        .catch(function (err) { showToast("Pin error: " + err.message); });
    });
  }

  // --- Phase 1 & Phase 3 Supermarkets ---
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
      b.addEventListener("click", function () { p1HairFilter = c.id; p1Page = 1; renderPhase1Portraits(); });
      filtersEl.appendChild(b);
    });

    var catalog = catalogs.portraits;
    if (!catalog || !Array.isArray(catalog.items)) return;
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
        activeFaceRef = { id: item.id, name: item.name || item.code, thumbUrl: item.thumbUrl, fullUrl: item.fullUrl || item.thumbUrl };
        if (!$("id-hair").value.trim() && item.hairEn) $("id-hair").value = item.hairEn.toLowerCase();
        renderPhase1Portraits();
        renderDockMannequin();
        runCreateDirector();
      });
      grid.appendChild(card);
    });
  }

  function renderPhase3Market() {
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
      b.addEventListener("click", function () { p2Filter = f.id; p2Page = 1; renderPhase3Market(); });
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
          b.addEventListener("click", function () { p2AngleFilter = ang; p2Page = 1; renderPhase3Market(); });
          angleEl.appendChild(b);
        });
      } else {
        [
          { id: "all", en: "All Categories", vi: "Mọi loại" },
          { id: "lingerie", en: "Lingerie & Sleepwear (416)", vi: "Đồ lót & Đồ ngủ (416)" },
          { id: "sexy", en: "Sexy / Glamour (279)", vi: "Đồ Sexy (279)" },
          { id: "swimwear", en: "Swimwear (141)", vi: "Đồ bơi (141)" },
          { id: "cosplay", en: "Cosplay & Uniforms (100)", vi: "Cosplay & Đồng phục (100)" },
          { id: "party", en: "Party & Evening (114)", vi: "Dạ hội / Tiệc (114)" },
          { id: "fantasy", en: "Fantasy & Traditional (152)", vi: "Cổ trang / Fantasy (152)" },
          { id: "casual", en: "Seasonal & Casual", vi: "Thường ngày & Mùa" },
        ].forEach(function (oc) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "filter-pill" + (oc.id === p2CategoryFilter ? " active" : "");
          b.textContent = lang === "vi" ? oc.vi : oc.en;
          b.addEventListener("click", function () { p2CategoryFilter = oc.id; p2Page = 1; renderPhase3Market(); });
          angleEl.appendChild(b);
        });
      }
    }

    var catalog = catalogs[p2Tab];
    if (!catalog || !Array.isArray(catalog.items)) return;
    var q = ($("p2-search") && $("p2-search").value || "").trim().toLowerCase();
    var filtered = catalog.items.filter(function (item) {
      if (p2Filter !== "all") {
        if (p2Tab === "poses" && item.line !== p2Filter) return false;
        if (p2Tab === "outfits" && item.source !== p2Filter) return false;
      }
      if (p2Tab === "poses" && p2AngleFilter !== "all" && item.angleEn !== p2AngleFilter) return false;
      if (p2Tab === "outfits" && p2CategoryFilter !== "all" && item.categoryKey !== p2CategoryFilter) return false;
      if (!q) return true;
      return [item.name, item.categoryEn, item.category, item.angleEn, item.description, item.sourceEn, item.code]
        .filter(Boolean).join(" ").toLowerCase().indexOf(q) !== -1;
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
            id: item.id, source: "market", name: item.name || item.code, categoryEn: item.categoryEn, angleEn: item.angleEn,
            isGlamour: Boolean(item.isGlamour), description: [item.categoryEn, item.angleEn, item.name].filter(Boolean).join(", "),
            thumbUrl: item.thumbUrl, imageUrl: item.fullUrl || item.thumbUrl,
          };
        } else {
          activeOutfit = {
            id: item.id, source: "market", name: item.name || item.code, isGlamour: Boolean(item.isGlamour),
            description: item.description || item.name, thumbUrl: item.thumbUrl, imageUrl: item.fullUrl || item.thumbUrl,
          };
        }
        renderPhase3Market();
        renderDockMannequin();
        runCreateDirector();
      });
      grid.appendChild(card);
    });
  }

  // --- Art Direction Controls & Director + Artistic Refiner ---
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
    populateSelect($("select-shading"), registry.shading || [], function (i) {
      var lbl = (i.label && i.label[lang]) || i.id;
      return recShading.indexOf(i.id) !== -1 ? "★ " + lbl : lbl;
    }, ad.shading);
    populateSelect($("select-color-grade"), registry.color_grading || [], function (i) { return (i.label && i.label[lang]) || i.id; }, ad.colorGrade);
    populateSelect($("select-lighting"), registry.lighting || [], function (i) { return (i.label && i.label[lang]) || i.id; }, ad.lighting);
    populateSelect($("select-camera"), registry.camera || [], function (i) { return (i.label && i.label[lang]) || i.id; }, ad.camera || "auto");
    if ($("artistic-intent-select")) $("artistic-intent-select").value = ad.artisticIntent || "auto";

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
    empty.textContent = lang === "vi" ? "-- Preset --" : "-- Presets --";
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

  function applyModelAwareCompilation(basePrompt, mq, intent, notes) {
    var fam = ($("target-model-family") && $("target-model-family").value) || "commercial_nl";
    var tier = ($("render-quality-tier") && $("render-quality-tier").value) || "balanced";
    if (!window.LeonardoModelCompiler) return basePrompt;

    var res = window.LeonardoModelCompiler.compileForModelFamily({
      family: fam,
      qualityTier: tier,
      mannequin: mq,
      intent: intent,
      registry: registry,
      commercialPrompt: basePrompt,
    });
    if ($("gen-neg") && res.negativePrompt !== undefined) {
      $("gen-neg").value = res.negativePrompt;
    }
    if (res.warnings && res.warnings.length && Array.isArray(notes)) {
      res.warnings.forEach(function (w) { notes.push({ level: "info", en: w, vi: w }); });
    }
    return res.positivePrompt || basePrompt;
  }

  function applyQualityProfileToSampler() {
    if (!window.LeonardoModelCompiler) return;
    var fam = ($("target-model-family") && $("target-model-family").value) || "sdxl_photoreal";
    var tier = ($("render-quality-tier") && $("render-quality-tier").value) || "balanced";
    var p = window.LeonardoModelCompiler.getQualityProfile(fam, tier);
    if ($("gen-steps")) $("gen-steps").value = p.steps;
    if ($("gen-cfg")) $("gen-cfg").value = p.cfg;
    if ($("gen-sampler") && p.sampler) $("gen-sampler").value = p.sampler;
    if ($("gen-scheduler") && p.scheduler) $("gen-scheduler").value = p.scheduler;
    if ($("gen-clip-skip")) $("gen-clip-skip").value = p.clipSkip || 1;
    if ($("chk-upscale")) $("chk-upscale").checked = Boolean(p.upscale);
    if ($("gen-size")) {
      var targetSize = p.width + "x" + p.height;
      if (Array.from($("gen-size").options).some(function (o) { return o.value === targetSize; })) {
        $("gen-size").value = targetSize;
      }
    }
  }

  function applyAndRenderFinalPrompt(basePrompt, refs, notes, artisticCtx) {
    var provider = activeDockTab === "chat" ? activeAgent : "custom";
    var artistic = window.Director.applyArtisticRefinement(basePrompt, {
      character: artisticCtx.character || {},
      outfitText: artisticCtx.outfitText || "",
      actionText: artisticCtx.actionText || "",
      sceneText: artisticCtx.sceneText || "",
      artisticIntent: ($("artistic-intent-select") && $("artistic-intent-select").value) || "auto",
      provider: provider,
      isRealPerson: false,
    });

    var noteList = (notes || []).slice();
    var refinedOrBase = artistic.blocked ? "" : (artistic.prompt || basePrompt);
    var finalPrompt = artistic.blocked
      ? ""
      : applyModelAwareCompilation(refinedOrBase, artisticCtx.mannequin || { character: artisticCtx.character, art: state.settings.artDirection }, artisticCtx.actionText || "", noteList);

    lastCompiled = {
      blocked: Boolean(artistic.blocked),
      prompt: finalPrompt,
      references: refs || [],
      notes: noteList,
    };
    if ($("prompt-preview")) $("prompt-preview").value = lastCompiled.prompt;

    renderClassificationPanel(artistic.classification, artistic.compatibility, artistic.blocked);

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

    // Safety gate: disable Send/Generate when blocked
    if ($("btn-generate-img")) $("btn-generate-img").disabled = lastCompiled.blocked;
    if ($("btn-send-agent")) $("btn-send-agent").disabled = lastCompiled.blocked;
    if ($("btn-send-from-p3")) $("btn-send-from-p3").disabled = lastCompiled.blocked;
  }

  function renderClassificationPanel(cls, compat, blocked) {
    var badgesEl = $("classification-badges");
    var warnEl = $("provider-compatibility-warnings");
    var statusPill = $("compat-status-pill");
    if (!badgesEl || !warnEl || !cls) return;

    var refI18n = (window.LeonardoArtisticRefiner && window.LeonardoArtisticRefiner.I18N_ARTISTIC_INTENT[lang]) || {};
    var statusKey = compat ? "status_" + compat.status : "status_compatible";
    if (statusPill) statusPill.textContent = refI18n[statusKey] || (compat && compat.status) || "Compatible";

    badgesEl.innerHTML = "";
    [
      { label: refI18n.dimAttire || "Attire", val: refI18n["attire_" + cls.attire] || cls.attire, cls: "" },
      { label: refI18n.dimNudity || "Nudity", val: refI18n["nudity_" + (cls.nudity || "none")] || cls.nudity || "none", cls: "" },
      { label: refI18n.dimPurpose || "Purpose", val: refI18n["purpose_" + (cls.artisticPurpose || "portrait")] || cls.artisticPurpose || "portrait", cls: "" },
      { label: refI18n.dimIntent || "Intent", val: refI18n["intent_" + cls.artisticIntent] || cls.artisticIntent, cls: "" },
      { label: refI18n.dimSexual || "Sexual", val: refI18n["sexual_" + cls.sexualContent] || cls.sexualContent, cls: cls.sexualContent === "explicit" ? "warn" : "" },
      { label: refI18n.dimAdult || "Age", val: refI18n["adult_" + cls.adultStatus] || cls.adultStatus, cls: cls.adultStatus === "minor_risk" ? "danger" : (cls.adultStatus === "unknown" ? "warn" : "") },
    ].forEach(function (b) {
      var span = document.createElement("span");
      span.className = "class-badge " + b.cls;
      span.textContent = b.label + ": " + b.val;
      badgesEl.appendChild(span);
    });

    warnEl.innerHTML = "";
    ((compat && compat.warnings) || []).forEach(function (w) {
      var div = document.createElement("div");
      div.className = "note-item " + (blocked ? "error" : "warning");
      div.textContent = w[lang] || w.en || "";
      warnEl.appendChild(div);
    });
  }

  function syncArtStateFromDom() {
    var ad = state.settings.artDirection;
    if ($("select-style") && $("select-style").value) ad.style = $("select-style").value;
    if ($("select-medium") && $("select-medium").value) ad.medium = $("select-medium").value;
    if ($("select-linework") && $("select-linework").value) ad.linework = $("select-linework").value;
    if ($("select-shading") && $("select-shading").value) ad.shading = $("select-shading").value;
    if ($("select-color-grade") && $("select-color-grade").value) ad.colorGrade = $("select-color-grade").value;
    if ($("select-lighting") && $("select-lighting").value) ad.lighting = $("select-lighting").value;
    if ($("select-camera") && $("select-camera").value) ad.camera = $("select-camera").value;
    if ($("artistic-intent-select") && $("artistic-intent-select").value) ad.artisticIntent = $("artistic-intent-select").value;
    if ($("toggle-nobg")) ad.noBg = Boolean($("toggle-nobg").checked);
    if ($("range-grade-strength")) ad.gradeStrength = Number($("range-grade-strength").value || 50);
  }

  function runCreateDirector(opts) {
    if (!registry || !window.Director) return;
    var preserve = Boolean(opts && opts.preserveOverride);
    if (!preserve) manualPromptOverride = false;
    syncArtStateFromDom();
    var mq = {
      character: readIdentityForm(),
      pose: activePose,
      outfit: activeOutfit,
      props: $("input-props") ? $("input-props").value : "",
      scene: $("input-scene") ? $("input-scene").value : "",
      isolate: Boolean(state.settings.artDirection.noBg),
      nsfw: true,
      art: state.settings.artDirection,
    };
    var intent = $("input-intent") ? $("input-intent").value : "";
    var engine = $("select-engine") ? $("select-engine").value : "local";
    var compiled = window.Director.compile(mq, intent, registry, { engine: engine === "chat" ? "chat" : "local" });
    var ageFallback = ($("id-age") && $("id-age").value.trim()) || DEFAULT_ADULT_AGE;
    var existingOverride = preserve && manualPromptOverride && $("prompt-preview") ? $("prompt-preview").value : null;
    applyAndRenderFinalPrompt(compiled.prompt, compiled.references, compiled.notes, {
      mannequin: mq,
      character: mq.character || { age: ageFallback },
      outfitText: (mq.outfit && (mq.outfit.description || mq.outfit.name)) || (mq.character && mq.character.signatureOutfit) || "",
      actionText: intent,
      sceneText: mq.scene,
    });
    if (existingOverride && !lastCompiled.blocked) {
      lastCompiled.prompt = existingOverride;
      if ($("prompt-preview")) $("prompt-preview").value = existingOverride;
    }
  }

  // --- Modify Studio Logic ---
  function populateModifyCharSelect() {
    var sel = $("mod-select-char");
    if (!sel) return;
    var prev = state.modifyDraft.characterId || sel.value;
    sel.innerHTML = "";
    (state.characters || []).forEach(function (ch) {
      var opt = document.createElement("option");
      opt.value = ch.id;
      opt.textContent = ch.name || ch.id;
      if (ch.id === prev) opt.selected = true;
      sel.appendChild(opt);
    });
    if (!state.modifyDraft.characterId && state.characters[0]) {
      state.modifyDraft.characterId = state.characters[0].id;
    }
  }

  function syncModifyDraftFromDom() {
    var d = state.modifyDraft;
    d.characterId = $("mod-select-char") ? $("mod-select-char").value : d.characterId;
    d.locks = {
      lockFace: Boolean($("lock-face") && $("lock-face").checked),
      lockHair: Boolean($("lock-hair") && $("lock-hair").checked),
      lockBody: Boolean($("lock-body") && $("lock-body").checked),
      lockTraits: Boolean($("lock-traits") && $("lock-traits").checked),
      lockStyle: Boolean($("lock-style") && $("lock-style").checked),
    };
    d.deltas.outfit.enabled = Boolean($("delta-outfit-on") && $("delta-outfit-on").checked);
    d.deltas.outfit.text = $("delta-outfit-text") ? $("delta-outfit-text").value : "";
    d.deltas.pose.enabled = Boolean($("delta-pose-on") && $("delta-pose-on").checked);
    d.deltas.pose.camera = $("delta-pose-camera") ? $("delta-pose-camera").value : "";
    d.deltas.expressionHair.enabled = Boolean($("delta-expr-on") && $("delta-expr-on").checked);
    d.deltas.expressionHair.expression = $("delta-expr-text") ? $("delta-expr-text").value : "";
    d.deltas.expressionHair.hairOverride = $("delta-hair-text") ? $("delta-hair-text").value : "";
    d.deltas.actionProps.enabled = Boolean($("delta-action-on") && $("delta-action-on").checked);
    d.deltas.actionProps.action = $("delta-action-text") ? $("delta-action-text").value : "";
    d.deltas.actionProps.props = $("delta-props-text") ? $("delta-props-text").value : "";
    d.deltas.sceneLighting.enabled = Boolean($("delta-scene-on") && $("delta-scene-on").checked);
    d.deltas.sceneLighting.scene = $("delta-scene-text") ? $("delta-scene-text").value : "";
    d.deltas.sceneLighting.lighting = $("delta-lighting-text") ? $("delta-lighting-text").value : "";
    d.deltas.sceneLighting.noBg = Boolean($("delta-nobg") && $("delta-nobg").checked);
    d.deltas.artDirection.enabled = Boolean($("delta-ad-on") && $("delta-ad-on").checked);
  }

  function runModifyDirector() {
    if (!registry || !window.Director) return;
    syncModifyDraftFromDom();
    var d = state.modifyDraft;
    var ch = d.sourceType === "vault"
      ? (state.characters || []).find(function (c) { return c.id === d.characterId; }) || {}
      : { name: "Uploaded Character", age: "24" };

    var plan = window.Director.resolveDirectorPlan({
      compileMode: "modify",
      character: ch,
      modifyDraft: d,
      artDirection: state.settings.artDirection,
    });
    var rawPrompt = window.Director.compileStudioPrompt({
      plan: plan,
      character: ch,
      modifyDraft: d,
      registry: registry,
    });
    applyAndRenderFinalPrompt(rawPrompt, plan.refs, plan.warnings.map(function (w) { return { level: "warning", en: w, vi: w }; }), {
      character: ch,
      outfitText: d.deltas.outfit.enabled ? d.deltas.outfit.text : (ch.signatureOutfit || ""),
      actionText: d.deltas.actionProps.enabled ? d.deltas.actionProps.action : "",
      sceneText: d.deltas.sceneLighting.enabled ? d.deltas.sceneLighting.scene : "",
    });
    renderDockMannequin();
  }

  function saveCurrentAsVariant() {
    var d = state.modifyDraft;
    var chId = d.sourceType === "vault" ? d.characterId : null;
    if (!chId) {
      showToast(lang === "vi" ? "Chọn nhân vật trong Vault (hoặc bấm Promote to Vault) trước." : "Select a Vault character (or Promote to Vault) first.");
      return;
    }
    var label = window.prompt(lang === "vi" ? "Tên biến thể (Variant):" : "Variant label:", "Modified Variant");
    if (!label) return;
    fetch("/api/characters/" + encodeURIComponent(chId) + "/variants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: label,
        imageUrl: lastGeneratedUrl || "",
        locks: d.locks,
        deltas: d.deltas,
        compiledPrompt: $("prompt-preview") ? $("prompt-preview").value : "",
      }),
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.error);
        state = res.state;
        showToast("Variant saved ✓");
      })
      .catch(function (err) { showToast("Variant error: " + err.message); });
  }

  // --- Character Vault ---
  function renderVaultGrid() {
    var grid = $("vault-grid");
    if (!grid) return;
    grid.innerHTML = "";
    (state.characters || []).forEach(function (ch) {
      var card = document.createElement("div");
      card.className = "vault-card";
      var pUrl = (ch.anchors && ch.anchors.portrait && ch.anchors.portrait.imageUrl) || ch.portraitUrl || "";
      var hUrl = (ch.anchors && ch.anchors.hero && ch.anchors.hero.imageUrl) || ch.heroUrl || "";
      var thumbs = document.createElement("div");
      thumbs.className = "vault-thumbs";
      thumbs.innerHTML =
        (pUrl ? '<img src="' + pUrl + '" alt="Portrait" />' : '<div class="anchor-preview-box">No Portrait</div>') +
        (hUrl ? '<img src="' + hUrl + '" alt="Hero" />' : '<div class="anchor-preview-box">No Hero</div>');
      var title = document.createElement("strong");
      title.textContent = ch.name || ch.id;
      var meta = document.createElement("div");
      meta.className = "card-sub";
      meta.textContent = (ch.bodySilhouette || "—") + " · " + ((ch.variants && ch.variants.length) || 0) + " variants";

      var actions = document.createElement("div");
      actions.className = "row-gap";
      var btnAnchors = document.createElement("button");
      btnAnchors.type = "button";
      btnAnchors.className = "win-btn";
      btnAnchors.textContent = "Edit Anchors";
      btnAnchors.addEventListener("click", function () {
        loadCharacterIntoForm(ch);
        switchStudioMode("create");
        switchPhase(2);
      });
      var btnMod = document.createElement("button");
      btnMod.type = "button";
      btnMod.className = "win-btn primary";
      btnMod.textContent = "Modify Studio";
      btnMod.addEventListener("click", function () {
        state.modifyDraft.sourceType = "vault";
        state.modifyDraft.characterId = ch.id;
        switchStudioMode("modify");
        switchModifyStep(2);
      });
      actions.appendChild(btnAnchors);
      actions.appendChild(btnMod);
      card.appendChild(thumbs);
      card.appendChild(title);
      card.appendChild(meta);
      card.appendChild(actions);
      grid.appendChild(card);
    });
  }

  // --- Dock Mannequin + Ref Pills ---
  function renderDockMannequin() {
    var box = $("dock-slots");
    if (!box) return;
    box.innerHTML = "";
    var ch = studioMode === "modify"
      ? (state.characters || []).find(function (c) { return c.id === state.modifyDraft.characterId; })
      : readIdentityForm();
    var pUrl = (ch && ch.anchors && ch.anchors.portrait && ch.anchors.portrait.imageUrl) || (ch && ch.thumbUrl);
    var hUrl = (ch && ch.anchors && ch.anchors.hero && ch.anchors.hero.imageUrl);
    var isAnchored = Boolean(pUrl && hUrl);

    if ($("readiness-pill")) {
      $("readiness-pill").textContent = isAnchored ? "Anchored ✓" : (ch ? "Active" : "Empty");
      $("readiness-pill").classList.toggle("ready", Boolean(ch));
    }

    var slots = [
      { label: "1 · Identity", val: ch ? ch.name + (isAnchored ? " [Anchored]" : "") : "—", thumb: pUrl || hUrl, icon: "👤", click: function () { switchStudioMode("create"); switchPhase(1); } },
      { label: "2 · Pose", val: activePose ? activePose.name : "—", thumb: activePose && activePose.thumbUrl, icon: "🤸", click: function () { switchStudioMode("create"); switchPhase(3); } },
      { label: "3 · Outfit", val: activeOutfit ? activeOutfit.name : "—", thumb: activeOutfit && activeOutfit.thumbUrl, icon: "👗", click: function () { switchStudioMode("create"); switchPhase(3); } },
    ];
    slots.forEach(function (s) {
      var row = document.createElement("div");
      row.className = "dock-slot" + (s.val !== "—" ? " filled" : "");
      if (s.thumb) {
        var img = document.createElement("img");
        img.className = "dock-slot-thumb";
        img.src = s.thumb;
        row.appendChild(img);
      } else {
        var ic = document.createElement("div");
        ic.className = "dock-slot-thumb";
        ic.textContent = s.icon;
        row.appendChild(ic);
      }
      var info = document.createElement("div");
      info.className = "dock-slot-info";
      info.innerHTML = '<div class="dock-slot-label">' + s.label + '</div><div class="dock-slot-val">' + s.val + "</div>";
      row.appendChild(info);
      row.addEventListener("click", s.click);
      box.appendChild(row);
    });
  }

  function renderRefPills(refs) {
    var wrap = $("ref-pills-wrap");
    var bridgeRefs = $("bridge-ref-images");
    if (wrap) wrap.innerHTML = "";
    if (bridgeRefs) bridgeRefs.innerHTML = "";

    refs.forEach(function (r) {
      var idx = r.index || r.slot;
      var roleLabel = typeof r.role === "string" ? r.role : (r.slot || "ref");
      if (wrap) {
        var pill = document.createElement("div");
        pill.className = "ref-pill";
        pill.innerHTML = '<img src="' + (r.thumbUrl || r.url) + '" alt="Ref" /><span>Image ' + idx + " · " + roleLabel + "</span>";
        var copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "win-mini-btn";
        copyBtn.textContent = "Copy";
        copyBtn.addEventListener("click", function () { copyRefImageToClipboard(r.url); });
        pill.appendChild(copyBtn);
        wrap.appendChild(pill);
      }
      if (bridgeRefs) {
        var card = document.createElement("div");
        card.className = "bridge-ref-card";
        card.innerHTML = '<img src="' + (r.thumbUrl || r.url) + '" alt="Ref" />';
        var bBtn = document.createElement("button");
        bBtn.type = "button";
        bBtn.className = "win-mini-btn";
        bBtn.textContent = "Copy #" + idx;
        bBtn.addEventListener("click", function () { copyRefImageToClipboard(r.url); });
        card.appendChild(bBtn);
        bridgeRefs.appendChild(card);
      }
    });
  }

  // --- Shared Generate (0đ), Chat Paste, Upload, History, Settings ---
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
          else showToast("Upload failed");
        });
    };
    reader.readAsDataURL(file);
  }

  function fetchImageBlobViaProxy(url) {
    var target = url && url.indexOf("/") === 0 ? url : "/api/image-proxy?url=" + encodeURIComponent(url);
    return fetch(target).then(function (r) { if (!r.ok) throw new Error("Proxy HTTP " + r.status); return r.blob(); });
  }

  function blobToPngDataUrl(blob) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      var objUrl = URL.createObjectURL(blob);
      img.onload = function () {
        var c = document.createElement("canvas");
        c.width = img.naturalWidth || 512;
        c.height = img.naturalHeight || 512;
        c.getContext("2d").drawImage(img, 0, 0);
        URL.revokeObjectURL(objUrl);
        resolve(c.toDataURL("image/png"));
      };
      img.onerror = function (err) { URL.revokeObjectURL(objUrl); reject(err); };
      img.src = objUrl;
    });
  }

  function copyRefImageToClipboard(url) {
    fetchImageBlobViaProxy(url)
      .then(blobToPngDataUrl)
      .then(function (d) { return fetch(d).then(function (r) { return r.blob(); }); })
      .then(function (blob) { return navigator.clipboard.write([new window.ClipboardItem({ "image/png": blob })]); })
      .then(function () { showToast((BASE_I18N[lang] || BASE_I18N.en).imageCopied); })
      .catch(function (err) { showToast("Copy failed: " + err.message); });
  }

  function getAgentTargetUrl() {
    if (activeAgent === "custom") return ($("input-custom-port") && $("input-custom-port").value.trim()) || "http://127.0.0.1:7860";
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
  }

  function sendToActiveAgent() {
    if (lastCompiled.blocked) {
      showToast(lang === "vi" ? "Prompt đang bị chặn bởi quy tắc an toàn." : "Prompt is blocked by safety rules.");
      return;
    }
    var promptText = ($("prompt-preview") && $("prompt-preview").value.trim()) || "";
    if (!promptText) {
      if (studioMode === "modify") runModifyDirector();
      else runCreateDirector();
      promptText = ($("prompt-preview") && $("prompt-preview").value.trim()) || "";
    }
    if (!promptText) {
      showToast(lang === "vi" ? "Chưa có prompt để gửi. Hãy chọn nhân vật, pose hoặc trang phục trước." : "No prompt ready to send yet.");
      return;
    }
    var includeUrls = Boolean($("toggle-include-urls") && $("toggle-include-urls").checked);
    var attachImages = Boolean($("toggle-attach-images") && $("toggle-attach-images").checked);
    var payload = window.Director.buildSendText(promptText, lastCompiled.references, includeUrls);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(payload);

    var wv = $("ai-webview");
    if (isElectron && wv && typeof wv.executeJavaScript === "function") {
      var refs = attachImages ? (lastCompiled.references || []) : [];
      Promise.all(refs.map(function (r) {
        return fetchImageBlobViaProxy(r.url).then(blobToPngDataUrl).then(function (dataUrl) {
          return { name: "image_" + (r.index || r.slot) + ".png", dataUrl: dataUrl };
        }).catch(function () { return null; });
      })).then(function (imgs) {
        var validImgs = imgs.filter(Boolean);
        var script = "(async function(){var txt=" + JSON.stringify(payload) + ";var imgs=" + JSON.stringify(validImgs) + ";" +
          "function b64ToFile(n,u){var p=u.split(','),m=p[0].match(/:(.*?);/)[1],b=atob(p[1]),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new File([a],n,{type:m});}" +
          "var composer=document.querySelector('#prompt-textarea, div[contenteditable=\"true\"], textarea');" +
          "if(imgs.length){var dt=new DataTransfer();imgs.forEach(function(im){dt.items.add(b64ToFile(im.name,im.dataUrl));});" +
          "var fi=document.querySelector('input[type=\"file\"]');if(fi){fi.files=dt.files;fi.dispatchEvent(new Event('change',{bubbles:true}));}" +
          "else if(composer){composer.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:dt}));}}" +
          "if(composer){composer.focus();if(composer.tagName==='TEXTAREA'){composer.value=txt;composer.dispatchEvent(new Event('input',{bubbles:true}));}else{composer.innerText=txt;composer.dispatchEvent(new InputEvent('input',{bubbles:true,data:txt}));}}" +
          "setTimeout(function(){var btn=document.querySelector('button[data-testid=\"send-button\"], button[aria-label*=\"Send\"], button[type=\"submit\"]');if(btn&&!btn.disabled)btn.click();},350);return true;})();";
        wv.executeJavaScript(script);
        showToast((BASE_I18N[lang] || BASE_I18N.en).sentElectron);
      });
      return;
    }
    window.open(getAgentTargetUrl(), "_blank", "noopener,noreferrer");
    showToast((BASE_I18N[lang] || BASE_I18N.en).sentBrowser);
  }

  function switchDockTab(tab) {
    activeDockTab = tab === "chat" ? "chat" : "generate";
    document.querySelectorAll("[data-dock-tab]").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-dock-tab") === activeDockTab); });
    document.querySelectorAll(".dock-panel").forEach(function (p) { p.classList.toggle("active", p.id === "dock-panel-" + activeDockTab); });
    if (studioMode === "modify") runModifyDirector(); else runCreateDirector({ preserveOverride: true });
  }

  function switchGenProvider(provider) {
    activeGenProvider = provider || "comfyui";
    document.querySelectorAll("[data-gen-provider]").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-gen-provider") === activeGenProvider); });
    if ($("cfg-gen-comfyui")) $("cfg-gen-comfyui").hidden = activeGenProvider !== "comfyui";
    if ($("cfg-gen-hf")) $("cfg-gen-hf").hidden = activeGenProvider !== "hf_space";
    if ($("cfg-gen-cf")) $("cfg-gen-cf").hidden = activeGenProvider !== "cloudflare";
    saveGenConfig();
  }

  function saveGenConfig() {
    localStorage.setItem(GEN_STORAGE_KEY, JSON.stringify({
      provider: activeGenProvider,
      comfyUrl: $("gen-comfy-url") ? $("gen-comfy-url").value.trim() : "",
      hfSpace: $("gen-hf-space") ? $("gen-hf-space").value.trim() : "black-forest-labs/FLUX.1-schnell",
      cfAccount: $("gen-cf-account") ? $("gen-cf-account").value.trim() : "",
      cfToken: $("gen-cf-token") ? $("gen-cf-token").value.trim() : "",
    }));
  }

  function loadGenConfig() {
    try { return JSON.parse(localStorage.getItem(GEN_STORAGE_KEY) || "{}") || {}; }
    catch (_e) { return {}; }
  }

  function connectComfyUi() {
    var baseUrl = ($("gen-comfy-url") && $("gen-comfy-url").value.trim()) || "";
    if (!baseUrl) { showToast("Paste Colab ComfyUI URL first."); return; }
    saveGenConfig();
    fetch("/api/comfyui/capabilities?baseUrl=" + encodeURIComponent(baseUrl))
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (!data.ok) throw new Error(data.error);
        var sel = $("gen-comfy-ckpt");
        if (sel) {
          sel.innerHTML = "";
          (data.models || []).forEach(function (m) {
            var opt = document.createElement("option");
            opt.value = m;
            opt.textContent = m;
            sel.appendChild(opt);
          });
          if (data.models && data.models[0] && window.LeonardoModelCompiler && $("target-model-family")) {
            $("target-model-family").value = window.LeonardoModelCompiler.detectModelFamily(data.models[0]);
            applyQualityProfileToSampler();
            runCreateDirector();
          }
        }
        var caps = data.capabilities || {};
        if ($("chk-ref-controlnet")) $("chk-ref-controlnet").disabled = !caps.controlNet;
        if ($("chk-ref-ipadapter")) $("chk-ref-ipadapter").disabled = !caps.ipAdapter;
        if ($("comfy-capabilities-status")) {
          $("comfy-capabilities-status").textContent =
            "Nodes: CLIPSkip=" + (caps.clipSkip ? "Yes" : "No") +
            " · ControlNet=" + (caps.controlNet ? "Yes" : "No") +
            " · IPAdapter=" + (caps.ipAdapter ? "Yes" : "No") +
            " · LatentUpscale=" + (caps.latentUpscale ? "Yes" : "No");
        }
        showToast("Connected ComfyUI (" + (data.models || []).length + " models)");
      })
      .catch(function (err) { showToast("ComfyUI: " + err.message); });
  }

  function generateDirectImage() {
    if (lastCompiled.blocked) return;
    var promptText = ($("prompt-preview") && $("prompt-preview").value.trim()) || "";
    if (!promptText) return;
    var parts = (($("gen-size") && $("gen-size").value) || "832x1216").split("x");
    var refs = lastCompiled.references || [];
    var poseRef = refs.find(function (r) { return r.role === "POSE_TARGET" || r.slot === "pose"; });
    var idRef = refs.find(function (r) { return r.role === "FACE_LOCK" || r.role === "BASE_CHARACTER" || r.role === "FACE_BASE" || r.slot === "character"; });

    var body = {
      provider: activeGenProvider,
      family: ($("target-model-family") && $("target-model-family").value) || "sdxl_photoreal",
      qualityTier: ($("render-quality-tier") && $("render-quality-tier").value) || "balanced",
      prompt: promptText,
      negativePrompt: $("gen-neg") ? $("gen-neg").value : "",
      baseUrl: $("gen-comfy-url") ? $("gen-comfy-url").value.trim() : "",
      checkpoint: $("gen-comfy-ckpt") ? $("gen-comfy-ckpt").value : "",
      width: Number(parts[0]) || 832,
      height: Number(parts[1]) || 1216,
      steps: activeGenProvider === "hf_space" ? Number(($("gen-hf-steps") && $("gen-hf-steps").value) || 4) : Number(($("gen-steps") && $("gen-steps").value) || 35),
      cfg: Number(($("gen-cfg") && $("gen-cfg").value) || 5.0),
      sampler: $("gen-sampler") ? $("gen-sampler").value : "dpmpp_2m",
      scheduler: $("gen-scheduler") ? $("gen-scheduler").value : "karras",
      clipSkip: Number(($("gen-clip-skip") && $("gen-clip-skip").value) || 1),
      seed: Number(($("gen-seed") && $("gen-seed").value) || -1),
      upscale: Boolean($("chk-upscale") && $("chk-upscale").checked),
      useControlNet: Boolean($("chk-ref-controlnet") && $("chk-ref-controlnet").checked),
      poseRefUrl: poseRef ? poseRef.url : "",
      useIpAdapter: Boolean($("chk-ref-ipadapter") && $("chk-ref-ipadapter").checked),
      identityRefUrl: idRef ? idRef.url : "",
      space: ($("gen-hf-space") && $("gen-hf-space").value.trim()) || "black-forest-labs/FLUX.1-schnell",
      accountId: $("gen-cf-account") ? $("gen-cf-account").value.trim() : "",
      apiToken: $("gen-cf-token") ? $("gen-cf-token").value.trim() : "",
    };
    var btn = $("btn-generate-img");
    var ph = $("gen-placeholder");
    if (btn) btn.disabled = true;
    if (ph) { ph.hidden = false; ph.textContent = lang === "vi" ? "Đang vẽ ảnh..." : "Generating image..."; }
    if ($("gen-result-img")) $("gen-result-img").hidden = true;
    if ($("gen-result-actions")) $("gen-result-actions").hidden = true;
    if ($("gen-diagnostics-box")) $("gen-diagnostics-box").hidden = true;

    fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (!data.ok || !data.url) throw new Error(data.error || "Failed");
        lastGeneratedUrl = data.url;
        lastDiagnostics = data.diagnostics || null;
        if (ph) ph.hidden = true;
        if ($("gen-result-img")) { $("gen-result-img").src = data.url; $("gen-result-img").hidden = false; }
        if ($("btn-gen-download")) $("btn-gen-download").href = data.url;
        if ($("btn-gen-open")) $("btn-gen-open").href = data.url;
        if ($("gen-result-actions")) $("gen-result-actions").hidden = false;
        if (lastDiagnostics && $("gen-diagnostics-box")) {
          $("gen-diagnostics-box").hidden = false;
          $("gen-diagnostics-box").textContent =
            "Model: " + lastDiagnostics.checkpoint + " (" + lastDiagnostics.family + " · " + lastDiagnostics.qualityTier + ")\n" +
            "Sampler: " + lastDiagnostics.sampler + " / " + lastDiagnostics.scheduler + " · Steps: " + lastDiagnostics.steps + " · CFG: " + lastDiagnostics.cfg + " · CLIP Skip: -" + lastDiagnostics.clipSkip + "\n" +
            "Seed: " + lastDiagnostics.seed + " · Size: " + lastDiagnostics.width + "x" + lastDiagnostics.height + " · Time: " + lastDiagnostics.elapsedMs + " ms" +
            (lastDiagnostics.refNotes && lastDiagnostics.refNotes.length ? "\nNotes: " + lastDiagnostics.refNotes.join("; ") : "");
        }
        showToast("Generated & saved ✓");
      })
      .catch(function (err) {
        if (ph) { ph.hidden = false; ph.textContent = "Error: " + err.message; }
        showToast("Generate error: " + err.message);
      })
      .finally(function () { if (btn) btn.disabled = false; });
  }

  function loadCatalog(name) {
    var endpoints = { portraits: "/api/portrait-catalog", poses: "/api/pose-catalog", outfits: "/api/outfit-catalog" };
    if (!endpoints[name]) return Promise.resolve(null);
    if (catalogs[name]) return Promise.resolve(catalogs[name]);
    return fetch(endpoints[name]).then(function (r) { return r.json(); }).then(function (data) {
      catalogs[name] = data;
      if (data && typeof data.total === "number" && $("count-" + name)) $("count-" + name).textContent = data.total.toLocaleString();
      return data;
    }).catch(function () { return null; });
  }

  function renderHistory() {
    var list = $("history-list");
    if (!list) return;
    list.innerHTML = "";
    (state.history || []).slice(0, 30).forEach(function (item) {
      var li = document.createElement("li");
      li.className = "history-item";
      li.innerHTML = '<div class="row-between"><strong>' + (item.title || "Directed Prompt") + " · " + (item.createdAt || "") + '</strong></div><pre class="history-prompt">' + (item.prompt || "").slice(0, 260) + "</pre>";
      list.appendChild(li);
    });
  }

  function schedulePersist() { clearTimeout(saveTimer); saveTimer = setTimeout(persistState, 250); }
  function persistState() {
    var seq = ++persistSeq;
    syncArtStateFromDom();
    return fetch("/api/state", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(state) })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (seq === persistSeq && res && res.state && res.state.characters) {
          state.characters = res.state.characters;
          state.history = res.state.history || state.history;
        }
      });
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
    document.querySelectorAll(".win-nav-item").forEach(function (b) { b.addEventListener("click", function () { switchView(b.getAttribute("data-view")); }); });
    document.querySelectorAll("[data-studio-mode]").forEach(function (b) { b.addEventListener("click", function () { switchStudioMode(b.getAttribute("data-studio-mode")); }); });
    document.querySelectorAll("[data-phase], [data-goto-phase]").forEach(function (b) { b.addEventListener("click", function () { switchPhase(b.getAttribute("data-phase") || b.getAttribute("data-goto-phase")); }); });
    document.querySelectorAll("[data-modify-step], [data-goto-mstep]").forEach(function (b) { b.addEventListener("click", function () { switchModifyStep(b.getAttribute("data-modify-step") || b.getAttribute("data-goto-mstep")); }); });

    $("btn-theme-toggle").addEventListener("click", function () { applyTheme(theme === "dark" ? "light" : "dark"); });
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.addEventListener("click", function () { lang = b.getAttribute("data-lang"); localStorage.setItem("leonardo_lang", lang); applyTranslations(); });
    });

    // Phase 1
    ["id-name", "id-age", "id-hair", "id-eyes", "id-silhouette", "id-vibe", "id-signature-outfit"].forEach(function (id) {
      if ($(id)) $(id).addEventListener("input", function () { renderDockMannequin(); runCreateDirector(); });
    });
    document.querySelectorAll("[data-sil]").forEach(function (b) {
      b.addEventListener("click", function () { $("id-silhouette").value = b.getAttribute("data-sil"); renderDockMannequin(); runCreateDirector(); });
    });
    $("btn-char-new").addEventListener("click", clearIdentityForm);
    $("btn-char-save").addEventListener("click", function () { ensureSavedCharacterRecord().then(function (r) { if (r) showToast((BASE_I18N[lang] || BASE_I18N.en).charSaved); }); });
    $("btn-clear-face").addEventListener("click", function () { activeFaceRef = null; renderPhase1Portraits(); renderDockMannequin(); runCreateDirector(); });
    $("upload-portrait-input").addEventListener("change", function (e) {
      var f = e.target.files && e.target.files[0];
      uploadLocalImage(f, function (url) { activeFaceRef = { id: "up-" + Date.now(), name: f.name, thumbUrl: url, fullUrl: url }; renderDockMannequin(); runCreateDirector(); });
    });
    $("p1-search").addEventListener("input", function () { p1Page = 1; renderPhase1Portraits(); });
    $("btn-p1-more").addEventListener("click", function () { p1Page += 1; renderPhase1Portraits(); });

    // Phase 2 Anchor Lab
    $("btn-compile-portrait").addEventListener("click", function () { compileAnchorPrompt("portrait"); });
    $("btn-compile-hero").addEventListener("click", function () { compileAnchorPrompt("hero"); });
    $("upload-anchor-portrait").addEventListener("change", function (e) {
      uploadLocalImage(e.target.files && e.target.files[0], function (url) { pinAnchor("portrait", { imageUrl: url }); });
    });
    $("upload-anchor-hero").addEventListener("change", function (e) {
      uploadLocalImage(e.target.files && e.target.files[0], function (url) { pinAnchor("hero", { imageUrl: url }); });
    });
    $("btn-pin-gen-portrait").addEventListener("click", function () { if (lastGeneratedUrl) pinAnchor("portrait", { imageUrl: lastGeneratedUrl }); else showToast("Generate an image first."); });
    $("btn-pin-gen-hero").addEventListener("click", function () { if (lastGeneratedUrl) pinAnchor("hero", { imageUrl: lastGeneratedUrl }); else showToast("Generate an image first."); });
    $("btn-lab-open-modify").addEventListener("click", function () {
      ensureSavedCharacterRecord().then(function (r) {
        if (r) { state.modifyDraft.sourceType = "vault"; state.modifyDraft.characterId = r.id; }
        switchStudioMode("modify");
      });
    });

    // Phase 3 Pose, Outfit & Action
    ["input-intent", "input-props", "input-scene"].forEach(function (id) {
      $(id).addEventListener("input", function () { renderDockMannequin(); runCreateDirector(); });
    });
    $("toggle-nobg").addEventListener("change", function (e) { state.settings.artDirection.noBg = e.target.checked; runCreateDirector(); schedulePersist(); });
    document.querySelectorAll("[data-p2-tab]").forEach(function (b) {
      b.addEventListener("click", function () {
        p2Tab = b.getAttribute("data-p2-tab"); p2Filter = "all"; p2AngleFilter = "all"; p2CategoryFilter = "all"; p2Page = 1;
        loadCatalog(p2Tab).then(renderPhase3Market);
      });
    });
    $("p2-search").addEventListener("input", function () { p2Page = 1; renderPhase3Market(); });
    $("btn-p2-more").addEventListener("click", function () { p2Page += 1; renderPhase3Market(); });
    $("btn-clear-p2").addEventListener("click", function () { if (p2Tab === "poses") activePose = null; else activeOutfit = null; renderPhase3Market(); renderDockMannequin(); runCreateDirector(); });
    $("upload-outfit-input").addEventListener("change", function (e) {
      var f = e.target.files && e.target.files[0];
      uploadLocalImage(f, function (url) { activeOutfit = { id: "out-" + Date.now(), source: "custom", name: f.name, description: "custom uploaded outfit", thumbUrl: url, imageUrl: url }; renderDockMannequin(); runCreateDirector(); });
    });

    // Phase 4 Art Direction + Artistic Intent
    document.querySelectorAll("[data-mode]").forEach(function (b) { b.addEventListener("click", function () { state.settings.artDirection.mode = b.getAttribute("data-mode"); updateModeVisibility(); schedulePersist(); }); });
    [["select-style", "style"], ["select-medium", "medium"], ["select-linework", "linework"], ["select-shading", "shading"], ["select-color-grade", "colorGrade"], ["select-lighting", "lighting"], ["select-camera", "camera"]].forEach(function (pair) {
      $(pair[0]).addEventListener("change", function (e) {
        state.settings.artDirection[pair[1]] = e.target.value;
        if (pair[1] === "medium") populateArtSelects();
        if (pair[1] === "colorGrade") renderSwatches(e.target.value);
        if (studioMode === "modify") runModifyDirector(); else runCreateDirector();
        schedulePersist();
      });
    });
    $("artistic-intent-select").addEventListener("change", function (e) {
      state.settings.artDirection.artisticIntent = e.target.value;
      if (studioMode === "modify") runModifyDirector(); else runCreateDirector();
      schedulePersist();
    });
    if ($("target-model-family")) {
      $("target-model-family").addEventListener("change", function () {
        applyQualityProfileToSampler();
        if (studioMode === "modify") runModifyDirector(); else runCreateDirector();
      });
    }
    if ($("render-quality-tier")) {
      $("render-quality-tier").addEventListener("change", function () {
        applyQualityProfileToSampler();
        if (studioMode === "modify") runModifyDirector(); else runCreateDirector();
      });
    }
    if ($("btn-export-workflow")) {
      $("btn-export-workflow").addEventListener("click", function () {
        if (!lastDiagnostics) { showToast("Generate with ComfyUI first to export workflow."); return; }
        var blob = new Blob([JSON.stringify(lastDiagnostics, null, 2)], { type: "application/json" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "leonardo_workflow_" + (lastDiagnostics.seed || "meta") + ".json";
        a.click();
      });
    }
    $("range-grade-strength").addEventListener("input", function (e) {
      var val = Number(e.target.value); state.settings.artDirection.gradeStrength = val; $("grade-strength-val").textContent = val + "%";
      if (studioMode === "modify") runModifyDirector(); else runCreateDirector();
      schedulePersist();
    });
    $("select-saved-preset").addEventListener("change", function (e) {
      var preset = (state.stylePresets || []).find(function (p) { return p.id === e.target.value; });
      if (!preset) return;
      state.settings.artDirection = Object.assign({}, state.settings.artDirection, preset.artDirection);
      syncArtControlsFromState(); runCreateDirector(); schedulePersist();
    });
    $("btn-save-preset").addEventListener("click", function () {
      var name = window.prompt("Art Direction preset name:"); if (!name || !name.trim()) return;
      state.stylePresets.push({ id: "preset-" + Date.now(), name: name.trim(), artDirection: Object.assign({}, state.settings.artDirection) });
      populateSavedPresets(); persistState().then(function () { showToast((BASE_I18N[lang] || BASE_I18N.en).presetSaved); });
    });

    // Modify Studio Events
    document.querySelectorAll("[data-mod-src]").forEach(function (b) {
      b.addEventListener("click", function () {
        var src = b.getAttribute("data-mod-src");
        state.modifyDraft.sourceType = src;
        document.querySelectorAll("[data-mod-src]").forEach(function (x) { x.classList.toggle("active", x === b); });
        $("mod-src-vault-box").hidden = src !== "vault";
        $("mod-src-upload-box").hidden = src !== "upload";
        runModifyDirector();
      });
    });
    $("mod-upload-primary").addEventListener("change", function (e) { uploadLocalImage(e.target.files && e.target.files[0], function (u) { state.modifyDraft.externalPrimaryRef = u; runModifyDirector(); }); });
    $("mod-upload-portrait").addEventListener("change", function (e) { uploadLocalImage(e.target.files && e.target.files[0], function (u) { state.modifyDraft.externalPortraitRef = u; runModifyDirector(); }); });
    $("delta-outfit-upload").addEventListener("change", function (e) { uploadLocalImage(e.target.files && e.target.files[0], function (u) { state.modifyDraft.deltas.outfit.refUrl = u; $("delta-outfit-on").checked = true; runModifyDirector(); }); });
    $("delta-pose-upload").addEventListener("change", function (e) { uploadLocalImage(e.target.files && e.target.files[0], function (u) { state.modifyDraft.deltas.pose.refUrl = u; $("delta-pose-on").checked = true; runModifyDirector(); }); });
    $("btn-promote-vault").addEventListener("click", function () {
      if (!state.modifyDraft.externalPrimaryRef) { showToast("Upload Base Char first."); return; }
      var name = window.prompt("Character name for Vault:", "Uploaded Character"); if (!name) return;
      var rec = { id: "char_" + Date.now(), name: name, age: "24", faceRef: state.modifyDraft.externalPortraitRef || state.modifyDraft.externalPrimaryRef, anchors: { portrait: state.modifyDraft.externalPortraitRef ? { imageUrl: state.modifyDraft.externalPortraitRef } : null, hero: { imageUrl: state.modifyDraft.externalPrimaryRef } }, variants: [] };
      state.characters.push(rec); state.modifyDraft.sourceType = "vault"; state.modifyDraft.characterId = rec.id;
      populateModifyCharSelect(); renderSavedCharChips(); persistState().then(function () { showToast("Promoted to Vault ✓"); });
    });
    ["mod-select-char", "lock-face", "lock-hair", "lock-body", "lock-traits", "lock-style", "delta-outfit-on", "delta-outfit-text", "delta-pose-on", "delta-pose-camera", "delta-expr-on", "delta-expr-text", "delta-hair-text", "delta-action-on", "delta-action-text", "delta-props-text", "delta-scene-on", "delta-scene-text", "delta-lighting-text", "delta-nobg", "delta-ad-on"].forEach(function (id) {
      if ($(id)) $(id).addEventListener("change", runModifyDirector);
    });
    $("btn-mod-compile").addEventListener("click", runModifyDirector);
    $("btn-save-variant").addEventListener("click", saveCurrentAsVariant);

    // Director & Dock Events
    $("btn-direct").addEventListener("click", function () { if (studioMode === "modify") runModifyDirector(); else runCreateDirector(); });
    if ($("prompt-preview")) {
      $("prompt-preview").addEventListener("input", function () { manualPromptOverride = true; });
    }
    $("btn-copy-prompt").addEventListener("click", function () { navigator.clipboard.writeText($("prompt-preview").value); showToast((BASE_I18N[lang] || BASE_I18N.en).copied); });
    $("btn-save-history").addEventListener("click", function () {
      state.history.unshift({ id: "hist-" + Date.now(), title: studioMode.toUpperCase(), prompt: $("prompt-preview").value, createdAt: new Date().toLocaleTimeString() });
      state.history = state.history.slice(0, 50); renderHistory(); persistState().then(function () { showToast((BASE_I18N[lang] || BASE_I18N.en).savedHistory); });
    });
    $("btn-send-from-p3").addEventListener("click", function () { switchDockTab("chat"); sendToActiveAgent(); });

    document.querySelectorAll("[data-dock-tab]").forEach(function (b) { b.addEventListener("click", function () { switchDockTab(b.getAttribute("data-dock-tab")); }); });
    document.querySelectorAll("[data-gen-provider]").forEach(function (b) { b.addEventListener("click", function () { switchGenProvider(b.getAttribute("data-gen-provider")); }); });
    $("btn-comfy-connect").addEventListener("click", connectComfyUi);
    if ($("btn-transpile-pull")) {
      $("btn-transpile-pull").addEventListener("click", function () {
        if ($("transpile-raw-input") && $("prompt-preview")) {
          $("transpile-raw-input").value = $("prompt-preview").value.trim();
        }
      });
    }
    if ($("btn-transpile-run")) {
      $("btn-transpile-run").addEventListener("click", function () {
        if (!window.LeonardoModelCompiler || !$("transpile-raw-input")) return;
        var raw = $("transpile-raw-input").value.trim() || ($("prompt-preview") ? $("prompt-preview").value.trim() : "");
        if (!raw) {
          showToast(lang === "vi" ? "Nhập prompt văn xuôi trước." : "Enter a prose prompt first.");
          return;
        }
        var fam = ($("target-model-family") && $("target-model-family").value) || "sdxl_photoreal";
        var tier = ($("render-quality-tier") && $("render-quality-tier").value) || "balanced";
        var intentSel = ($("artistic-intent-select") && $("artistic-intent-select").value) || "auto";
        var out = window.LeonardoModelCompiler.translatePromptForModel(raw, fam, {
          qualityTier: tier,
          artisticIntent: intentSel,
        });
        if ($("prompt-preview")) {
          $("prompt-preview").value = out.positivePrompt;
          manualPromptOverride = true;
        }
        if ($("gen-neg")) $("gen-neg").value = out.negativePrompt || "";
        if ($("transpile-token-badge")) {
          $("transpile-token-badge").textContent = out.tokenEstimate + " / 75 tokens · " + out.clipChunks + (out.clipChunks === 1 ? " chunk" : " chunks");
        }
        if ($("transpile-rules")) {
          $("transpile-rules").textContent = (out.appliedRules || []).join(" · ");
        }
        showToast(lang === "vi" ? "Đã chuyển hóa prompt sang mã " + fam + " ✓" : "Transpiled prompt for " + fam + " ✓");
      });
    }
    $("btn-generate-img").addEventListener("click", generateDirectImage);
    $("btn-gen-save-hist").addEventListener("click", function () {
      if (!lastGeneratedUrl) return;
      state.history.unshift({ id: "hist-" + Date.now(), title: "Generated [IMG]", prompt: $("prompt-preview").value, imageUrl: lastGeneratedUrl, createdAt: new Date().toLocaleTimeString() });
      renderHistory(); persistState().then(function () { showToast((BASE_I18N[lang] || BASE_I18N.en).savedHistory); });
    });
    document.querySelectorAll(".agent-pill").forEach(function (b) {
      b.addEventListener("click", function () {
        activeAgent = b.getAttribute("data-agent"); updateAgentUi();
        if (isElectron && $("ai-webview")) $("ai-webview").src = getAgentTargetUrl();
        if (studioMode === "modify") runModifyDirector(); else runCreateDirector();
      });
    });
    $("btn-send-agent").addEventListener("click", sendToActiveAgent);
    $("btn-open-agent-tab").addEventListener("click", function () { window.open(getAgentTargetUrl(), "_blank", "noopener,noreferrer"); });
    $("btn-reload-webview").addEventListener("click", function () { if ($("ai-webview") && typeof $("ai-webview").reload === "function") $("ai-webview").reload(); });

    $("btn-save-llm").addEventListener("click", function () {
      localStorage.setItem(LLM_STORAGE_KEY, JSON.stringify({ baseUrl: $("cfg-base-url").value.trim(), model: $("cfg-model").value.trim(), apiKey: $("cfg-api-key").value.trim() }));
      showToast("Saved API Director settings.");
    });
    $("btn-export").addEventListener("click", function () { window.location.href = "/api/export"; });
    $("btn-open-uploads").addEventListener("click", function () { fetch("/api/open-folder", { method: "POST" }); });
  }

  function init() {
    if (isElectron) document.documentElement.classList.add("is-electron");
    applyTheme(theme);
    var genCfg = loadGenConfig();
    if ($("gen-comfy-url") && genCfg.comfyUrl) $("gen-comfy-url").value = genCfg.comfyUrl;
    if ($("gen-hf-space") && genCfg.hfSpace) $("gen-hf-space").value = genCfg.hfSpace;
    switchGenProvider(genCfg.provider || "comfyui");
    switchDockTab("generate");

    bindEvents();
    Promise.all([
      fetch("/api/state").then(function (r) { return r.json(); }),
      fetch("/data/art-direction-presets.json").then(function (r) { return r.json(); }),
    ]).then(function (results) {
      state = results[0] || state;
      registry = results[1];
      if (state.characters && state.characters[0]) loadCharacterIntoForm(state.characters[0]);
      else renderSavedCharChips();
      populateModifyCharSelect();
      syncArtControlsFromState();
      renderHistory();
      applyTranslations();
      loadCatalog("portraits").then(renderPhase1Portraits);
      loadCatalog("poses");
      loadCatalog("outfits");
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
