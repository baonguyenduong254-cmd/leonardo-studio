/*
 * Leonardo Studio — Director
 * Pure logic (no DOM): turns a dressed mannequin + the user's intent into a final,
 * conflict-resolved image prompt with numbered reference-image roles.
 * Works in the browser (window.Director) and in Node (module.exports) for tests.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.Director = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // Detection vocabularies (EN + VI)
  // ---------------------------------------------------------------------------
  var MINOR_RISK =
    /\b(child|children|kid|kids|minor|minors|underage|under-age|loli|lolita|shota|teen|teens|teenage|teenager|preteen|pre-teen|schoolgirl|schoolboy|little girl|little boy|young girl|young boy|toddler|infant|elementary school|middle school|junior high)\b|trẻ em|trẻ con|bé gái|bé trai|học sinh|nữ sinh|nam sinh|vị thành niên|chưa thành niên|thiếu nhi|\b(1[0-7]|[1-9])\s*(tuổi|years?\s*old|yo|y\/o)\b/i;

  var EXPLICIT =
    /\b(nsfw|nude|nudity|naked|topless|bottomless|nipples?|genitals?|sex|sexual|intercourse|erotic|explicit|porn\w*|lewd|hentai|orgasm|masturbat\w*|undress\w*|stripping|striptease|lingerie|bdsm|bondage|fellatio|blowjob|penetrat\w*)\b|khỏa thân|khoả thân|trần truồng|lõa thể|khoe ngực|làm tình|quan hệ tình dục|tình dục|cởi đồ|cởi áo|cởi quần|thủ dâm|gợi dục|nội y|đồ lót|bán khỏa thân/i;

  var UNDRESS =
    /\b(undress\w*|stripping|striptease|topless|nude|naked|taking off|takes off|removing (her|his|their))\b|cởi|khỏa thân|khoả thân|trần truồng|bán khỏa thân/i;

  var NIGHT = /\b(night|midnight|moonlit|moonlight|starry)\b|ban đêm|nửa đêm|đêm khuya|ánh trăng/i;

  var VIETNAMESE = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;

  var POSTURE_RULES = [
    { id: "lying", re: /\b(lie|lies|lying|laying|lay down|reclin\w*|sprawl\w*)\b|nằm/i },
    { id: "kneeling", re: /\b(kneel\w*|on (her|his|their) knees|all fours)\b|quỳ/i },
    { id: "crouching", re: /\b(crouch\w*|squat\w*)\b|ngồi xổm|ngồi chồm hổm/i },
    { id: "sitting", re: /\b(sit|sits|sitting|seated|sat)\b|ngồi/i },
    { id: "running", re: /\b(run|runs|running|sprint\w*|dashing)\b|chạy/i },
    { id: "jumping", re: /\b(jump\w*|leap\w*)\b|bật nhảy|nhảy lên/i },
    { id: "fighting", re: /\b(fight\w*|attack\w*|slash\w*|swing\w*|punch\w*|kick\w*|duel\w*|combat|draws? (a|her|his) (sword|blade))\b|chiến đấu|tấn công|chém|vung kiếm|rút kiếm|giao chiến/i },
    { id: "walking", re: /\b(walk|walks|walking|stroll\w*|strid\w*)\b|đi bộ|dạo bước|bước đi|đang đi/i },
    { id: "standing", re: /\b(stand|stands|standing)\b|đứng/i },
  ];

  var STATIC_POSTURES = { standing: 1, sitting: 1, lying: 1, kneeling: 1, crouching: 1 };

  var POSTURE_LABELS = {
    standing: { en: "standing", vi: "đứng" },
    sitting: { en: "sitting", vi: "ngồi" },
    lying: { en: "lying", vi: "nằm" },
    kneeling: { en: "kneeling", vi: "quỳ" },
    crouching: { en: "crouching", vi: "ngồi xổm" },
    running: { en: "running", vi: "chạy" },
    jumping: { en: "jumping", vi: "nhảy" },
    fighting: { en: "fighting", vi: "chiến đấu" },
    walking: { en: "walking", vi: "đi bộ" },
    action: { en: "action", vi: "hành động" },
  };

  // ---------------------------------------------------------------------------
  // Small helpers
  // ---------------------------------------------------------------------------
  function str(v) {
    return v === undefined || v === null ? "" : String(v).trim();
  }

  function sentence(text) {
    var t = str(text).replace(/\s+/g, " ");
    if (!t) return "";
    t = t.charAt(0).toUpperCase() + t.slice(1);
    return /[.!?…»"]$/.test(t) ? t : t + ".";
  }

  function find(list, id) {
    if (!Array.isArray(list) || !list.length) return null;
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === id) return list[i];
    }
    return null;
  }

  function label(preset, lang) {
    if (!preset || !preset.label) return preset ? preset.id : "";
    return preset.label[lang] || preset.label.en || preset.id;
  }

  function note(level, en, vi) {
    return { level: level, en: en, vi: vi };
  }

  function gradeDescriptor(strength) {
    var v = Number(strength);
    if (isNaN(v)) v = 50;
    v = Math.max(0, Math.min(100, Math.round(v)));
    if (v === 0) return null;
    if (v <= 30) return "subtle";
    if (v <= 70) return "moderate";
    if (v <= 90) return "strong";
    return "intense";
  }

  function stripPhrases(text, phrases) {
    if (!text || !Array.isArray(phrases) || !phrases.length) return str(text);
    var lowered = phrases.map(function (p) {
      return String(p).toLowerCase().trim();
    });
    return text
      .split(",")
      .map(function (c) {
        return c.trim();
      })
      .filter(function (c) {
        if (!c) return false;
        var lc = c.toLowerCase();
        return !lowered.some(function (p) {
          return p && lc.indexOf(p) !== -1;
        });
      })
      .join(", ");
  }

  function detectPosture(text) {
    var t = str(text);
    if (!t) return null;
    for (var i = 0; i < POSTURE_RULES.length; i++) {
      if (POSTURE_RULES[i].re.test(t)) return POSTURE_RULES[i].id;
    }
    return null;
  }

  function posePosture(pose) {
    if (!pose) return null;
    var cat = str(pose.categoryEn).toLowerCase();
    if (cat) {
      if (/crouch/.test(cat)) return "crouching";
      if (/kneel|all fours|from behind/.test(cat)) return "kneeling";
      if (/lying|missionary/.test(cat)) return "lying";
      if (/sitting|seated|riding/.test(cat)) return "sitting";
      if (/action/.test(cat)) return "action";
      if (/standing|leaning|looking back|twisting|arching/.test(cat)) return "standing";
    }
    return detectPosture([pose.description, pose.name].join(" "));
  }

  function postureConflict(intentP, poseP) {
    if (!intentP || !poseP || intentP === poseP) return false;
    if (poseP === "action") return STATIC_POSTURES[intentP] === 1 && intentP !== "standing";
    if (intentP === "walking" || intentP === "fighting") return poseP !== "standing";
    if (intentP === "running" || intentP === "jumping") return true;
    return STATIC_POSTURES[intentP] === 1 && STATIC_POSTURES[poseP] === 1;
  }

  function detectExplicit(text) {
    return EXPLICIT.test(str(text));
  }

  function detectMinorRisk(text) {
    return MINOR_RISK.test(str(text));
  }

  function isVietnamese(text) {
    return VIETNAMESE.test(str(text));
  }

  // ---------------------------------------------------------------------------
  // Mannequin readiness
  // ---------------------------------------------------------------------------
  function readiness(m) {
    var mq = m || {};
    var core = [
      { id: "character", filled: Boolean(mq.character) },
      { id: "pose", filled: Boolean(mq.pose) },
      { id: "outfit", filled: Boolean(mq.outfit) },
      { id: "scene", filled: Boolean(str(mq.scene) || mq.isolate) },
    ];
    var filled = core.filter(function (c) {
      return c.filled;
    }).length;
    return { slots: core, filled: filled, total: core.length, canDirect: Boolean(mq.character) };
  }

  // ---------------------------------------------------------------------------
  // Reference images (numbered in the exact order they are pasted into chat)
  // ---------------------------------------------------------------------------
  var REF_ROLES = {
    character: {
      en: "Character identity — keep the face, hairstyle, hair colour and eye colour. Ignore its art style, clothing and background.",
      vi: "Nhận diện nhân vật",
    },
    pose: {
      en: "Pose — copy the body pose, limb placement and camera angle only. Ignore its identity, clothing and style.",
      vi: "Tư thế",
    },
    poseAngleOnly: {
      en: "Camera & proportions — use only for camera angle, framing and body proportions. Do NOT copy its posture.",
      vi: "Góc máy & tỉ lệ",
    },
    outfit: {
      en: "Outfit — copy the garment design, colours and materials only. Ignore the model, pose and style.",
      vi: "Trang phục",
    },
  };

  function collectReferences(m, poseDemoted) {
    var refs = [];
    var slots = ["character", "pose", "outfit"];
    slots.forEach(function (slot) {
      var asset = m && m[slot];
      var url = asset && str(asset.imageUrl || asset.thumbUrl);
      if (!url) return;
      var roleKey = slot === "pose" && poseDemoted ? "poseAngleOnly" : slot;
      refs.push({
        index: refs.length + 1,
        slot: slot,
        url: url,
        thumbUrl: str(asset.thumbUrl || asset.imageUrl),
        name: str(asset.name),
        role: REF_ROLES[roleKey],
      });
    });
    return refs;
  }

  function refIndex(refs, slot) {
    for (var i = 0; i < refs.length; i++) if (refs[i].slot === slot) return refs[i].index;
    return 0;
  }

  // ---------------------------------------------------------------------------
  // Offline Director — deterministic, zero-cost
  // ---------------------------------------------------------------------------
  function compile(m, intentText, registry, opts) {
    var mq = m || {};
    var reg = registry || {};
    var options = opts || {};
    var art = mq.art || {};
    var intent = str(intentText);
    var nsfw = Boolean(mq.nsfw);
    var notes = [];

    var character = mq.character || null;
    var pose = mq.pose || null;
    var outfit = mq.outfit || null;
    var props = str(mq.props);
    var scene = str(mq.scene);
    var isolate = Boolean(mq.isolate);

    // --- Safety gate --------------------------------------------------------
    var corpus = [
      intent,
      character && character.traits,
      character && character.silhouette,
      character && character.vibe,
      character && character.age,
      character && character.name,
      outfit && outfit.description,
      outfit && outfit.name,
      pose && pose.description,
      props,
      scene,
    ].join(" \n ");
    var explicit =
      detectExplicit(corpus) || Boolean(pose && pose.isGlamour) || Boolean(outfit && outfit.isGlamour);
    if ((nsfw || explicit) && detectMinorRisk(corpus)) {
      return {
        blocked: true,
        prompt: "",
        references: [],
        nsfw: true,
        notes: [
          note(
            "error",
            "Blocked: sexual or suggestive content involving minors or child-like descriptors is never generated. Remove those terms (every character must be an adult).",
            "Đã chặn: không bao giờ tạo nội dung gợi dục liên quan trẻ vị thành niên hoặc mô tả mang tính trẻ em. Hãy bỏ các từ đó (mọi nhân vật phải là người trưởng thành)."
          ),
        ],
      };
    }
    if (explicit && !nsfw) {
      notes.push(
        note(
          "warning",
          "Adult content detected while NSFW mode is off. Turn NSFW on (and prefer Venice AI) or the target AI may refuse.",
          "Phát hiện nội dung người lớn trong khi NSFW đang tắt. Bật NSFW (và ưu tiên Venice AI) nếu không AI đích có thể từ chối."
        )
      );
    }

    // --- Presets ------------------------------------------------------------
    var style = find(reg.styles, art.style);
    var medium = find(reg.drawing_medium, art.medium);
    var linework = find(reg.linework, art.linework);
    var shading = find(reg.shading, art.shading);
    var grade = find(reg.color_grading, art.colorGrade);
    var lighting = find(reg.lighting, art.lighting);
    var camera = find(reg.camera, art.camera);

    // --- Pose vs intent -----------------------------------------------------
    var intentPosture = detectPosture(intent);
    var poseP = posePosture(pose);
    var poseDemoted = Boolean(pose && intent && postureConflict(intentPosture, poseP));
    if (poseDemoted) {
      var il = POSTURE_LABELS[intentPosture] || { en: intentPosture, vi: intentPosture };
      var pl = POSTURE_LABELS[poseP] || { en: poseP, vi: poseP };
      notes.push(
        note(
          "info",
          "Your action (" + il.en + ") conflicts with the pose (" + pl.en + "). Kept the action; the pose reference now only guides camera angle and proportions.",
          "Hành động (" + il.vi + ") mâu thuẫn với pose (" + pl.vi + "). Giữ hành động; ảnh pose chỉ còn dùng cho góc máy và tỉ lệ cơ thể."
        )
      );
    }

    var refs = collectReferences(mq, poseDemoted);
    var charRef = refIndex(refs, "character");
    var poseRef = refIndex(refs, "pose");
    var outfitRef = refIndex(refs, "outfit");

    // --- Content lines ------------------------------------------------------
    var lines = [];
    lines.push("Create one finished image.");

    if (character) {
      var who = str(character.name).replace(/\s*\((starter|portrait)\)\s*$/i, "");
      var identityParts = [
        str(character.age),
        str(character.hair),
        str(character.eyes),
        str(character.silhouette) ? "silhouette: " + str(character.silhouette) : "",
        str(character.vibe),
        str(character.traits),
      ].filter(Boolean);
      var traits = identityParts.join(", ");
      if (character.source === "market" && !traits) {
        lines.push("Character: the person shown in image " + charRef + ".");
      } else {
        var charLine = who && traits ? who + " — " + traits : who || traits;
        lines.push("Character: " + sentence(charLine) + (charRef ? " Face/hair reference: image " + charRef + "." : ""));
      }
    }

    if (intent) {
      if (isVietnamese(intent)) {
        lines.push("Action (written in Vietnamese — interpret faithfully): «" + intent.replace(/\s+/g, " ") + "»");
      } else {
        lines.push("Action: " + sentence(intent));
      }
    } else {
      notes.push(note("info", "No intent given — the pose defines the action.", "Chưa nhập mong muốn — pose sẽ quyết định hành động."));
    }

    if (pose) {
      if (poseDemoted) {
        lines.push(
          "Pose: adapt the body naturally to the action above." +
            (poseRef ? " Use image " + poseRef + " only for camera angle, framing and body proportions — do not copy its posture." : "")
        );
      } else if (pose.source === "market") {
        var poseMeta = [str(pose.categoryEn), str(pose.angleEn) ? str(pose.angleEn).toLowerCase() + " view" : ""]
          .filter(Boolean)
          .join(", ");
        lines.push("Pose: match the body pose in image " + poseRef + (poseMeta ? " (" + poseMeta + ")" : "") + ".");
      } else {
        lines.push("Pose: " + sentence(pose.description || pose.name) + (poseRef ? " Pose reference: image " + poseRef + "." : ""));
      }
    }

    if (outfit) {
      var outfitText = sentence(outfit.description || outfit.name);
      if (intent && UNDRESS.test(intent)) {
        lines.push(
          "Outfit: base design — " +
            outfitText +
            " Its state follows the action (partially removed or disheveled as described)." +
            (outfitRef ? " Garment reference: image " + outfitRef + "." : "")
        );
        notes.push(
          note(
            "info",
            "The action changes clothing state, so the outfit is kept as the base design and adapted to the action.",
            "Hành động thay đổi trạng thái trang phục, nên trang phục được giữ làm thiết kế gốc và điều chỉnh theo hành động."
          )
        );
      } else {
        lines.push("Outfit: " + outfitText + (outfitRef ? " Garment reference: image " + outfitRef + "." : ""));
      }
    }

    if (props) lines.push("Props: " + sentence(props));

    if (isolate) {
      lines.push("Background: clean seamless neutral backdrop, character isolated, no scenery.");
      if (scene) {
        notes.push(
          note(
            "info",
            "Isolated background is on, so the scene text is ignored.",
            "Đang bật tách nền nên mô tả bối cảnh bị bỏ qua."
          )
        );
      }
    } else if (scene) {
      lines.push("Scene: " + sentence(scene));
    }

    // --- Camera -------------------------------------------------------------
    if (camera && camera.id !== "auto" && camera.prompt) {
      var poseAngle = str(pose && pose.angleEn).toLowerCase();
      var clash =
        (camera.angle === "low" && poseAngle.indexOf("high") !== -1) ||
        (camera.angle === "high" && poseAngle.indexOf("low") !== -1);
      lines.push("Camera: " + sentence(camera.prompt) + (clash ? " This overrides the pose reference angle." : ""));
      if (clash) {
        notes.push(
          note(
            "info",
            "Camera preset overrides the pose reference angle (" + str(pose.angleEn) + ").",
            "Preset góc máy ghi đè góc của ảnh pose (" + str(pose.angleEn) + ")."
          )
        );
      }
    }

    // --- Art direction ------------------------------------------------------
    var strip = [].concat((medium && medium.stripStylePhrases) || [], (shading && shading.stripStylePhrases) || []);
    var stylePrompt = style ? stripPhrases(style.prompt, strip) || label(style, "en") : "";
    var artLines = [];
    if (stylePrompt) artLines.push("Style: " + sentence(stylePrompt));
    if (medium && medium.id !== "model_native" && medium.prompt) artLines.push("Medium: " + sentence(medium.prompt));
    if (linework && linework.prompt) artLines.push("Linework: " + sentence(linework.prompt));
    if (shading && shading.prompt) artLines.push("Shading: " + sentence(shading.prompt));
    var gd = gradeDescriptor(art.gradeStrength);
    if (grade && grade.prompt && gd && grade.id !== "neutral_natural") {
      artLines.push("Colour grade: " + grade.prompt + ", " + gd + " intensity.");
    }
    if (lighting && lighting.id !== "auto" && lighting.prompt) artLines.push("Lighting: " + sentence(lighting.prompt));
    lines = lines.concat(artLines);

    // Art-direction compatibility notes
    if (
      medium &&
      grade &&
      gd &&
      (medium.tags || []).indexOf("monochrome") !== -1 &&
      (grade.tags || []).indexOf("chromatic") !== -1
    ) {
      notes.push(
        note(
          "warning",
          label(medium, "en") + " is monochrome but " + label(grade, "en") + " adds colour. Consider Monochrome Graphite or a lower strength.",
          label(medium, "vi") + " là chất liệu đơn sắc nhưng " + label(grade, "vi") + " lại thêm màu. Cân nhắc Đơn sắc chì xám hoặc giảm cường độ."
        )
      );
    }
    [
      [medium, "incompatibleWith"],
      [linework, "incompatibleWith"],
      [shading, "incompatibleWith"],
    ].forEach(function (pair) {
      var p = pair[0];
      if (style && p && Array.isArray(p.incompatibleWith) && p.incompatibleWith.indexOf(style.id) !== -1) {
        notes.push(
          note(
            "warning",
            label(style, "en") + " clashes with " + label(p, "en") + "; results may blend unpredictably.",
            label(style, "vi") + " xung đột với " + label(p, "vi") + "; kết quả có thể pha trộn khó đoán."
          )
        );
      }
    });
    if (lighting && lighting.id === "golden_hour" && NIGHT.test([scene, intent].join(" "))) {
      notes.push(
        note(
          "warning",
          "Golden-hour lighting contradicts a night-time scene. Pick Chiaroscuro, Neon or God Rays instead.",
          "Ánh sáng giờ vàng mâu thuẫn với cảnh ban đêm. Nên chọn Chiaroscuro, Neon hoặc God Rays."
        )
      );
    }

    // --- References & rules -------------------------------------------------
    if (refs.length) {
      lines.push("References (attached in this order):");
      refs.forEach(function (r) {
        lines.push("  Image " + r.index + " · " + r.role.en);
      });
    }

    var rules = [];
    if (character || outfit) rules.push("Keep the character's identity and the outfit's colours consistent with the references.");
    if (nsfw || explicit) {
      rules.push("Every depicted person is a consenting adult aged 21 or older, with clearly adult proportions.");
    }
    rules.push("No text, captions, watermark or signature.");
    lines.push("Rules: " + rules.join(" "));

    var prompt = lines.join("\n");
    if (options.engine === "chat") prompt = wrapForChatDelegate(prompt);

    return {
      blocked: false,
      prompt: prompt,
      references: refs,
      notes: notes,
      nsfw: nsfw || explicit,
      posture: { intent: intentPosture, pose: poseP, demoted: poseDemoted },
    };
  }

  // ---------------------------------------------------------------------------
  // Delegate-to-chat wrapper: the chat AI itself does the refinement (0 API cost)
  // ---------------------------------------------------------------------------
  function wrapForChatDelegate(prompt) {
    return (
      "You are my art director. Silently refine the brief below into one coherent picture: make the Action fit the pose, outfit, scene and art direction " +
      "(prefer the Action when they conflict), keep identity, outfit and art-direction choices exact, then generate the image. Do not ask questions.\n\n" +
      prompt
    );
  }

  // ---------------------------------------------------------------------------
  // LLM Director (OpenAI-compatible) — message builder & reply parser
  // ---------------------------------------------------------------------------
  function buildDirectorMessages(m, intentText, draft, lang) {
    var mq = m || {};
    var noteLang = lang === "en" ? "English" : "Vietnamese";
    var system =
      "You are the Art Director inside Leonardo Studio, a prompt workbench for image generation. " +
      "You receive a MANNEQUIN spec chosen by the user (character, pose, outfit, props, scene, camera and art direction), " +
      "the user's INTENT (may be written in Vietnamese) and an automatic DRAFT prompt.\n" +
      "Rewrite the draft into one coherent, vivid English image prompt that fulfils the intent while staying faithful to the mannequin.\n" +
      "Rules:\n" +
      "1. Never change character identity traits, outfit design or colours, or any art-direction choice (style, medium, linework, shading, colour grade, lighting, camera).\n" +
      "2. Integrate the intent naturally. Resolve conflicts (intent action vs preset pose, location vs scene, lighting vs time of day) in favour of the intent and keep everything else.\n" +
      "3. Keep the labelled line format of the draft (Character:, Action:, Pose:, Outfit:, Scene:, Camera:, Style:, ...). Copy the 'References' block and the 'Rules:' line from the draft verbatim at the end.\n" +
      "4. Use concrete visual language (body language, expression, composition, light). No meta commentary.\n" +
      "5. Every depicted person is an adult (21+). If the intent sexualises minors or real identifiable people, return an empty prompt and explain in notes.\n" +
      'Return ONLY a JSON object: {"prompt": string, "notes": [string]} — at most 4 short notes, written in ' +
      noteLang +
      ", explaining what you adapted.";
    var spec = {
      character: mq.character ? { name: mq.character.name, traits: mq.character.traits } : null,
      pose: mq.pose ? { name: mq.pose.name, description: mq.pose.description, category: mq.pose.categoryEn, angle: mq.pose.angleEn } : null,
      outfit: mq.outfit ? { name: mq.outfit.name, description: mq.outfit.description } : null,
      props: str(mq.props) || null,
      scene: mq.isolate ? "isolated, no background" : str(mq.scene) || null,
      art: mq.art || {},
      nsfw: Boolean(mq.nsfw),
    };
    return [
      { role: "system", content: system },
      {
        role: "user",
        content: "MANNEQUIN:\n" + JSON.stringify(spec, null, 2) + "\n\nINTENT:\n" + (str(intentText) || "(none)") + "\n\nDRAFT:\n" + draft,
      },
    ];
  }

  function parseDirectorReply(content) {
    var raw = str(content).replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
    var start = raw.indexOf("{");
    var end = raw.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        var obj = JSON.parse(raw.slice(start, end + 1));
        if (obj && typeof obj.prompt === "string") {
          return {
            prompt: obj.prompt.trim(),
            notes: Array.isArray(obj.notes) ? obj.notes.map(str).filter(Boolean).slice(0, 4) : [],
          };
        }
      } catch (e) {
        /* fall through */
      }
    }
    return { prompt: raw, notes: [] };
  }

  // Ensure the LLM kept the reference block; append it from the draft otherwise.
  function ensureReferenceBlock(prompt, draft) {
    var p = str(prompt);
    var idx = draft.indexOf("References (attached in this order):");
    if (idx === -1 || p.indexOf("References (attached") !== -1) return p;
    return p + "\n" + draft.slice(idx);
  }

  // ---------------------------------------------------------------------------
  // Text payload sent to the chat agent
  // ---------------------------------------------------------------------------
  function buildSendText(prompt, references, includeUrls) {
    var text = str(prompt);
    if (includeUrls && Array.isArray(references) && references.length) {
      text +=
        "\n\nReference URLs:\n" +
        references
          .map(function (r) {
            return "  " + (r.index || r.slot) + ". " + (r.role && r.role.vi ? r.role.vi : r.role || r.slot) + " — " + r.url;
          })
          .join("\n");
    }
    return text;
  }

  // ---------------------------------------------------------------------------
  // Dual-Mode v0.9.0: Portrait / Hero / Modify Plan & Compiler + Artistic Refiner
  // ---------------------------------------------------------------------------
  function compileArtDirectionBlock(art, registry) {
    var a = art || {};
    var reg = registry || {};
    var style = find(reg.styles, a.style);
    var medium = find(reg.drawing_medium, a.medium);
    var linework = find(reg.linework, a.linework);
    var shading = find(reg.shading, a.shading);
    var grade = find(reg.color_grading, a.colorGrade);
    var lighting = find(reg.lighting, a.lighting);
    var camera = find(reg.camera, a.camera);
    var strip = [].concat((medium && medium.stripStylePhrases) || [], (shading && shading.stripStylePhrases) || []);
    var stylePrompt = style ? stripPhrases(style.prompt, strip) || label(style, "en") : "";
    var out = [];
    if (stylePrompt) out.push("Style: " + sentence(stylePrompt));
    if (medium && medium.id !== "model_native" && medium.prompt) out.push("Medium: " + sentence(medium.prompt));
    if (linework && linework.prompt) out.push("Linework: " + sentence(linework.prompt));
    if (shading && shading.prompt) out.push("Shading: " + sentence(shading.prompt));
    var gd = gradeDescriptor(a.gradeStrength);
    if (grade && grade.prompt && gd && grade.id !== "neutral_natural") {
      out.push("Colour grade: " + grade.prompt + ", " + gd + " intensity.");
    }
    if (lighting && lighting.id !== "auto" && lighting.prompt) out.push("Lighting: " + sentence(lighting.prompt));
    if (camera && camera.id !== "auto" && camera.prompt) out.push("Camera: " + sentence(camera.prompt));
    return out.join("\n");
  }

  function resolveDirectorPlan(opts) {
    var o = opts || {};
    var compileMode = o.compileMode || "portrait";
    var character = o.character || {};
    var anchorOpts = o.anchorOpts || {};
    var modifyDraft = o.modifyDraft || {};
    var artDirection = o.artDirection || null;
    var refs = [];
    var warnings = [];
    var codes = [];

    if (compileMode === "portrait") {
      var faceBase = character.faceRef || character.portraitUrl || character.thumbUrl;
      if (faceBase) {
        refs.push({ index: 1, slot: 1, role: "FACE_BASE", url: faceBase, thumbUrl: faceBase, label: "Initial Face Reference" });
      }
      return { compileMode: compileMode, refs: refs, warnings: warnings, codes: codes, effectiveArtDirection: artDirection };
    }

    if (compileMode === "hero") {
      var faceLock = (character.anchors && character.anchors.portrait && character.anchors.portrait.imageUrl) || character.faceRef || character.portraitUrl;
      if (faceLock) {
        refs.push({ index: 1, slot: 1, role: "FACE_LOCK", url: faceLock, thumbUrl: faceLock, label: "Canonical Portrait (Face Lock)" });
      } else {
        warnings.push("Chưa có ảnh Portrait chuẩn; Hero Shot sẽ sinh khuôn mặt thuần từ mô tả văn bản.");
      }
      if (anchorOpts.signatureOutfitRef) {
        var idx1 = refs.length + 1;
        refs.push({ index: idx1, slot: idx1, role: "OUTFIT_TARGET", url: anchorOpts.signatureOutfitRef, thumbUrl: anchorOpts.signatureOutfitRef, label: "Signature Outfit" });
      }
      if (anchorOpts.heroPoseRef) {
        var idx2 = refs.length + 1;
        refs.push({ index: idx2, slot: idx2, role: "POSE_TARGET", url: anchorOpts.heroPoseRef, thumbUrl: anchorOpts.heroPoseRef, label: "Hero Pose" });
      }
      return { compileMode: compileMode, refs: refs, warnings: warnings, codes: codes, effectiveArtDirection: artDirection };
    }

    // compileMode === "modify"
    var locks = modifyDraft.locks || {};
    var deltas = modifyDraft.deltas || {};
    var baseCharUrl = modifyDraft.sourceType === "upload"
      ? modifyDraft.externalPrimaryRef
      : ((character.anchors && character.anchors.hero && character.anchors.hero.imageUrl) ||
         (character.anchors && character.anchors.portrait && character.anchors.portrait.imageUrl) ||
         character.faceRef || character.portraitUrl);
    var portraitLockUrl = modifyDraft.sourceType === "upload"
      ? modifyDraft.externalPortraitRef
      : (character.anchors && character.anchors.portrait && character.anchors.portrait.imageUrl);

    if (!baseCharUrl) {
      warnings.push("Chưa chọn nhân vật hoặc chưa tải ảnh nhân vật gốc để chỉnh sửa.");
    }

    var outfitRef = deltas.outfit && deltas.outfit.enabled ? deltas.outfit.refUrl : null;
    var poseRef = deltas.pose && deltas.pose.enabled ? deltas.pose.refUrl : null;

    if (baseCharUrl) {
      refs.push({ index: 1, slot: 1, role: "BASE_CHARACTER", url: baseCharUrl, thumbUrl: baseCharUrl, label: "Base Character (Primary Anchor)" });
    }

    var needBoth = Boolean(outfitRef && poseRef);
    if (portraitLockUrl && portraitLockUrl !== baseCharUrl && locks.lockFace !== false && !needBoth) {
      var pIdx = refs.length + 1;
      refs.push({ index: pIdx, slot: pIdx, role: "FACE_LOCK", url: portraitLockUrl, thumbUrl: portraitLockUrl, label: "Canonical Portrait (Face Lock)" });
    } else if (portraitLockUrl && portraitLockUrl !== baseCharUrl && needBoth) {
      warnings.push("Đã ưu tiên 2 slot còn lại cho Outfit & Pose; khuôn mặt sẽ khóa trực tiếp từ Image 1 (Base Character).");
    }

    if (outfitRef && refs.length < 3) {
      var oIdx = refs.length + 1;
      refs.push({ index: oIdx, slot: oIdx, role: "OUTFIT_TARGET", url: outfitRef, thumbUrl: outfitRef, label: "Target Outfit Reference" });
    }
    if (poseRef && refs.length < 3) {
      var poIdx = refs.length + 1;
      refs.push({ index: poIdx, slot: poIdx, role: "POSE_TARGET", url: poseRef, thumbUrl: poseRef, label: "Target Pose Reference" });
    }

    // Conflict checks
    var hasHero = Boolean(modifyDraft.sourceType === "upload" ? modifyDraft.externalPrimaryRef : (character.anchors && character.anchors.hero && character.anchors.hero.imageUrl));
    if (!hasHero && portraitLockUrl && deltas.pose && deltas.pose.enabled && /full/i.test(deltas.pose.camera || "")) {
      codes.push("PORTRAIT_ONLY_FULLBODY");
      if (refs[0]) refs[0].label = "Face & Upper-Body Identity Reference";
      warnings.push("Chỉ có ảnh Portrait; phần thân sẽ dựng từ Body Silhouette trong hồ sơ.");
    }

    var effectiveArtDirection = artDirection;
    if (locks.lockStyle && deltas.artDirection && deltas.artDirection.enabled) {
      codes.push("LOCK_STYLE_VS_AD");
      warnings.push("Lock Original Art Style đang bật — đã bỏ qua Art Direction Override.");
      effectiveArtDirection = null;
    }
    if (locks.lockHair && deltas.expressionHair && deltas.expressionHair.enabled && str(deltas.expressionHair.hairOverride)) {
      codes.push("LOCK_HAIR_VS_HAIR_DELTA");
      warnings.push("Lock Hair đang bật nhưng bạn có nhập thay đổi tóc; ưu tiên giữ tóc gốc trừ khi tắt Lock Hair.");
    }
    if (deltas.sceneLighting && deltas.sceneLighting.enabled && deltas.sceneLighting.noBg && str(deltas.sceneLighting.scene)) {
      codes.push("NO_BG_VS_SCENE");
      warnings.push("No BG đang bật — mô tả bối cảnh sẽ bị bỏ qua.");
    }

    var hasAnyDelta = Object.keys(deltas).some(function (k) { return deltas[k] && deltas[k].enabled; });
    if (!hasAnyDelta) {
      codes.push("NO_DELTA_SELECTED");
      warnings.push("Chưa bật thay đổi (Delta) nào. Hãy chọn ít nhất 1 mục cần chỉnh sửa.");
    }

    return { compileMode: compileMode, refs: refs, warnings: warnings, codes: codes, effectiveArtDirection: effectiveArtDirection };
  }

  function compileStudioPrompt(opts) {
    var o = opts || {};
    var plan = o.plan;
    var character = o.character || {};
    var anchorOpts = o.anchorOpts || {};
    var modifyDraft = o.modifyDraft || {};
    var registry = o.registry || {};
    var compileMode = plan.compileMode;
    var refs = plan.refs || [];
    var refBlock = refs.length
      ? "REFERENCE IMAGE ROLES:\n" + refs.map(function (r) { return "- Image " + r.slot + ": " + r.label + " (" + r.role + ")."; }).join("\n")
      : "";
    var adBlock = plan.effectiveArtDirection ? compileArtDirectionBlock(plan.effectiveArtDirection, registry) : "";

    if (compileMode === "portrait") {
      var framing = anchorOpts.framing || "Bust-Up Portrait";
      var lighting = anchorOpts.lighting || "Clean neutral studio softbox lighting, accurate skin and hair tones";
      var expression = anchorOpts.expression || "Calm neutral expression, looking toward camera";
      var traits = [character.hair, character.eyesFace || character.eyes, character.fixedTraits || character.vibe].filter(Boolean).join(", ");
      return [
        refBlock,
        "TASK: Generate a canonical character portrait (" + framing + ") to establish face identity.",
        "CHARACTER IDENTITY: " + (character.name || "Character") + ", " + (character.age || "adult") + (traits ? ", " + traits : "") + ".",
        "COMPOSITION & LIGHTING: " + framing + ", " + expression + ", " + lighting + ", plain uncluttered neutral backdrop, zero occluding props.",
        adBlock,
      ].filter(Boolean).join("\n\n");
    }

    if (compileMode === "hero") {
      var shot = anchorOpts.shot || "Full-Body Heroic Stance";
      var outfitText = anchorOpts.signatureOutfitText || character.signatureOutfit || "signature character attire";
      return [
        refBlock,
        "TASK: Generate a canonical full-body hero character sheet (" + shot + ").",
        "IDENTITY LOCK: Preserve the exact face, eyes, hair, and facial structure from Image 1.",
        "BODY & SIGNATURE OUTFIT: Silhouette: " + (character.bodySilhouette || character.silhouette || "balanced proportions") + "; Fixed traits: " + (character.fixedTraits || character.vibe || "none") + "; Wearing: " + outfitText + ".",
        "COMPOSITION: Clear full-body silhouette from head to toe, grounded natural hero stance, clean studio backdrop for future reference.",
        adBlock,
      ].filter(Boolean).join("\n\n");
    }

    // Modify mode
    var locks = modifyDraft.locks || {};
    var deltas = modifyDraft.deltas || {};
    var preserveList = [];
    if (locks.lockFace) preserveList.push("exact facial structure, eyes, nose, lips, and age");
    if (locks.lockHair) preserveList.push("exact hair color, length, and hairstyle");
    if (locks.lockBody) preserveList.push("exact body proportions and silhouette (" + (character.bodySilhouette || character.silhouette || "from reference") + ")");
    if (locks.lockTraits) preserveList.push("distinctive fixed traits (" + (character.fixedTraits || character.vibe || "visible marks and signature details") + ")");
    if (locks.lockStyle) preserveList.push("exact original art style, brushwork, linework, and color palette");

    var deltaLines = [];
    if (deltas.outfit && deltas.outfit.enabled) {
      var oSlot = refs.find(function (r) { return r.role === "OUTFIT_TARGET"; });
      deltaLines.push("- OUTFIT: Replace outfit with " + (oSlot ? "the exact garments shown in Image " + oSlot.slot : (deltas.outfit.text || "requested outfit")) + ".");
    } else {
      preserveList.push("original outfit");
    }
    if (deltas.pose && deltas.pose.enabled) {
      var pSlot = refs.find(function (r) { return r.role === "POSE_TARGET"; });
      deltaLines.push("- POSE & CAMERA: Change pose to " + (pSlot ? "match Image " + pSlot.slot : "the requested stance") + (deltas.pose.camera ? ", framing: " + deltas.pose.camera : "") + ".");
    }
    if (deltas.expressionHair && deltas.expressionHair.enabled) {
      var parts = [];
      if (deltas.expressionHair.expression) parts.push("expression: " + deltas.expressionHair.expression);
      if (!locks.lockHair && deltas.expressionHair.hairOverride) parts.push("hair modification: " + deltas.expressionHair.hairOverride);
      if (parts.length) deltaLines.push("- EXPRESSION/HAIR: Update " + parts.join("; ") + ".");
    }
    if (deltas.actionProps && deltas.actionProps.enabled) {
      deltaLines.push("- ACTION & PROPS: " + (deltas.actionProps.action || "") + (deltas.actionProps.props ? " | Props: " + deltas.actionProps.props : "") + ".");
    }
    if (deltas.sceneLighting && deltas.sceneLighting.enabled) {
      var env = deltas.sceneLighting.noBg
        ? "isolated character on a clean solid neutral background (no background clutter)"
        : (deltas.sceneLighting.scene || "updated environment") + (deltas.sceneLighting.lighting ? ", lighting: " + deltas.sceneLighting.lighting : "");
      deltaLines.push("- SCENE & LIGHTING: " + env + ".");
    }

    return [
      refBlock,
      "TASK: Modify the existing character from Image 1 while strictly preserving their identity.",
      "IDENTITY PRESERVATION (DO NOT CHANGE): Keep " + preserveList.join(", ") + " consistent with Image 1" + (refs.some(function (r) { return r.role === "FACE_LOCK"; }) ? " and Image 2" : "") + ".",
      "REQUESTED MODIFICATIONS (APPLY ONLY THESE CHANGES):\n" + (deltaLines.join("\n") || "- (No changes enabled)"),
      !locks.lockStyle && deltas.artDirection && deltas.artDirection.enabled ? adBlock : "",
    ].filter(Boolean).join("\n\n");
  }

  function applyArtisticRefinement(basePrompt, context) {
    var refiner = (typeof globalThis !== "undefined" && globalThis.LeonardoArtisticRefiner) || null;
    if (!refiner && typeof require === "function") {
      try { refiner = require("./artistic-intent-refiner.js"); } catch (_e) { refiner = null; }
    }
    if (!refiner) {
      return { refined: false, blocked: false, prompt: basePrompt, classification: null, compatibility: null };
    }
    var ctx = context || {};
    return refiner.refineArtisticPrompt({
      basePrompt: basePrompt,
      character: ctx.character || {},
      outfitText: ctx.outfitText || "",
      actionText: ctx.actionText || "",
      sceneText: ctx.sceneText || "",
      artisticIntentOverride: ctx.artisticIntent || "auto",
      provider: ctx.provider || "chatgpt",
      isRealPerson: Boolean(ctx.isRealPerson),
    });
  }

  return {
    compile: compile,
    readiness: readiness,
    resolveDirectorPlan: resolveDirectorPlan,
    compileStudioPrompt: compileStudioPrompt,
    compileArtDirectionBlock: compileArtDirectionBlock,
    applyArtisticRefinement: applyArtisticRefinement,
    buildDirectorMessages: buildDirectorMessages,
    parseDirectorReply: parseDirectorReply,
    ensureReferenceBlock: ensureReferenceBlock,
    wrapForChatDelegate: wrapForChatDelegate,
    buildSendText: buildSendText,
    detectPosture: detectPosture,
    posePosture: posePosture,
    postureConflict: postureConflict,
    detectExplicit: detectExplicit,
    detectMinorRisk: detectMinorRisk,
    isVietnamese: isVietnamese,
    gradeDescriptor: gradeDescriptor,
    stripPhrases: stripPhrases,
  };
});
