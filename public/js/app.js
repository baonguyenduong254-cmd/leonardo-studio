(function () {
  "use strict";

  var PAGE_SIZE = 48;

  var I18N = {
    en: {
      subtitle: "Local-First Art Direction Studio",
      exportBtn: "Export JSON",
      contentTitle: "1. Subject & Scene",
      noBg: "No BG",
      characterLabel: "Character",
      poseLabel: "Pose",
      outfitLabel: "Outfit",
      sceneLabel: "Scene / Environment",
      addBtn: "+ Add",
      saveBtn: "Save",
      cancelBtn: "Cancel",
      artDirectionTitle: "2. Art Direction",
      modeBasic: "Basic",
      modeAdvanced: "Advanced",
      savedPresetsLabel: "Saved Art Presets",
      savePresetBtn: "+ Save Current",
      baseStyleLabel: "Base Style",
      mediumLabel: "Drawing Medium",
      lineworkLabel: "Linework",
      shadingLabel: "Shading",
      colorGradeLabel: "Color Grading",
      gradeStrengthLabel: "Grading Strength",
      lightingLabel: "Lighting",
      promptOutputTitle: "3. Compiled Prompt",
      copyPromptBtn: "Copy Prompt",
      saveHistoryBtn: "Save to History",
      historyTitle: "Recent History",
      copied: "Prompt copied to clipboard.",
      savedHistory: "Saved to history.",
      presetSaved: "Art Direction preset saved.",
      assetSaved: "Saved to your studio assets.",
      marketTitle: "All-in-One Visual Supermarket",
      marketSubtitle: "Click any Portrait, Pose, Outfit, or Art Direction card below to apply it straight into your prompt.",
      tabPoses: "Poses",
      tabOutfits: "Outfits",
      tabPortraits: "Portraits",
      tabArt: "Art Direction",
      tabLinks: "External Sites",
      loadMoreBtn: "Load More",
      agentSwitcherLabel: "AI Agent Target",
      includeRefsLabel: "Include Ref URLs",
      customPortBtn: "Custom Port",
      nsfwRouteMsg: "NSFW is ON — Venice AI handles unrestricted prompts best.",
      switchVeniceBtn: "Switch to Venice AI",
      viewportBtn: "Viewport",
      sentBrowser: "Prompt + Ref URLs copied! Opening AI Agent tab...",
      sentElectron: "Injected prompt + Ref URLs into embedded AI Agent!",
    },
    vi: {
      subtitle: "Studio Chỉ đạo Nghệ thuật Local-First",
      exportBtn: "Xuất JSON",
      contentTitle: "1. Nhân vật & Bối cảnh",
      noBg: "Tách nền",
      characterLabel: "Nhân vật",
      poseLabel: "Tư thế (Pose)",
      outfitLabel: "Trang phục",
      sceneLabel: "Bối cảnh / Môi trường",
      addBtn: "+ Thêm",
      saveBtn: "Lưu",
      cancelBtn: "Hủy",
      artDirectionTitle: "2. Art Direction",
      modeBasic: "Cơ bản",
      modeAdvanced: "Nâng cao",
      savedPresetsLabel: "Preset Art Direction đã lưu",
      savePresetBtn: "+ Lưu cấu hình",
      baseStyleLabel: "Phong cách nền (Style)",
      mediumLabel: "Chất liệu vẽ (Medium)",
      lineworkLabel: "Đặc tính nét vẽ (Linework)",
      shadingLabel: "Kỹ thuật đánh bóng (Shading)",
      colorGradeLabel: "Xử lý màu (Color Grading)",
      gradeStrengthLabel: "Cường độ màu",
      lightingLabel: "Ánh sáng (Lighting)",
      promptOutputTitle: "3. Prompt Tổng hợp",
      copyPromptBtn: "Sao chép Prompt",
      saveHistoryBtn: "Lưu vào Lịch sử",
      historyTitle: "Lịch sử gần đây",
      copied: "Đã sao chép prompt.",
      savedHistory: "Đã lưu vào lịch sử.",
      presetSaved: "Đã lưu preset Art Direction.",
      assetSaved: "Đã lưu vào kho tài sản của bạn.",
      marketTitle: "Siêu thị Tài nguyên Tham khảo Tất-cả-trong-một",
      marketSubtitle: "Bấm trực tiếp vào thẻ Khuôn mặt, Tư thế, Trang phục hoặc Art Direction bên dưới để đưa vào prompt ngay.",
      tabPoses: "Kho Pose",
      tabOutfits: "Trang phục",
      tabPortraits: "Khuôn mặt",
      tabArt: "Art Direction",
      tabLinks: "Trang tham khảo",
      loadMoreBtn: "Tải thêm",
      agentSwitcherLabel: "AI Agent Đích",
      includeRefsLabel: "Kèm link ảnh Ref",
      customPortBtn: "Cổng riêng",
      nsfwRouteMsg: "Đang bật NSFW — nên chuyển sang Venice AI để ít bị chặn.",
      switchVeniceBtn: "Chuyển sang Venice AI",
      viewportBtn: "Khung nhúng",
      sentBrowser: "Đã sao chép Prompt + link ảnh Ref! Đang mở tab AI Agent...",
      sentElectron: "Đã điền thẳng Prompt + link ảnh Ref vào AI Agent nhúng!",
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
        noBg: false,
        nsfw: false,
      },
    },
    history: [],
  };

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

  var registry = null;
  var referenceSources = null;
  var catalogs = { poses: null, outfits: null, portraits: null };
  var activeRefs = { character: null, pose: null, outfit: null };
  var activeAgent = "chatgpt";
  var activeMarketTab = "poses";
  var activeSubFilter = "all";
  var marketPage = 1;
  var lang = "en";
  var quickAddKind = null;
  var saveTimer = null;

  function $(id) {
    return document.getElementById(id);
  }

  function setStatus(msg) {
    var el = $("status-msg");
    if (!el) return;
    el.textContent = msg;
    setTimeout(function () {
      if (el.textContent === msg) el.textContent = "";
    }, 2500);
  }

  function applyTranslations() {
    var dict = I18N[lang] || I18N.en;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });
    populateArtDirectionSelects();
    renderSelectedRefStrip();
    updateAgentUi();
    renderSupermarket();
    renderOutput();
  }

  function populateSelect(selectEl, items, getLabel, selectedId) {
    if (!selectEl) return;
    var prev = selectedId || selectEl.value;
    selectEl.innerHTML = "";
    items.forEach(function (item) {
      var opt = document.createElement("option");
      opt.value = item.id;
      opt.textContent = getLabel(item);
      if (item.id === prev) opt.selected = true;
      selectEl.appendChild(opt);
    });
  }

  function populateAssetSelects() {
    populateSelect($("select-character"), state.characters, function (c) { return c.name || c.id; });
    populateSelect($("select-pose"), state.poses, function (p) { return p.name || p.id; });
    populateSelect($("select-outfit"), state.outfits, function (o) { return o.name || o.id; });
    populateSavedPresets();
    updateAssetPreviews();
    renderSelectedRefStrip();
  }

  function populateSavedPresets() {
    var sel = $("select-saved-preset");
    if (!sel) return;
    sel.innerHTML = "";
    var empty = document.createElement("option");
    empty.value = "";
    empty.textContent = lang === "vi" ? "-- Chọn preset đã lưu --" : "-- Select saved preset --";
    sel.appendChild(empty);
    (state.stylePresets || []).forEach(function (p) {
      var opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.name;
      sel.appendChild(opt);
    });
  }

  function populateArtDirectionSelects() {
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
        var label = (i.label && i.label[lang]) || i.id;
        return recShading.indexOf(i.id) !== -1 ? "★ " + label : label;
      },
      ad.shading
    );
    populateSelect($("select-color-grade"), registry.color_grading || [], function (i) { return (i.label && i.label[lang]) || i.id; }, ad.colorGrade);
    populateSelect($("select-lighting"), registry.lighting || [], function (i) { return (i.label && i.label[lang]) || i.id; }, ad.lighting);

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
      var dot = document.createElement("span");
      dot.className = "swatch";
      dot.style.backgroundColor = hex;
      box.appendChild(dot);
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

  function getSelectedAsset(list, selectId) {
    var sel = $(selectId);
    if (!sel || !sel.value) return null;
    return list.find(function (item) { return item.id === sel.value; }) || null;
  }

  function getActiveAsset(slot) {
    if (activeRefs[slot]) return activeRefs[slot];
    if (slot === "character") return getSelectedAsset(state.characters, "select-character");
    if (slot === "pose") return getSelectedAsset(state.poses, "select-pose");
    if (slot === "outfit") return getSelectedAsset(state.outfits, "select-outfit");
    return null;
  }

  function updateAssetPreviews() {
    var ch = getActiveAsset("character");
    var pose = getActiveAsset("pose");
    var outfit = getActiveAsset("outfit");
    $("character-traits-preview").textContent = ch ? ch.traits || ch.notes || "" : "";
    $("pose-desc-preview").textContent = pose ? pose.description || "" : "";
    $("outfit-desc-preview").textContent = outfit ? outfit.description || "" : "";
  }

  function saveActiveRefToStudio(slot) {
    var ref = activeRefs[slot];
    if (!ref) return;
    var id = slot + "-" + Date.now();
    if (slot === "character") {
      state.characters.push({
        id: id,
        name: ref.name,
        portraitUrl: ref.thumbUrl || "",
        heroUrl: ref.fullUrl || "",
        traits: ref.traits || ref.name,
        notes: "Saved from Portrait Supermarket",
      });
    } else if (slot === "pose") {
      state.poses.push({
        id: id,
        name: ref.name,
        imageUrl: ref.thumbUrl || "",
        description: ref.description || ref.name,
      });
    } else if (slot === "outfit") {
      state.outfits.push({
        id: id,
        name: ref.name,
        imageUrl: ref.thumbUrl || "",
        description: ref.description || ref.name,
      });
    }
    activeRefs[slot] = null;
    populateAssetSelects();
    var selId = slot === "character" ? "select-character" : slot === "pose" ? "select-pose" : "select-outfit";
    $(selId).value = id;
    updateAssetPreviews();
    renderSelectedRefStrip();
    renderOutput();
    persistState().then(function () {
      setStatus((I18N[lang] || I18N.en).assetSaved);
    });
  }

  function renderSelectedRefStrip() {
    var strip = $("selected-ref-strip");
    if (!strip) return;
    strip.innerHTML = "";
    var slots = [
      { key: "character", label: lang === "vi" ? "Khuôn mặt" : "Character" },
      { key: "pose", label: lang === "vi" ? "Tư thế" : "Pose" },
      { key: "outfit", label: lang === "vi" ? "Trang phục" : "Outfit" },
    ];
    slots.forEach(function (s) {
      var active = getActiveAsset(s.key);
      var isMarket = Boolean(activeRefs[s.key]);
      var box = document.createElement("div");
      box.className = "ref-slot" + (isMarket ? " active-market" : "");

      var top = document.createElement("div");
      top.className = "ref-slot-top";
      var lbl = document.createElement("span");
      lbl.textContent = s.label;
      top.appendChild(lbl);

      if (isMarket) {
        var actions = document.createElement("div");
        actions.className = "ref-slot-actions";
        var saveBtn = document.createElement("button");
        saveBtn.className = "mini-btn";
        saveBtn.textContent = "+";
        saveBtn.title = "Save to studio";
        saveBtn.addEventListener("click", function () { saveActiveRefToStudio(s.key); });
        var clearBtn = document.createElement("button");
        clearBtn.className = "mini-btn";
        clearBtn.textContent = "×";
        clearBtn.title = "Clear supermarket ref";
        clearBtn.addEventListener("click", function () {
          activeRefs[s.key] = null;
          updateAssetPreviews();
          renderSelectedRefStrip();
          renderSupermarketGrid();
          renderOutput();
        });
        actions.appendChild(saveBtn);
        actions.appendChild(clearBtn);
        top.appendChild(actions);
      }
      box.appendChild(top);

      var thumb = active && (active.thumbUrl || active.portraitUrl || active.imageUrl);
      if (thumb) {
        var img = document.createElement("img");
        img.className = "ref-slot-thumb";
        img.src = thumb;
        img.alt = active.name || s.label;
        box.appendChild(img);
      } else {
        var ph = document.createElement("div");
        ph.className = "ref-slot-placeholder";
        ph.textContent = isMarket ? "Selected" : "Text / Preset";
        box.appendChild(ph);
      }

      var nameEl = document.createElement("div");
      nameEl.className = "ref-slot-name";
      nameEl.textContent = active ? active.name || active.id : "-";
      box.appendChild(nameEl);

      strip.appendChild(box);
    });
  }

  function renderOutput() {
    if (!registry || !window.PromptCompiler) return;
    var compiled = window.PromptCompiler.compilePrompt(
      {
        character: getActiveAsset("character"),
        pose: getActiveAsset("pose"),
        outfit: getActiveAsset("outfit"),
        scene: $("input-scene").value,
        artDirection: state.settings.artDirection,
      },
      registry
    );

    $("prompt-preview").value = compiled.prompt;

    var warnBox = $("warnings-container");
    warnBox.innerHTML = "";
    compiled.warnings.forEach(function (w) {
      var div = document.createElement("div");
      div.className = "warning-item " + (w.severity === "info" ? "info" : "warning");
      div.textContent = (w.message && (w.message[lang] || w.message.en)) || "";
      warnBox.appendChild(div);
    });

    var ad = state.settings.artDirection;
    var medium = (registry.drawing_medium || []).find(function (m) { return m.id === ad.medium; });
    var rec = (medium && medium.recommendedShading) || [];
    $("shading-rec-badge").hidden = rec.indexOf(ad.shading) === -1;
  }

  function renderHistory() {
    var list = $("history-list");
    if (!list) return;
    list.innerHTML = "";
    (state.history || []).slice(0, 15).forEach(function (item) {
      var li = document.createElement("li");
      li.className = "history-item";
      var title = document.createElement("strong");
      title.textContent = (item.title || "Compiled Prompt") + " · " + (item.createdAt || "");
      var preview = document.createElement("span");
      preview.textContent = (item.prompt || "").slice(0, 120);
      li.appendChild(title);
      li.appendChild(preview);
      li.addEventListener("click", function () {
        $("prompt-preview").value = item.prompt || "";
      });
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
        console.error("Failed to save state:", err);
      });
  }

  // --- Visual Supermarket Logic ---
  function loadCatalog(tab, forceRefresh) {
    var endpoints = {
      poses: "/api/pose-catalog",
      outfits: "/api/outfit-catalog",
      portraits: "/api/portrait-catalog",
    };
    var url = endpoints[tab];
    if (!url) return Promise.resolve(null);
    if (!forceRefresh && catalogs[tab]) return Promise.resolve(catalogs[tab]);

    $("market-status").textContent = lang === "vi" ? "Đang tải dữ liệu siêu thị..." : "Loading supermarket catalog...";
    return fetch(url + (forceRefresh ? "?refresh=1" : ""))
      .then(function (r) { return r.json(); })
      .then(function (data) {
        catalogs[tab] = data;
        if (data && typeof data.total === "number" && $("count-" + tab)) {
          $("count-" + tab).textContent = data.total.toLocaleString();
        }
        return data;
      })
      .catch(function (err) {
        $("market-status").textContent = "Failed to load catalog: " + err.message;
        return null;
      });
  }

  function getSubFiltersForTab(tab) {
    if (tab === "poses") {
      return [
        { id: "all", label: { en: "All", vi: "Tất cả" } },
        { id: "standard", label: { en: "Full Body · Standard", vi: "Toàn thân · Tiêu chuẩn" } },
        { id: "upper", label: { en: "Upper Body", vi: "Nửa thân" } },
        { id: "duo", label: { en: "2 Characters", vi: "2 Nhân vật" } },
        { id: "glamour", label: { en: "Glamour", vi: "Gợi cảm" } },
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
        { id: "updo", label: { en: "Updo / Tied", vi: "Buộc / Búi" } },
      ];
    }
    if (tab === "art") {
      return [
        { id: "all", label: { en: "All (67)", vi: "Tất cả (67)" } },
        { id: "styles", label: { en: "Styles (16)", vi: "Phong cách (16)" } },
        { id: "drawing_medium", label: { en: "Medium (12)", vi: "Chất liệu (12)" } },
        { id: "linework", label: { en: "Linework (8)", vi: "Nét vẽ (8)" } },
        { id: "shading", label: { en: "Shading (10)", vi: "Đánh bóng (10)" } },
        { id: "color_grading", label: { en: "Color Grading (11)", vi: "Màu sắc (11)" } },
        { id: "lighting", label: { en: "Lighting (10)", vi: "Ánh sáng (10)" } },
      ];
    }
    if (tab === "links" && referenceSources) {
      return referenceSources.categories || [];
    }
    return [];
  }

  function renderSubFilters() {
    var box = $("market-subfilters");
    if (!box) return;
    box.innerHTML = "";
    getSubFiltersForTab(activeMarketTab).forEach(function (f) {
      var btn = document.createElement("button");
      btn.className = "ref-cat-btn" + (f.id === activeSubFilter ? " active" : "");
      btn.textContent = (f.label && (f.label[lang] || f.label.en)) || f.id;
      btn.addEventListener("click", function () {
        activeSubFilter = f.id;
        marketPage = 1;
        renderSubFilters();
        renderSupermarketGrid();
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
      loadCatalog(activeMarketTab, false).then(renderSupermarketGrid);
    } else {
      renderSupermarketGrid();
    }
  }

  function renderSupermarketGrid() {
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
      var linkItems = (referenceSources && referenceSources.items) || [];
      var filteredLinks = linkItems.filter(function (item) {
        if (activeSubFilter !== "all" && item.category !== activeSubFilter) return false;
        if (!query) return true;
        var desc = (item.description && (item.description[lang] || item.description.en)) || "";
        return [item.name, desc].concat(item.tags || []).join(" ").toLowerCase().indexOf(query) !== -1;
      });
      statusEl.textContent = filteredLinks.length + " resources";
      filteredLinks.forEach(function (item) {
        var a = document.createElement("a");
        a.className = "market-card";
        a.href = item.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.innerHTML = "";
        var title = document.createElement("div");
        title.className = "market-card-title";
        title.textContent = item.name + " ↗";
        var desc = document.createElement("div");
        desc.className = "market-card-meta";
        desc.textContent = (item.description && (item.description[lang] || item.description.en)) || "";
        a.appendChild(title);
        a.appendChild(desc);
        grid.appendChild(a);
      });
      return;
    }

    if (activeMarketTab === "art") {
      loadMoreWrap.hidden = true;
      if (!registry) return;
      var dimMap = [
        { key: "styles", field: "style", label: "Style" },
        { key: "drawing_medium", field: "medium", label: "Medium" },
        { key: "linework", field: "linework", label: "Linework" },
        { key: "shading", field: "shading", label: "Shading" },
        { key: "color_grading", field: "colorGrade", label: "Color" },
        { key: "lighting", field: "lighting", label: "Lighting" },
      ];
      var artCards = [];
      dimMap.forEach(function (d) {
        if (activeSubFilter !== "all" && activeSubFilter !== d.key) return;
        (registry[d.key] || []).forEach(function (p) {
          var label = (p.label && (p.label[lang] || p.label.en)) || p.id;
          var hay = [label, p.prompt || ""].concat(p.tags || []).join(" ").toLowerCase();
          if (query && hay.indexOf(query) === -1) return;
          artCards.push({ dim: d, preset: p, label: label });
        });
      });
      statusEl.textContent = artCards.length + " presets";
      artCards.forEach(function (entry) {
        var isSelected = state.settings.artDirection[entry.dim.field] === entry.preset.id;
        var card = document.createElement("button");
        card.type = "button";
        card.className = "market-card" + (isSelected ? " selected" : "");
        var title = document.createElement("div");
        title.className = "market-card-title";
        title.textContent = entry.label;
        var meta = document.createElement("div");
        meta.className = "market-card-meta";
        var badge = document.createElement("span");
        badge.className = "ref-tag";
        badge.textContent = entry.dim.label;
        meta.appendChild(badge);
        if (Array.isArray(entry.preset.swatches)) {
          entry.preset.swatches.forEach(function (hex) {
            var sw = document.createElement("span");
            sw.className = "swatch";
            sw.style.backgroundColor = hex;
            meta.appendChild(sw);
          });
        }
        var promptLine = document.createElement("div");
        promptLine.className = "market-card-meta";
        promptLine.textContent = (entry.preset.prompt || "Scene default").slice(0, 95);
        card.appendChild(title);
        card.appendChild(meta);
        card.appendChild(promptLine);
        card.addEventListener("click", function () {
          state.settings.artDirection[entry.dim.field] = entry.preset.id;
          syncArtControlsFromState();
          renderOutput();
          renderSupermarketGrid();
          schedulePersist();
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

    var limit = marketPage * PAGE_SIZE;
    var slice = filtered.slice(0, limit);
    statusEl.textContent =
      (lang === "vi" ? "Hiển thị " : "Showing ") +
      slice.length.toLocaleString() +
      " / " +
      filtered.length.toLocaleString();
    loadMoreWrap.hidden = slice.length >= filtered.length;

    slice.forEach(function (item) {
      var slotKey = activeMarketTab === "portraits" ? "character" : activeMarketTab === "poses" ? "pose" : "outfit";
      var isSelected = activeRefs[slotKey] && activeRefs[slotKey].id === item.id;
      var card = document.createElement("button");
      card.type = "button";
      card.className = "market-card" + (isSelected ? " selected" : "");

      var img = document.createElement("img");
      img.className = "market-thumb";
      img.loading = "lazy";
      img.src = item.thumbUrl || item.fullUrl || "";
      img.alt = item.name || item.code || "Reference";
      card.appendChild(img);

      var title = document.createElement("div");
      title.className = "market-card-title";
      title.textContent = item.name || item.code || item.id;
      card.appendChild(title);

      var meta = document.createElement("div");
      meta.className = "market-card-meta";
      if (activeMarketTab === "poses") {
        meta.textContent = [item.categoryEn, item.angleEn, item.lineEn].filter(Boolean).join(" · ");
      } else if (activeMarketTab === "outfits") {
        meta.textContent = [item.sourceEn, item.category].filter(Boolean).join(" · ");
      } else {
        meta.textContent = item.hairEn || item.section || "";
      }
      card.appendChild(meta);

      card.addEventListener("click", function () {
        if (activeMarketTab === "portraits") {
          activeRefs.character = {
            id: item.id,
            name: item.name || item.code,
            traits: item.traits || item.hairEn || item.name,
            thumbUrl: item.thumbUrl,
            fullUrl: item.fullUrl,
          };
        } else if (activeMarketTab === "poses") {
          var poseDesc = [item.categoryEn, item.angleEn + " angle", item.name].filter(Boolean).join(", ");
          activeRefs.pose = {
            id: item.id,
            name: item.name || item.code,
            description: poseDesc,
            thumbUrl: item.thumbUrl,
            fullUrl: item.fullUrl,
          };
        } else if (activeMarketTab === "outfits") {
          activeRefs.outfit = {
            id: item.id,
            name: item.name || item.code,
            description: item.description || item.name,
            thumbUrl: item.thumbUrl,
            fullUrl: item.fullUrl,
          };
        }
        updateAssetPreviews();
        renderSelectedRefStrip();
        renderSupermarketGrid();
        renderOutput();
      });

      grid.appendChild(card);
    });
  }

  function openQuickAdd(kind) {
    quickAddKind = kind;
    $("quick-add-box").hidden = false;
    $("quick-add-title").textContent = "Add " + kind;
    $("quick-add-name").value = "";
    $("quick-add-desc").value = "";
  }

  function bindEvents() {
    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        lang = btn.getAttribute("data-lang");
        document.querySelectorAll("[data-lang]").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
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

    [
      ["select-character", "character"],
      ["select-pose", "pose"],
      ["select-outfit", "outfit"],
    ].forEach(function (pair) {
      $(pair[0]).addEventListener("change", function () {
        activeRefs[pair[1]] = null;
        updateAssetPreviews();
        renderSelectedRefStrip();
        renderSupermarketGrid();
        renderOutput();
      });
    });

    $("input-scene").addEventListener("input", renderOutput);

    $("toggle-nobg").addEventListener("change", function (e) {
      state.settings.artDirection.noBg = e.target.checked;
      renderOutput();
      schedulePersist();
    });

    $("toggle-nsfw").addEventListener("change", function (e) {
      state.settings.artDirection.nsfw = e.target.checked;
      updateAgentUi();
      renderSupermarketGrid();
      schedulePersist();
    });

    document.querySelectorAll(".agent-tab").forEach(function (btn) {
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

    $("btn-toggle-viewport").addEventListener("click", function () {
      var wrap = $("agent-viewport-wrap");
      if (wrap) wrap.hidden = !wrap.hidden;
    });

    $("btn-reload-webview").addEventListener("click", function () {
      var wv = $("ai-webview");
      if (wv && typeof wv.reload === "function") wv.reload();
    });

    [
      ["select-style", "style"],
      ["select-medium", "medium"],
      ["select-linework", "linework"],
      ["select-shading", "shading"],
      ["select-color-grade", "colorGrade"],
      ["select-lighting", "lighting"],
    ].forEach(function (pair) {
      $(pair[0]).addEventListener("change", function (e) {
        state.settings.artDirection[pair[1]] = e.target.value;
        if (pair[1] === "medium") populateArtDirectionSelects();
        if (pair[1] === "colorGrade") renderSwatches(e.target.value);
        renderOutput();
        if (activeMarketTab === "art") renderSupermarketGrid();
        schedulePersist();
      });
    });

    $("range-grade-strength").addEventListener("input", function (e) {
      var val = Number(e.target.value);
      state.settings.artDirection.gradeStrength = val;
      $("grade-strength-val").textContent = val + "%";
      renderOutput();
      schedulePersist();
    });

    $("select-saved-preset").addEventListener("change", function (e) {
      var preset = (state.stylePresets || []).find(function (p) { return p.id === e.target.value; });
      if (!preset || !preset.artDirection) return;
      state.settings.artDirection = Object.assign({}, state.settings.artDirection, preset.artDirection);
      syncArtControlsFromState();
      renderOutput();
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
      persistState().then(function () {
        setStatus((I18N[lang] || I18N.en).presetSaved);
      });
    });

    $("btn-copy-prompt").addEventListener("click", function () {
      var text = $("prompt-preview").value;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text);
      }
      setStatus((I18N[lang] || I18N.en).copied);
    });

    $("btn-save-history").addEventListener("click", function () {
      var ch = getActiveAsset("character");
      state.history = state.history || [];
      state.history.unshift({
        id: "hist-" + Date.now(),
        title: ch ? ch.name : "Custom Prompt",
        prompt: $("prompt-preview").value,
        artDirection: Object.assign({}, state.settings.artDirection),
        createdAt: new Date().toLocaleTimeString(),
      });
      state.history = state.history.slice(0, 50);
      renderHistory();
      persistState().then(function () {
        setStatus((I18N[lang] || I18N.en).savedHistory);
      });
    });

    $("btn-export").addEventListener("click", function () {
      window.location.href = "/api/export";
    });

    $("btn-add-character").addEventListener("click", function () { openQuickAdd("character"); });
    $("btn-add-pose").addEventListener("click", function () { openQuickAdd("pose"); });
    $("btn-add-outfit").addEventListener("click", function () { openQuickAdd("outfit"); });
    $("btn-quick-cancel").addEventListener("click", function () { $("quick-add-box").hidden = true; });
    $("btn-quick-save").addEventListener("click", function () {
      var name = $("quick-add-name").value.trim();
      var desc = $("quick-add-desc").value.trim();
      if (!name) return;
      var id = quickAddKind + "-" + Date.now();
      if (quickAddKind === "character") {
        state.characters.push({ id: id, name: name, traits: desc, notes: "" });
      } else if (quickAddKind === "pose") {
        state.poses.push({ id: id, name: name, description: desc });
      } else if (quickAddKind === "outfit") {
        state.outfits.push({ id: id, name: name, description: desc });
      }
      $("quick-add-box").hidden = true;
      populateAssetSelects();
      renderOutput();
      persistState();
    });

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
      renderSupermarketGrid();
    });

    $("btn-refresh-catalog").addEventListener("click", function () {
      if (activeMarketTab === "poses" || activeMarketTab === "outfits" || activeMarketTab === "portraits") {
        loadCatalog(activeMarketTab, true).then(renderSupermarketGrid);
      }
    });

    $("btn-load-more").addEventListener("click", function () {
      marketPage += 1;
      renderSupermarketGrid();
    });
  }

  function getAgentTargetUrl() {
    if (activeAgent === "custom") {
      return ($("input-custom-port") && $("input-custom-port").value.trim()) || "http://127.0.0.1:7860";
    }
    return AGENT_URLS[activeAgent] || AGENT_URLS.chatgpt;
  }

  function updateAgentUi() {
    document.querySelectorAll(".agent-tab").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-agent") === activeAgent);
    });
    var customInput = $("input-custom-port");
    if (customInput) customInput.hidden = activeAgent !== "custom";

    var label = AGENT_LABELS[activeAgent] || "AI Agent";
    var sendBtn = $("btn-send-agent");
    if (sendBtn) {
      sendBtn.textContent = (lang === "vi" ? "Gửi thẳng vào " : "Send to ") + label;
    }

    var vpTitle = $("viewport-title");
    if (vpTitle) vpTitle.textContent = "Embedded AI Agent — " + label;

    var banner = $("nsfw-route-banner");
    if (banner) {
      var isNsfw = Boolean(state.settings && state.settings.artDirection && state.settings.artDirection.nsfw);
      banner.hidden = !(isNsfw && activeAgent !== "venice");
    }

    var isElectron = navigator.userAgent.indexOf("Electron") !== -1;
    var toggleVp = $("btn-toggle-viewport");
    if (toggleVp) toggleVp.hidden = !isElectron;
    var wrap = $("agent-viewport-wrap");
    if (wrap && isElectron) wrap.hidden = false;
  }

  function navigateWebview() {
    var wv = $("ai-webview");
    if (wv && navigator.userAgent.indexOf("Electron") !== -1) {
      wv.src = getAgentTargetUrl();
    }
  }

  function getSendPayload() {
    var promptText = ($("prompt-preview") && $("prompt-preview").value.trim()) || "";
    var includeRefs = $("toggle-include-refs") && $("toggle-include-refs").checked;
    if (!includeRefs) return promptText;

    var refLines = [];
    var ch = getActiveAsset("character");
    var pose = getActiveAsset("pose");
    var outfit = getActiveAsset("outfit");
    var chUrl = ch && (ch.fullUrl || ch.heroUrl || ch.portraitUrl || ch.thumbUrl);
    var poseUrl = pose && (pose.fullUrl || pose.imageUrl || pose.thumbUrl);
    var outfitUrl = outfit && (outfit.fullUrl || outfit.imageUrl || outfit.thumbUrl);

    if (chUrl) refLines.push("- Character Reference: " + chUrl);
    if (poseUrl) refLines.push("- Pose Reference: " + poseUrl);
    if (outfitUrl) refLines.push("- Outfit Reference: " + outfitUrl);

    if (!refLines.length) return promptText;
    return promptText + "\n\nReference Images:\n" + refLines.join("\n");
  }

  function sendToActiveAgent() {
    var payload = getSendPayload();
    if (!payload) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(payload);
    }

    var wv = $("ai-webview");
    var isElectron = navigator.userAgent.indexOf("Electron") !== -1;
    if (isElectron && wv && typeof wv.executeJavaScript === "function") {
      var wrap = $("agent-viewport-wrap");
      if (wrap) wrap.hidden = false;
      var escaped = JSON.stringify(payload);
      var injectCode =
        "(function(){var txt=" +
        escaped +
        ";var el=document.querySelector('#prompt-textarea, div[contenteditable=\"true\"], textarea');if(!el)return false;" +
        "el.focus();if(el.tagName==='TEXTAREA'){el.value=txt;el.dispatchEvent(new Event('input',{bubbles:true}));}" +
        "else{el.innerText=txt;el.dispatchEvent(new InputEvent('input',{bubbles:true,data:txt}));}" +
        "setTimeout(function(){var btn=document.querySelector('button[data-testid=\"send-button\"], button[aria-label*=\"Send\"], button[type=\"submit\"]');if(btn&&!btn.disabled)btn.click();},180);return true;})();";
      wv.executeJavaScript(injectCode);
      setStatus((I18N[lang] || I18N.en).sentElectron);
      return;
    }

    window.open(getAgentTargetUrl(), "_blank", "noopener,noreferrer");
    setStatus((I18N[lang] || I18N.en).sentBrowser);
  }

  function syncArtControlsFromState() {
    var ad = state.settings.artDirection;
    $("toggle-nobg").checked = Boolean(ad.noBg);
    $("toggle-nsfw").checked = Boolean(ad.nsfw);
    $("range-grade-strength").value = Number(ad.gradeStrength !== undefined ? ad.gradeStrength : 50);
    $("grade-strength-val").textContent = $("range-grade-strength").value + "%";
    updateModeVisibility();
    populateArtDirectionSelects();
  }

  function init() {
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
