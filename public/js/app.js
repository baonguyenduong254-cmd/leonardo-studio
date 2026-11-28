(function () {
  "use strict";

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
      refHubTitle: "Artist Reference & GitHub Style Hub",
      refHubSubtitle: "Curated free pose, anatomy, lighting, color palette, and GitHub style resources.",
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
      refHubTitle: "Kho Tham khảo Họa sĩ & Style GitHub",
      refHubSubtitle: "Tổng hợp các nguồn miễn phí về dáng, giải phẫu, ánh sáng, bảng màu và kho style GitHub.",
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

  var registry = null;
  var referenceSources = null;
  var activeRefCategory = "all";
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
    renderReferenceHub();
    renderOutput();
  }

  function populateSelect(selectEl, items, getLabel, selectedId) {
    if (!selectEl) return;
    selectEl.innerHTML = "";
    items.forEach(function (item) {
      var opt = document.createElement("option");
      opt.value = item.id;
      opt.textContent = getLabel(item);
      if (item.id === selectedId) opt.selected = true;
      selectEl.appendChild(opt);
    });
  }

  function populateAssetSelects() {
    populateSelect($("select-character"), state.characters, function (c) { return c.name || c.id; });
    populateSelect($("select-pose"), state.poses, function (p) { return p.name || p.id; });
    populateSelect($("select-outfit"), state.outfits, function (o) { return o.name || o.id; });
    populateSavedPresets();
    updateAssetPreviews();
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

    populateSelect(
      $("select-style"),
      registry.styles || [],
      function (item) { return (item.label && item.label[lang]) || item.id; },
      ad.style
    );
    populateSelect(
      $("select-medium"),
      registry.drawing_medium || [],
      function (item) { return (item.label && item.label[lang]) || item.id; },
      ad.medium
    );
    populateSelect(
      $("select-linework"),
      registry.linework || [],
      function (item) { return (item.label && item.label[lang]) || item.id; },
      ad.linework
    );
    populateSelect(
      $("select-shading"),
      registry.shading || [],
      function (item) {
        var label = (item.label && item.label[lang]) || item.id;
        return recShading.indexOf(item.id) !== -1 ? "★ " + label : label;
      },
      ad.shading
    );
    populateSelect(
      $("select-color-grade"),
      registry.color_grading || [],
      function (item) { return (item.label && item.label[lang]) || item.id; },
      ad.colorGrade
    );
    populateSelect(
      $("select-lighting"),
      registry.lighting || [],
      function (item) { return (item.label && item.label[lang]) || item.id; },
      ad.lighting
    );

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

  function updateAssetPreviews() {
    var ch = getSelectedAsset(state.characters, "select-character");
    var pose = getSelectedAsset(state.poses, "select-pose");
    var outfit = getSelectedAsset(state.outfits, "select-outfit");
    $("character-traits-preview").textContent = ch ? ch.traits || ch.notes || "" : "";
    $("pose-desc-preview").textContent = pose ? pose.description || "" : "";
    $("outfit-desc-preview").textContent = outfit ? outfit.description || "" : "";
  }

  function renderOutput() {
    if (!registry || !window.PromptCompiler) return;
    var compiled = window.PromptCompiler.compilePrompt(
      {
        character: getSelectedAsset(state.characters, "select-character"),
        pose: getSelectedAsset(state.poses, "select-pose"),
        outfit: getSelectedAsset(state.outfits, "select-outfit"),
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
        if (res && res.state) {
          state = res.state;
        }
      })
      .catch(function (err) {
        console.error("Failed to save state:", err);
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

    ["select-character", "select-pose", "select-outfit"].forEach(function (id) {
      $(id).addEventListener("change", function () {
        updateAssetPreviews();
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
      schedulePersist();
    });

    var adBindings = [
      ["select-style", "style"],
      ["select-medium", "medium"],
      ["select-linework", "linework"],
      ["select-shading", "shading"],
      ["select-color-grade", "colorGrade"],
      ["select-lighting", "lighting"],
    ];

    adBindings.forEach(function (pair) {
      $(pair[0]).addEventListener("change", function (e) {
        state.settings.artDirection[pair[1]] = e.target.value;
        if (pair[1] === "medium") populateArtDirectionSelects();
        if (pair[1] === "colorGrade") renderSwatches(e.target.value);
        renderOutput();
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
      var ch = getSelectedAsset(state.characters, "select-character");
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
    $("ref-search").addEventListener("input", renderReferenceGrid);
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
  }

  function renderReferenceHub() {
    if (!referenceSources) return;
    var catsEl = $("ref-categories");
    if (!catsEl) return;
    catsEl.innerHTML = "";
    (referenceSources.categories || []).forEach(function (cat) {
      var btn = document.createElement("button");
      btn.className = "ref-cat-btn" + (cat.id === activeRefCategory ? " active" : "");
      btn.textContent = (cat.label && (cat.label[lang] || cat.label.en)) || cat.id;
      btn.addEventListener("click", function () {
        activeRefCategory = cat.id;
        renderReferenceHub();
      });
      catsEl.appendChild(btn);
    });
    renderReferenceGrid();
  }

  function renderReferenceGrid() {
    if (!referenceSources) return;
    var grid = $("ref-grid");
    if (!grid) return;
    var query = ($("ref-search") && $("ref-search").value || "").trim().toLowerCase();
    grid.innerHTML = "";
    (referenceSources.items || [])
      .filter(function (item) {
        if (activeRefCategory !== "all" && item.category !== activeRefCategory) return false;
        if (!query) return true;
        var desc = (item.description && (item.description[lang] || item.description.en)) || "";
        var hay = [item.name, desc].concat(item.tags || []).join(" ").toLowerCase();
        return hay.indexOf(query) !== -1;
      })
      .forEach(function (item) {
        var card = document.createElement("a");
        card.className = "ref-card";
        card.href = item.url;
        card.target = "_blank";
        card.rel = "noopener noreferrer";

        var head = document.createElement("div");
        head.className = "ref-card-head";
        var title = document.createElement("span");
        title.className = "ref-card-title";
        title.textContent = item.name;
        var arrow = document.createElement("span");
        arrow.className = "version-pill";
        arrow.textContent = "↗";
        head.appendChild(title);
        head.appendChild(arrow);

        var descEl = document.createElement("p");
        descEl.className = "ref-card-desc";
        descEl.textContent = (item.description && (item.description[lang] || item.description.en)) || "";

        var tagsEl = document.createElement("div");
        tagsEl.className = "ref-tags";
        (item.tags || []).forEach(function (t) {
          var span = document.createElement("span");
          span.className = "ref-tag";
          span.textContent = t;
          tagsEl.appendChild(span);
        });

        card.appendChild(head);
        card.appendChild(descEl);
        card.appendChild(tagsEl);
        grid.appendChild(card);
      });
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
