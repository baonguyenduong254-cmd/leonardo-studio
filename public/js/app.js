(function () {
  "use strict";

  var PAGE_SIZE = 48;
  var LLM_STORAGE_KEY = "leonardo_director_llm";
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
      navStudio: "Studio",
      navMarket: "Supermarket",
      navHistory: "History",
      navSettings: "Settings",
      mannequinTitle: "Mannequin Stage",
      mannequinSub: "Dress the figure with Character, Pose, Outfit & Scene",
      slotChar: "Character",
      slotPose: "Pose",
      slotOutfit: "Outfit",
      slotScene: "Props & Scene",
      pickBtn: "Pick",
      noBg: "No BG",
      saveBtn: "Save",
      artTitle: "Art Direction",
      modeBasic: "Basic",
      modeAdvanced: "Advanced",
      browseBtn: "Cards",
      baseStyleLabel: "Base Style",
      mediumLabel: "Drawing Medium",
      lineworkLabel: "Linework",
      shadingLabel: "Shading",
      colorGradeLabel: "Color Grading",
      gradeStrengthLabel: "Strength",
      lightingLabel: "Lighting",
      cameraLabel: "Camera",
      savePresetBtn: "+ Save Preset",
      directorTitle: "Director Agent",
      directorSub: "Describe your desired action, mood or NSFW scene — Director merges & resolves conflicts with the mannequin.",
      engLocal: "Smart Local",
      engChat: "Chat AI Refine",
      engLlm: "API LLM",
      directBtn: "✦ Direct Final Prompt",
      copyPromptBtn: "Copy",
      saveHistoryBtn: "Save",
      chatTitle: "Integrated AI Chat",
      customPortBtn: "Custom",
      nsfwRouteMsg: "NSFW is ON — Venice AI handles adult prompts best.",
      switchVeniceBtn: "Use Venice",
      attachImagesLabel: "Paste Ref Images",
      includeRefsLabel: "Include Ref URLs",
      bridgeHint: "Running in Web Browser mode. Click Paste & Send above to copy the prompt + URLs and open the AI chat tab, or run Desktop Mode (Electron) for an embedded live chat pane.",
      openTabBtn: "Open Chat Tab ↗",
      marketTitle: "Visual Supermarket",
      marketSubtitle: "Click any card to assign it directly onto the Mannequin.",
      backStudioBtn: "← Studio",
      tabPoses: "Poses",
      tabOutfits: "Outfits",
      tabPortraits: "Portraits",
      tabArt: "Art Direction",
      tabLinks: "Reference Sites",
      loadMoreBtn: "Load More",
      historyTitle: "Prompt History",
      historySub: "Saved mannequin + director sessions stored locally in data/studio.json.",
      llmSettingsTitle: "API Director (Optional LLM)",
      llmSettingsSub: "Connect any OpenAI-compatible endpoint (Venice API, Gemini OpenAI-compat, Ollama, LM Studio). Keys stay in your browser localStorage.",
      backupTitle: "Local Storage & Backup",
      backupSub: "Export or import studio.json (Schema v2) or open your local uploads folder.",
      exportBtn: "Export JSON",
      importBtn: "Import JSON",
      openFolderBtn: "Open Uploads Folder",
      copied: "Final prompt copied to clipboard.",
      imageCopied: "Reference image copied! Press Ctrl+V in chat to paste.",
      savedHistory: "Saved to history.",
      presetSaved: "Art Direction preset saved.",
      assignedMarket: "Assigned to Mannequin.",
      sentBrowser: "Prompt copied! Opening AI Agent tab...",
      sentElectron: "Pasted prompt + reference images into embedded chat!",
    },
    vi: {
      navStudio: "Studio",
      navMarket: "Siêu thị",
      navHistory: "Lịch sử",
      navSettings: "Cài đặt",
      mannequinTitle: "Sân khấu Mannequin",
      mannequinSub: "Gán Nhân vật, Tư thế, Trang phục & Bối cảnh lên hình nộm",
      slotChar: "Nhân vật",
      slotPose: "Tư thế",
      slotOutfit: "Trang phục",
      slotScene: "Đạo cụ & Cảnh",
      pickBtn: "Chọn",
      noBg: "Tách nền",
      saveBtn: "Lưu",
      artTitle: "Art Direction",
      modeBasic: "Cơ bản",
      modeAdvanced: "Nâng cao",
      browseBtn: "Duyệt thẻ",
      baseStyleLabel: "Phong cách",
      mediumLabel: "Chất liệu vẽ",
      lineworkLabel: "Nét vẽ",
      shadingLabel: "Đánh bóng",
      colorGradeLabel: "Màu sắc",
      gradeStrengthLabel: "Cường độ",
      lightingLabel: "Ánh sáng",
      cameraLabel: "Góc máy",
      savePresetBtn: "+ Lưu Preset",
      directorTitle: "Agent Đạo diễn (Director)",
      directorSub: "Nhập mong muốn (hành động, cảm xúc, NSFW...) — Agent tự dung hòa với Mannequin thành prompt cuối.",
      engLocal: "Tự động Local",
      engChat: "Nhờ AI Chat",
      engLlm: "API LLM",
      directBtn: "✦ Tổng hợp Prompt Cuối",
      copyPromptBtn: "Sao chép",
      saveHistoryBtn: "Lưu",
      chatTitle: "Chat AI Tích hợp",
      customPortBtn: "Cổng riêng",
      nsfwRouteMsg: "Đang bật NSFW — Venice AI xử lý nội dung người lớn tốt nhất.",
      switchVeniceBtn: "Dùng Venice",
      attachImagesLabel: "Dán ảnh Ref",
      includeRefsLabel: "Kèm link Ref",
      bridgeHint: "Đang chạy trên Trình duyệt Web. Bấm Dán & Gửi ở trên để chép prompt + mở tab AI, hoặc mở bản Desktop (Electron) để nhúng khung chat trực tiếp.",
      openTabBtn: "Mở Tab Chat ↗",
      marketTitle: "Siêu thị Tài nguyên",
      marketSubtitle: "Bấm vào bất kỳ thẻ nào để gán trực tiếp lên Mannequin.",
      backStudioBtn: "← Về Studio",
      tabPoses: "Kho Pose",
      tabOutfits: "Trang phục",
      tabPortraits: "Khuôn mặt",
      tabArt: "Art Direction",
      tabLinks: "Web tham khảo",
      loadMoreBtn: "Tải thêm",
      historyTitle: "Lịch sử Prompt",
      historySub: "Các phiên Mannequin + Director đã lưu cục bộ trong data/studio.json.",
      llmSettingsTitle: "API Director (Tùy chọn LLM)",
      llmSettingsSub: "Kết nối endpoint chuẩn OpenAI (Venice, Gemini, Ollama, LM Studio). API key lưu tại localStorage.",
      backupTitle: "Lưu trữ Cục bộ & Sao lưu",
      backupSub: "Xuất / nhập studio.json (Schema v2) hoặc mở thư mục ảnh uploads.",
      exportBtn: "Xuất JSON",
      importBtn: "Nhập JSON",
      openFolderBtn: "Mở thư mục Uploads",
      copied: "Đã sao chép prompt cuối.",
      imageCopied: "Đã chép ảnh Ref! Nhấn Ctrl+V trong khung chat để dán.",
      savedHistory: "Đã lưu vào lịch sử.",
      presetSaved: "Đã lưu preset Art Direction.",
      assignedMarket: "Đã gán lên Mannequin.",
      sentBrowser: "Đã sao chép Prompt! Đang mở tab AI Agent...",
      sentElectron: "Đã dán Prompt + ảnh Ref thẳng vào khung chat nhúng!",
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
        nsfw: false,
      },
    },
    history: [],
  };

  var registry = null;
  var referenceSources = null;
  var catalogs = { poses: null, outfits: null, portraits: null };
  var activeMarketRefs = { character: null, pose: null, outfit: null };
  var lastCompiled = { prompt: "", references: [], notes: [], blocked: false };
  var activeAgent = "chatgpt";
  var activeMarketTab = "poses";
  var activeSubFilter = "all";
  var marketPage = 1;
  var quickAddKind = null;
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
    }, 2800);
  }

  function setStatus(msg) {
    var el = $("status-msg");
    if (!el) return;
    el.textContent = msg;
    setTimeout(function () {
      if (el.textContent === msg) el.textContent = "";
    }, 3000);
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
    if (viewId === "supermarket") {
      renderSupermarket();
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
    renderMannequinStage();
    updateAgentUi();
    runLocalDirector();
    if ($("view-supermarket").classList.contains("active")) {
      renderSupermarket();
    }
  }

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

  function populateAssetSelects() {
    populateSelect($("select-character"), state.characters, function (c) { return c.name || c.id; });
    populateSelect($("select-pose"), state.poses, function (p) { return p.name || p.id; });
    populateSelect($("select-outfit"), state.outfits, function (o) { return o.name || o.id; });
    populateSavedPresets();
    renderMannequinStage();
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

  function getDropdownAsset(list, selId) {
    var sel = $(selId);
    if (!sel || !sel.value) return null;
    return list.find(function (item) { return item.id === sel.value; }) || null;
  }

  function getActiveSlotAsset(slot) {
    if (activeMarketRefs[slot]) return activeMarketRefs[slot];
    if (slot === "character") return getDropdownAsset(state.characters, "select-character");
    if (slot === "pose") return getDropdownAsset(state.poses, "select-pose");
    if (slot === "outfit") return getDropdownAsset(state.outfits, "select-outfit");
    return null;
  }

  function buildMannequin() {
    return {
      character: getActiveSlotAsset("character"),
      pose: getActiveSlotAsset("pose"),
      outfit: getActiveSlotAsset("outfit"),
      props: $("input-props") ? $("input-props").value : "",
      scene: $("input-scene") ? $("input-scene").value : "",
      isolate: Boolean(state.settings.artDirection.noBg),
      nsfw: Boolean(state.settings.artDirection.nsfw),
      art: state.settings.artDirection,
    };
  }

  function renderMannequinStage() {
    var mq = buildMannequin();
    var ready = window.Director ? window.Director.readiness(mq) : { filled: 0, total: 4, canDirect: false };
    var pill = $("readiness-pill");
    if (pill) {
      pill.textContent = ready.filled + " / " + ready.total;
      pill.classList.toggle("ready", ready.canDirect);
    }

    ["character", "pose", "outfit"].forEach(function (slot) {
      var asset = mq[slot];
      var card = $("slot-" + slot);
      if (card) card.classList.toggle("filled", Boolean(asset));
      var thumbWrap = $("thumb-wrap-" + slot);
      var preview = $("preview-" + slot);
      if (thumbWrap) {
        thumbWrap.innerHTML = "";
        var url = asset && (asset.thumbUrl || asset.portraitUrl || asset.imageUrl || asset.heroUrl);
        if (url) {
          var img = document.createElement("img");
          img.src = url;
          img.alt = asset.name || slot;
          thumbWrap.appendChild(img);
        } else {
          thumbWrap.textContent = slot === "character" ? "👤" : slot === "pose" ? "🤸" : "👗";
        }
      }
      if (preview) {
        preview.textContent = asset ? asset.traits || asset.description || asset.name || "" : "";
      }
    });

    var sceneSlot = $("slot-scene");
    if (sceneSlot) sceneSlot.classList.toggle("filled", Boolean(mq.scene.trim() || mq.isolate));
  }

  // --- Director Agent & Reference Image Pipeline ---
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
    var res = window.Director.compile(mq, intent, registry, { engine: engine === "chat" ? "chat" : "local" });
    renderDirectorResult(res);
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
    setStatus(lang === "vi" ? "Đang gọi API Director..." : "Calling API Director...");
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
        var finalPrompt = window.Director.ensureReferenceBlock(parsed.prompt, draftRes.prompt);
        renderDirectorResult({
          blocked: false,
          prompt: finalPrompt,
          references: draftRes.references,
          notes: parsed.notes.map(function (t) { return { level: "info", en: t, vi: t }; }),
          nsfw: draftRes.nsfw,
        });
        setStatus("");
      })
      .catch(function (err) {
        showToast("API Director error: " + err.message);
        renderDirectorResult(draftRes);
      })
      .finally(function () {
        if (btn) btn.disabled = false;
      });
  }

  // --- Reference Image Proxy & Clipboard / Webview Paste ---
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
        var ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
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

  function dataUrlToPngBlob(dataUrl) {
    return fetch(dataUrl).then(function (r) { return r.blob(); });
  }

  function copyRefImageToClipboard(url) {
    fetchImageBlobViaProxy(url)
      .then(blobToPngDataUrl)
      .then(dataUrlToPngBlob)
      .then(function (pngBlob) {
        if (navigator.clipboard && window.ClipboardItem) {
          return navigator.clipboard.write([new window.ClipboardItem({ "image/png": pngBlob })]);
        }
        throw new Error("Clipboard image write unavailable");
      })
      .then(function () {
        showToast((I18N[lang] || I18N.en).imageCopied);
      })
      .catch(function (err) {
        showToast("Could not copy image: " + err.message);
      });
  }

  // --- Integrated AI Chat ---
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
    var customInput = $("input-custom-port");
    if (customInput) customInput.hidden = activeAgent !== "custom";

    var label = AGENT_LABELS[activeAgent] || "AI Agent";
    if ($("btn-send-agent")) {
      $("btn-send-agent").textContent = (lang === "vi" ? "Dán & Gửi vào " : "Paste & Send to ") + label;
    }
    if ($("bridge-agent-name")) $("bridge-agent-name").textContent = label;

    var banner = $("nsfw-route-banner");
    if (banner) {
      var isNsfw = Boolean(state.settings.artDirection.nsfw);
      banner.hidden = !(isNsfw && activeAgent !== "venice");
    }

    var wv = $("ai-webview");
    var bridge = $("browser-bridge-card");
    if (wv) wv.hidden = !isElectron;
    if (bridge) bridge.hidden = isElectron;
    if ($("chat-mode-sub")) {
      $("chat-mode-sub").textContent = isElectron
        ? "Electron Webview · " + label
        : (lang === "vi" ? "Chế độ Web Browser · " : "Web Browser Bridge · ") + label;
    }
  }

  function navigateWebview() {
    var wv = $("ai-webview");
    if (wv && isElectron) {
      wv.src = getAgentTargetUrl();
    }
  }

  function sendToActiveAgent() {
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
            .then(function (dataUrl) {
              return { name: "ref_" + r.index + "_" + r.slot + ".png", dataUrl: dataUrl };
            })
            .catch(function () { return null; });
        })
      ).then(function (imgPayloads) {
        var validImgs = imgPayloads.filter(Boolean);
        var script =
          "(async function(){var txt=" +
          JSON.stringify(payload) +
          ";var imgs=" +
          JSON.stringify(validImgs) +
          ";" +
          "function b64ToFile(n,u){var p=u.split(','),m=p[0].match(/:(.*?);/)[1],b=atob(p[1]),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new File([a],n,{type:m});}" +
          "var composer=document.querySelector('#prompt-textarea, div[contenteditable=\"true\"], textarea');" +
          "if(imgs.length){var dt=new DataTransfer();imgs.forEach(function(im){dt.items.add(b64ToFile(im.name,im.dataUrl));});" +
          "var fileInput=document.querySelector('input[type=\"file\"]');if(fileInput){fileInput.files=dt.files;fileInput.dispatchEvent(new Event('change',{bubbles:true}));}" +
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

  // --- Visual Supermarket ---
  function loadCatalog(tab, forceRefresh) {
    var endpoints = {
      poses: "/api/pose-catalog",
      outfits: "/api/outfit-catalog",
      portraits: "/api/portrait-catalog",
    };
    var url = endpoints[tab];
    if (!url) return Promise.resolve(null);
    if (!forceRefresh && catalogs[tab]) return Promise.resolve(catalogs[tab]);
    if ($("market-status")) $("market-status").textContent = lang === "vi" ? "Đang tải..." : "Loading...";
    return fetch(url + (forceRefresh ? "?refresh=1" : ""))
      .then(function (r) { return r.json(); })
      .then(function (data) {
        catalogs[tab] = data;
        if (data && typeof data.total === "number" && $("count-" + tab)) {
          $("count-" + tab).textContent = data.total.toLocaleString();
        }
        return data;
      });
  }

  function getSubFilters(tab) {
    if (tab === "poses") {
      return [
        { id: "all", label: { en: "All", vi: "Tất cả" } },
        { id: "standard", label: { en: "Standard", vi: "Tiêu chuẩn" } },
        { id: "upper", label: { en: "Upper Body", vi: "Nửa thân" } },
        { id: "duo", label: { en: "2 Characters", vi: "2 Nhân vật" } },
        { id: "glamour", label: { en: "Glamour / NSFW", vi: "Gợi cảm / NSFW" } },
      ];
    }
    if (tab === "outfits") {
      return [
        { id: "all", label: { en: "All", vi: "Tất cả" } },
        { id: "fashion", label: { en: "Fashion", vi: "Fashion" } },
        { id: "anime", label: { en: "Anime", vi: "Anime" } },
        { id: "gia", label: { en: "GIA Anime", vi: "GIA Anime" } },
        { id: "shisei", label: { en: "Shisei", vi: "Shisei" } },
      ];
    }
    if (tab === "portraits") {
      return [
        { id: "all", label: { en: "All", vi: "Tất cả" } },
        { id: "short", label: { en: "Short Hair", vi: "Tóc ngắn" } },
        { id: "medium", label: { en: "Medium Hair", vi: "Tóc vừa" } },
        { id: "long", label: { en: "Long Hair", vi: "Tóc dài" } },
        { id: "updo", label: { en: "Updo", vi: "Buộc / Búi" } },
      ];
    }
    if (tab === "art") {
      return [
        { id: "all", label: { en: "All (77)", vi: "Tất cả (77)" } },
        { id: "styles", label: { en: "Styles (16)", vi: "Phong cách (16)" } },
        { id: "drawing_medium", label: { en: "Medium (12)", vi: "Chất liệu (12)" } },
        { id: "linework", label: { en: "Linework (8)", vi: "Nét vẽ (8)" } },
        { id: "shading", label: { en: "Shading (10)", vi: "Đánh bóng (10)" } },
        { id: "color_grading", label: { en: "Color (11)", vi: "Màu sắc (11)" } },
        { id: "lighting", label: { en: "Lighting (10)", vi: "Ánh sáng (10)" } },
        { id: "camera", label: { en: "Camera (10)", vi: "Góc máy (10)" } },
      ];
    }
    if (tab === "links" && referenceSources) return referenceSources.categories || [];
    return [];
  }

  function renderSubFilters() {
    var box = $("market-subfilters");
    if (!box) return;
    box.innerHTML = "";
    getSubFilters(activeMarketTab).forEach(function (f) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-pill" + (f.id === activeSubFilter ? " active" : "");
      btn.textContent = (f.label && (f.label[lang] || f.label.en)) || f.id;
      btn.addEventListener("click", function () {
        activeSubFilter = f.id;
        marketPage = 1;
        renderSubFilters();
        renderMarketGrid();
      });
      box.appendChild(btn);
    });
  }

  function renderSupermarket() {
    document.querySelectorAll(".market-tab").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-tab") === activeMarketTab);
    });
    renderSubFilters();
    if (activeMarketTab === "poses" || activeMarketTab === "outfits" || activeMarketTab === "portraits") {
      loadCatalog(activeMarketTab, false).then(renderMarketGrid);
    } else {
      renderMarketGrid();
    }
  }

  function renderMarketGrid() {
    var grid = $("market-grid");
    var statusEl = $("market-status");
    var loadMoreWrap = $("load-more-wrap");
    if (!grid) return;

    var query = ($("market-search") && $("market-search").value || "").trim().toLowerCase();
    var allowNsfw = Boolean(state.settings.artDirection.nsfw);
    grid.innerHTML = "";
    grid.classList.toggle("wide", activeMarketTab === "art" || activeMarketTab === "links");

    if (activeMarketTab === "links") {
      loadMoreWrap.hidden = true;
      var links = (referenceSources && referenceSources.items) || [];
      var fLinks = links.filter(function (i) {
        if (activeSubFilter !== "all" && i.category !== activeSubFilter) return false;
        if (!query) return true;
        var d = (i.description && (i.description[lang] || i.description.en)) || "";
        return [i.name, d].concat(i.tags || []).join(" ").toLowerCase().indexOf(query) !== -1;
      });
      if (statusEl) statusEl.textContent = fLinks.length + " sites";
      fLinks.forEach(function (item) {
        var a = document.createElement("a");
        a.className = "market-card";
        a.href = item.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        var t = document.createElement("div");
        t.className = "market-card-title";
        t.textContent = item.name + " ↗";
        var d = document.createElement("div");
        d.className = "market-card-meta";
        d.textContent = (item.description && (item.description[lang] || item.description.en)) || "";
        a.appendChild(t);
        a.appendChild(d);
        grid.appendChild(a);
      });
      return;
    }

    if (activeMarketTab === "art") {
      loadMoreWrap.hidden = true;
      if (!registry) return;
      var dims = [
        { key: "styles", field: "style", label: "Style" },
        { key: "drawing_medium", field: "medium", label: "Medium" },
        { key: "linework", field: "linework", label: "Linework" },
        { key: "shading", field: "shading", label: "Shading" },
        { key: "color_grading", field: "colorGrade", label: "Color" },
        { key: "lighting", field: "lighting", label: "Lighting" },
        { key: "camera", field: "camera", label: "Camera" },
      ];
      var cards = [];
      dims.forEach(function (d) {
        if (activeSubFilter !== "all" && activeSubFilter !== d.key) return;
        (registry[d.key] || []).forEach(function (p) {
          var lbl = (p.label && (p.label[lang] || p.label.en)) || p.id;
          if (query && [lbl, p.prompt || ""].join(" ").toLowerCase().indexOf(query) === -1) return;
          cards.push({ dim: d, preset: p, label: lbl });
        });
      });
      if (statusEl) statusEl.textContent = cards.length + " presets";
      cards.forEach(function (entry) {
        var sel = state.settings.artDirection[entry.dim.field] === entry.preset.id;
        var card = document.createElement("button");
        card.type = "button";
        card.className = "market-card" + (sel ? " selected" : "");
        var title = document.createElement("div");
        title.className = "market-card-title";
        title.textContent = entry.label;
        var meta = document.createElement("div");
        meta.className = "market-card-meta";
        meta.textContent = entry.dim.label;
        if (Array.isArray(entry.preset.swatches)) {
          entry.preset.swatches.forEach(function (hex) {
            var sw = document.createElement("span");
            sw.className = "swatch";
            sw.style.backgroundColor = hex;
            meta.appendChild(sw);
          });
        }
        var pLine = document.createElement("div");
        pLine.className = "market-card-meta";
        pLine.textContent = (entry.preset.prompt || "Auto").slice(0, 90);
        card.appendChild(title);
        card.appendChild(meta);
        card.appendChild(pLine);
        card.addEventListener("click", function () {
          state.settings.artDirection[entry.dim.field] = entry.preset.id;
          syncArtControlsFromState();
          runLocalDirector();
          renderMarketGrid();
          schedulePersist();
          showToast(entry.label + " → Mannequin");
        });
        grid.appendChild(card);
      });
      return;
    }

    var catalog = catalogs[activeMarketTab];
    if (!catalog || !Array.isArray(catalog.items)) {
      loadMoreWrap.hidden = true;
      return;
    }
    var filtered = catalog.items.filter(function (item) {
      if (!allowNsfw && item.isGlamour) return false;
      if (activeSubFilter !== "all") {
        if (activeMarketTab === "poses" && item.line !== activeSubFilter) return false;
        if (activeMarketTab === "outfits" && item.source !== activeSubFilter) return false;
        if (activeMarketTab === "portraits" && item.hair !== activeSubFilter) return false;
      }
      if (!query) return true;
      var hay = [item.name, item.categoryEn, item.angleEn, item.description, item.traits, item.sourceEn, item.hairEn, item.code]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.indexOf(query) !== -1;
    });

    var slice = filtered.slice(0, marketPage * PAGE_SIZE);
    if (statusEl) {
      statusEl.textContent = slice.length.toLocaleString() + " / " + filtered.length.toLocaleString();
    }
    loadMoreWrap.hidden = slice.length >= filtered.length;

    slice.forEach(function (item) {
      var slotKey = activeMarketTab === "portraits" ? "character" : activeMarketTab === "poses" ? "pose" : "outfit";
      var isSel = activeMarketRefs[slotKey] && activeMarketRefs[slotKey].id === item.id;
      var card = document.createElement("button");
      card.type = "button";
      card.className = "market-card" + (isSel ? " selected" : "");

      var img = document.createElement("img");
      img.className = "market-thumb";
      img.loading = "lazy";
      img.src = item.thumbUrl || item.fullUrl || "";
      img.alt = item.name || item.code || "Ref";
      card.appendChild(img);

      var title = document.createElement("div");
      title.className = "market-card-title";
      title.textContent = item.name || item.code || item.id;
      card.appendChild(title);

      var meta = document.createElement("div");
      meta.className = "market-card-meta";
      if (activeMarketTab === "poses") meta.textContent = [item.categoryEn, item.angleEn].filter(Boolean).join(" · ");
      else if (activeMarketTab === "outfits") meta.textContent = [item.sourceEn, item.category].filter(Boolean).join(" · ");
      else meta.textContent = item.hairEn || "";
      card.appendChild(meta);

      card.addEventListener("click", function () {
        if (activeMarketTab === "portraits") {
          activeMarketRefs.character = {
            id: item.id,
            source: "market",
            name: item.name || item.code,
            traits: item.traits || item.hairEn || "",
            thumbUrl: item.thumbUrl,
            imageUrl: item.fullUrl || item.thumbUrl,
          };
        } else if (activeMarketTab === "poses") {
          activeMarketRefs.pose = {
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
          activeMarketRefs.outfit = {
            id: item.id,
            source: "market",
            name: item.name || item.code,
            isGlamour: Boolean(item.isGlamour),
            description: item.description || item.name,
            thumbUrl: item.thumbUrl,
            imageUrl: item.fullUrl || item.thumbUrl,
          };
        }
        renderMannequinStage();
        renderMarketGrid();
        runLocalDirector();
        showToast((I18N[lang] || I18N.en).assignedMarket);
      });

      grid.appendChild(card);
    });
  }

  // --- Persistence, History & Settings ---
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
      .then(function (res) {
        if (res && res.state) state = res.state;
      })
      .catch(function (err) {
        console.error("Save state error:", err);
      });
  }

  function loadLlmConfig() {
    try {
      return JSON.parse(localStorage.getItem(LLM_STORAGE_KEY) || "{}") || {};
    } catch (_e) {
      return {};
    }
  }

  function syncArtControlsFromState() {
    var ad = state.settings.artDirection;
    if ($("toggle-nobg")) $("toggle-nobg").checked = Boolean(ad.noBg);
    if ($("toggle-nsfw")) $("toggle-nsfw").checked = Boolean(ad.nsfw);
    if ($("range-grade-strength")) {
      $("range-grade-strength").value = Number(ad.gradeStrength !== undefined ? ad.gradeStrength : 50);
      $("grade-strength-val").textContent = $("range-grade-strength").value + "%";
    }
    updateModeVisibility();
    populateArtSelects();
    updateAgentUi();
  }

  function bindEvents() {
    document.querySelectorAll(".win-nav-item").forEach(function (btn) {
      btn.addEventListener("click", function () { switchView(btn.getAttribute("data-view")); });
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

    document.querySelectorAll("[data-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.settings.artDirection.mode = btn.getAttribute("data-mode");
        updateModeVisibility();
        schedulePersist();
      });
    });

    document.querySelectorAll("[data-open-market]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeMarketTab = btn.getAttribute("data-open-market");
        activeSubFilter = "all";
        marketPage = 1;
        switchView("supermarket");
      });
    });

    $("btn-back-studio").addEventListener("click", function () { switchView("studio"); });

    [["select-character", "character"], ["select-pose", "pose"], ["select-outfit", "outfit"]].forEach(function (pair) {
      $(pair[0]).addEventListener("change", function () {
        activeMarketRefs[pair[1]] = null;
        renderMannequinStage();
        runLocalDirector();
      });
    });

    ["input-props", "input-scene", "input-intent"].forEach(function (id) {
      $(id).addEventListener("input", function () {
        renderMannequinStage();
        runLocalDirector();
      });
    });

    $("toggle-nobg").addEventListener("change", function (e) {
      state.settings.artDirection.noBg = e.target.checked;
      renderMannequinStage();
      runLocalDirector();
      schedulePersist();
    });

    $("toggle-nsfw").addEventListener("change", function (e) {
      state.settings.artDirection.nsfw = e.target.checked;
      updateAgentUi();
      runLocalDirector();
      if ($("view-supermarket").classList.contains("active")) renderMarketGrid();
      schedulePersist();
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
      state.stylePresets = state.stylePresets || [];
      state.stylePresets.push({
        id: "preset-" + Date.now(),
        name: name.trim(),
        artDirection: Object.assign({}, state.settings.artDirection),
      });
      populateSavedPresets();
      persistState().then(function () { showToast((I18N[lang] || I18N.en).presetSaved); });
    });

    $("select-engine").addEventListener("change", runLocalDirector);
    $("btn-direct").addEventListener("click", runDirector);

    $("btn-copy-prompt").addEventListener("click", function () {
      var text = $("prompt-preview").value;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text);
      showToast((I18N[lang] || I18N.en).copied);
    });

    $("btn-save-history").addEventListener("click", function () {
      var ch = getActiveSlotAsset("character");
      state.history = state.history || [];
      state.history.unshift({
        id: "hist-" + Date.now(),
        title: ch ? ch.name : "Custom Mannequin",
        intent: $("input-intent").value,
        prompt: $("prompt-preview").value,
        artDirection: Object.assign({}, state.settings.artDirection),
        createdAt: new Date().toLocaleTimeString(),
      });
      state.history = state.history.slice(0, 50);
      renderHistory();
      persistState().then(function () { showToast((I18N[lang] || I18N.en).savedHistory); });
    });

    // Quick Add Asset
    document.querySelectorAll("[data-quick-add]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        quickAddKind = btn.getAttribute("data-quick-add");
        $("quick-add-box").hidden = false;
        $("quick-add-title").textContent = "Add " + quickAddKind;
        $("quick-add-name").value = "";
        $("quick-add-desc").value = "";
      });
    });
    $("btn-quick-cancel").addEventListener("click", function () { $("quick-add-box").hidden = true; });
    $("btn-quick-save").addEventListener("click", function () {
      var name = $("quick-add-name").value.trim();
      var desc = $("quick-add-desc").value.trim();
      if (!name) return;
      var id = quickAddKind + "-" + Date.now();
      if (quickAddKind === "character") state.characters.push({ id: id, name: name, traits: desc, notes: "" });
      else if (quickAddKind === "pose") state.poses.push({ id: id, name: name, description: desc });
      else if (quickAddKind === "outfit") state.outfits.push({ id: id, name: name, description: desc });
      activeMarketRefs[quickAddKind] = null;
      $("quick-add-box").hidden = true;
      populateAssetSelects();
      runLocalDirector();
      persistState();
    });

    // Agent Switcher
    document.querySelectorAll(".agent-pill").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeAgent = btn.getAttribute("data-agent");
        updateAgentUi();
        navigateWebview();
      });
    });
    $("btn-switch-venice").addEventListener("click", function () {
      activeAgent = "venice";
      updateAgentUi();
      navigateWebview();
    });
    $("btn-send-agent").addEventListener("click", sendToActiveAgent);
    $("btn-open-agent-tab").addEventListener("click", function () {
      window.open(getAgentTargetUrl(), "_blank", "noopener,noreferrer");
    });
    $("btn-reload-webview").addEventListener("click", function () {
      var wv = $("ai-webview");
      if (wv && typeof wv.reload === "function") wv.reload();
    });

    // Supermarket
    document.querySelectorAll(".market-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeMarketTab = btn.getAttribute("data-tab");
        activeSubFilter = "all";
        marketPage = 1;
        renderSupermarket();
      });
    });
    $("market-search").addEventListener("input", function () {
      marketPage = 1;
      renderMarketGrid();
    });
    $("btn-refresh-catalog").addEventListener("click", function () {
      if (activeMarketTab === "poses" || activeMarketTab === "outfits" || activeMarketTab === "portraits") {
        loadCatalog(activeMarketTab, true).then(renderMarketGrid);
      }
    });
    $("btn-load-more").addEventListener("click", function () {
      marketPage += 1;
      renderMarketGrid();
    });

    // Settings
    $("btn-save-llm").addEventListener("click", function () {
      localStorage.setItem(
        LLM_STORAGE_KEY,
        JSON.stringify({
          baseUrl: $("cfg-base-url").value.trim(),
          model: $("cfg-model").value.trim(),
          apiKey: $("cfg-api-key").value.trim(),
        })
      );
      showToast(lang === "vi" ? "Đã lưu cấu hình API Director." : "API Director settings saved.");
    });
    $("btn-export").addEventListener("click", function () { window.location.href = "/api/export"; });
    $("input-import-json").addEventListener("change", function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var imported = JSON.parse(reader.result);
          state = imported;
          persistState().then(function () {
            populateAssetSelects();
            syncArtControlsFromState();
            renderHistory();
            runLocalDirector();
            showToast("Imported studio.json");
          });
        } catch (err) {
          showToast("Invalid JSON: " + err.message);
        }
      };
      reader.readAsText(file);
    });
    $("btn-open-uploads").addEventListener("click", function () {
      fetch("/api/open-folder", { method: "POST" });
    });
  }

  function init() {
    if (isElectron) document.documentElement.classList.add("is-electron");
    applyTheme(theme);

    var llmCfg = loadLlmConfig();
    if ($("cfg-base-url")) $("cfg-base-url").value = llmCfg.baseUrl || "";
    if ($("cfg-model")) $("cfg-model").value = llmCfg.model || "";
    if ($("cfg-api-key")) $("cfg-api-key").value = llmCfg.apiKey || "";

    bindEvents();
    Promise.all([
      fetch("/api/state").then(function (r) { return r.json(); }),
      fetch("/data/art-direction-presets.json").then(function (r) { return r.json(); }),
      fetch("/data/reference-sources.json").then(function (r) { return r.json(); }).catch(function () { return null; }),
    ])
      .then(function (results) {
        state = results[0] || state;
        registry = results[1];
        referenceSources = results[2];
        populateAssetSelects();
        syncArtControlsFromState();
        renderHistory();
        applyTranslations();
      })
      .catch(function (err) {
        console.error("Initialization error:", err);
      });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
