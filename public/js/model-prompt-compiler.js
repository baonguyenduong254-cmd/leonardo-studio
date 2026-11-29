/*
 * Leonardo Studio v1.0 — Model-Aware Prompt Compiler & Quality Profiles
 * Dedicated compilers and validated ComfyUI profiles for:
 *   1. sdxl_photoreal    (Juggernaut XL v9)
 *   2. illustrious_anime (Illustrious XL v0.1)
 *   3. pony_v6           (Pony Diffusion V6 XL)
 *   4. flux_schnell      (FLUX.1-schnell)
 *   5. commercial_nl     (ChatGPT / Gemini / Venice / Commercial Natural Language)
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.LeonardoModelCompiler = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var MODEL_PROFILES = {
    commercial_nl: {
      id: "commercial_nl",
      label: { en: "Commercial Natural Language (Chat / GPT / Gemini / Venice)", vi: "Ngôn ngữ tự nhiên (ChatGPT / Gemini / Venice)" },
      supportsNegative: false,
      tiers: {
        basic: { width: 832, height: 1216, steps: 4, cfg: 1.0, sampler: "euler", scheduler: "simple", clipSkip: 1, upscale: false },
        balanced: { width: 1024, height: 1024, steps: 4, cfg: 1.0, sampler: "euler", scheduler: "simple", clipSkip: 1, upscale: false },
        high: { width: 1024, height: 1024, steps: 6, cfg: 1.0, sampler: "euler", scheduler: "simple", clipSkip: 1, upscale: false },
      },
    },
    sdxl_photoreal: {
      id: "sdxl_photoreal",
      label: { en: "SDXL Photorealistic (Juggernaut XL v9)", vi: "SDXL Tả thực (Juggernaut XL v9)" },
      supportsNegative: true,
      tiers: {
        basic: { width: 832, height: 1216, steps: 25, cfg: 5.0, sampler: "dpmpp_2m", scheduler: "karras", clipSkip: 1, upscale: false },
        balanced: { width: 832, height: 1216, steps: 35, cfg: 5.0, sampler: "dpmpp_2m", scheduler: "karras", clipSkip: 1, upscale: false },
        high: { width: 832, height: 1216, steps: 40, cfg: 4.5, sampler: "dpmpp_2m", scheduler: "karras", clipSkip: 1, upscale: true },
      },
    },
    illustrious_anime: {
      id: "illustrious_anime",
      label: { en: "Illustrious XL v0.1 (Anime)", vi: "Illustrious XL v0.1 (Anime)" },
      supportsNegative: true,
      tiers: {
        basic: { width: 832, height: 1216, steps: 20, cfg: 6.0, sampler: "euler_ancestral", scheduler: "normal", clipSkip: 2, upscale: false },
        balanced: { width: 832, height: 1216, steps: 28, cfg: 6.0, sampler: "euler_ancestral", scheduler: "normal", clipSkip: 2, upscale: false },
        high: { width: 1024, height: 1024, steps: 34, cfg: 5.5, sampler: "euler_ancestral", scheduler: "normal", clipSkip: 2, upscale: true },
      },
    },
    pony_v6: {
      id: "pony_v6",
      label: { en: "Pony Diffusion V6 XL", vi: "Pony Diffusion V6 XL" },
      supportsNegative: true,
      tiers: {
        basic: { width: 832, height: 1216, steps: 22, cfg: 7.0, sampler: "euler_ancestral", scheduler: "normal", clipSkip: 2, upscale: false },
        balanced: { width: 832, height: 1216, steps: 30, cfg: 7.0, sampler: "euler_ancestral", scheduler: "normal", clipSkip: 2, upscale: false },
        high: { width: 832, height: 1216, steps: 36, cfg: 6.5, sampler: "euler_ancestral", scheduler: "normal", clipSkip: 2, upscale: true },
      },
    },
    flux_schnell: {
      id: "flux_schnell",
      label: { en: "FLUX.1-schnell (FP8 / ZeroGPU)", vi: "FLUX.1-schnell (FP8 / ZeroGPU)" },
      supportsNegative: false,
      tiers: {
        basic: { width: 768, height: 1024, steps: 4, cfg: 1.0, sampler: "euler", scheduler: "simple", clipSkip: 1, upscale: false },
        balanced: { width: 1024, height: 1024, steps: 4, cfg: 1.0, sampler: "euler", scheduler: "simple", clipSkip: 1, upscale: false },
        high: { width: 1024, height: 1024, steps: 6, cfg: 1.0, sampler: "euler", scheduler: "simple", clipSkip: 1, upscale: false },
      },
    },
  };

  var DEFAULT_NEGATIVES = {
    sdxl_photoreal: "cgi, 3d render, anime, cartoon, plastic skin, airbrushed, oversaturated, deformed hands, extra fingers, bad anatomy, watermark, text, signature",
    illustrious_anime: "lowres, worst quality, low quality, bad anatomy, bad hands, extra digits, fewer digits, blurry, jpeg artifacts, watermark, signature, text",
    pony_v6: "score_6, score_5, score_4, lowres, bad anatomy, bad hands, missing fingers, extra digit, fewer digits, worst quality, low quality, watermark, text",
    flux_schnell: "",
    commercial_nl: "",
  };

  function cleanStr(v) {
    return v === undefined || v === null ? "" : String(v).trim();
  }

  function findPreset(list, id) {
    if (!Array.isArray(list)) return null;
    return list.find(function (x) { return x && x.id === id; }) || null;
  }

  function detectModelFamily(checkpointName) {
    var s = cleanStr(checkpointName).toLowerCase();
    if (!s) return "sdxl_photoreal";
    if (s.indexOf("pony") !== -1) return "pony_v6";
    if (s.indexOf("illustrious") !== -1 || s.indexOf("noob") !== -1) return "illustrious_anime";
    if (s.indexOf("flux") !== -1) return "flux_schnell";
    return "sdxl_photoreal";
  }

  function getQualityProfile(family, tier) {
    var fam = MODEL_PROFILES[family] || MODEL_PROFILES.sdxl_photoreal;
    var t = fam.tiers[tier] || fam.tiers.balanced;
    return Object.assign({ family: fam.id, tier: tier || "balanced", supportsNegative: fam.supportsNegative }, t);
  }

  function collectArtFragments(art, registry) {
    var a = art || {};
    var reg = registry || {};
    var style = findPreset(reg.styles, a.style);
    var medium = findPreset(reg.drawing_medium, a.medium);
    var linework = findPreset(reg.linework, a.linework);
    var shading = findPreset(reg.shading, a.shading);
    var grade = findPreset(reg.color_grading, a.colorGrade);
    var lighting = findPreset(reg.lighting, a.lighting);
    var camera = findPreset(reg.camera, a.camera);
    return {
      style: style ? style.prompt : "",
      medium: medium && medium.id !== "model_native" ? medium.prompt : "",
      linework: linework ? linework.prompt : "",
      shading: shading ? shading.prompt : "",
      grade: grade && grade.id !== "neutral_natural" ? grade.prompt : "",
      lighting: lighting && lighting.id !== "auto" ? lighting.prompt : "",
      camera: camera && camera.id !== "auto" ? camera.prompt : "",
    };
  }

  function extractSubjectTags(mq, intent) {
    var ch = (mq && mq.character) || {};
    var pose = (mq && mq.pose) || null;
    var outfit = (mq && mq.outfit) || null;
    var parts = [];

    var ageText = cleanStr(ch.age);
    if (ageText) parts.push(ageText);
    else parts.push("adult");

    if (cleanStr(ch.hair)) parts.push(cleanStr(ch.hair));
    if (cleanStr(ch.eyesFace || ch.eyes)) parts.push(cleanStr(ch.eyesFace || ch.eyes));
    if (cleanStr(ch.bodySilhouette || ch.silhouette)) parts.push(cleanStr(ch.bodySilhouette || ch.silhouette));
    if (cleanStr(ch.fixedTraits || ch.vibe || ch.traits)) parts.push(cleanStr(ch.fixedTraits || ch.vibe || ch.traits));

    if (cleanStr(intent)) parts.push(cleanStr(intent));
    if (pose) parts.push(cleanStr(pose.description || pose.name));
    if (outfit) parts.push(cleanStr(outfit.description || outfit.name));
    else if (cleanStr(ch.signatureOutfit)) parts.push(cleanStr(ch.signatureOutfit));

    if (cleanStr(mq && mq.props)) parts.push(cleanStr(mq.props));
    if (mq && mq.isolate) parts.push("simple neutral background, isolated subject");
    else if (cleanStr(mq && mq.scene)) parts.push(cleanStr(mq.scene));

    return parts.filter(Boolean);
  }

  function compileForModelFamily(opts) {
    var o = opts || {};
    var family = MODEL_PROFILES[o.family] ? o.family : "commercial_nl";
    var tier = o.qualityTier || "balanced";
    var profile = getQualityProfile(family, tier);
    var mq = o.mannequin || {};
    var intent = cleanStr(o.intent);
    var artFrags = collectArtFragments(mq.art, o.registry);
    var subjectTags = extractSubjectTags(mq, intent);
    var warnings = [];

    if (family === "commercial_nl") {
      return {
        family: family,
        qualityTier: tier,
        profile: profile,
        positivePrompt: cleanStr(o.commercialPrompt),
        negativePrompt: "",
        warnings: warnings,
      };
    }

    var artList = [
      artFrags.camera,
      artFrags.style,
      artFrags.medium,
      artFrags.linework,
      artFrags.shading,
      artFrags.lighting,
      artFrags.grade,
    ].filter(Boolean);

    var positive = "";
    var negative = DEFAULT_NEGATIVES[family] || "";

    if (family === "pony_v6") {
      // Pony V6 expects score tags at the very front + concise comma-separated tags
      var ponyQuality = ["score_9", "score_8_up", "score_7_up", "score_6_up"];
      if (artFrags.style && /anime|cel|manhwa/i.test(artFrags.style)) ponyQuality.push("source_anime");
      positive = ponyQuality.concat(subjectTags, artList).join(", ");
    } else if (family === "illustrious_anime") {
      // Illustrious XL v0.1 excels with clean booru quality prefixes & anime tags
      var illuPrefix = ["masterpiece", "best quality", "newest", "absurdres", "highres"];
      positive = illuPrefix.concat(subjectTags, artList).join(", ");
    } else if (family === "sdxl_photoreal") {
      // Juggernaut XL v9 prefers descriptive natural-language photography clauses without anime/booru tags
      var photoClauses = subjectTags.concat(artList).filter(function (c) {
        return !/\b(score_9|masterpiece|absurdres)\b/i.test(c);
      });
      positive = photoClauses.join(", ") + ".";
    } else if (family === "flux_schnell") {
      // FLUX.1-schnell prefers cohesive natural-language prose and ignores negative prompts
      var proseParts = [subjectTags.join(", "), artList.join(", ")].filter(Boolean);
      positive = proseParts.join(". ") + ".";
      negative = "";
      if (o.negativePrompt && cleanStr(o.negativePrompt)) {
        warnings.push("FLUX.1-schnell does not use negative prompt conditioning; negative tags omitted.");
      }
    }

    return {
      family: family,
      qualityTier: tier,
      profile: profile,
      positivePrompt: positive,
      negativePrompt: negative,
      warnings: warnings,
    };
  }

  var VI_TO_EN_DICT = [
    ["cô gái trẻ trưởng thành", "adult young woman"],
    ["cô gái trưởng thành", "adult woman"],
    ["người mẫu nữ", "female fashion model"],
    ["người phụ nữ", "adult woman"],
    ["cô gái", "1girl, young woman"],
    ["tóc dài đen", "long black hair"],
    ["tóc dài gợn sóng", "long wavy hair"],
    ["tóc dài bạch kim", "long platinum blonde hair"],
    ["tóc dài", "long hair"],
    ["tóc ngắn", "short hair"],
    ["mắt hổ phách", "amber eyes"],
    ["mắt xanh", "blue eyes"],
    ["đồ lót ren đen", "black lace lingerie"],
    ["đồ lót ren đỏ", "red lace lingerie"],
    ["đồ lót ren", "lace lingerie"],
    ["đồ lót", "lingerie"],
    ["váy ngủ lụa", "silk slip dress"],
    ["áo ngủ lụa", "silk nightgown"],
    ["áo choàng lụa", "silk robe"],
    ["bikini hai mảnh", "two-piece bikini"],
    ["đồ bơi", "swimwear"],
    ["váy dạ hội", "evening gown"],
    ["ngồi trên giường", "sitting on bed"],
    ["nằm trên giường", "lying on bed"],
    ["đứng tạo dáng", "standing pose"],
    ["nhìn vào ống kính", "looking at viewer"],
    ["góc chụp cận mặt", "close-up portrait"],
    ["chụp toàn thân", "full body shot"],
    ["chụp nửa người", "upper body shot"],
    ["ánh sáng hoàng hôn", "golden hour warm sunlight"],
    ["ánh sáng nến", "warm candlelight"],
    ["ánh sáng studio", "dramatic studio lighting"],
    ["ánh sáng mềm", "soft diffused lighting"],
    ["tương phản cao", "high contrast chiaroscuro lighting"],
    ["phòng ngủ sang trọng", "luxury bedroom interior"],
    ["lâu đài cổ điển", "gothic medieval castle interior"],
    ["nền tối", "dark moody background"],
    ["nền đơn giản", "simple clean background"],
    ["da mịn tự nhiên", "natural skin texture, subtle skin pores"],
    ["tả thực", "photorealistic photography"],
    ["phong cách anime", "anime illustration"],
    ["phong cách điện ảnh", "cinematic film still"],
  ];

  var BOORU_QUALITY_RE = /\b(score_[4-9](?:_up)?|source_anime|rating_safe|rating_questionable|rating_explicit|masterpiece|best quality|worst quality|low quality|absurdres|highres|newest)\b/gi;
  var BOORU_ALL_RE = /\b(score_[4-9](?:_up)?|source_anime|rating_safe|rating_questionable|rating_explicit|masterpiece|best quality|worst quality|low quality|absurdres|highres|newest|1girl|1boy)\b/gi;

  function translateVietnameseTokens(text) {
    var out = cleanStr(text);
    var applied = [];
    VI_TO_EN_DICT.forEach(function (pair) {
      var re = new RegExp(pair[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
      if (re.test(out)) {
        out = out.replace(re, pair[1]);
        applied.push("VI→EN: \"" + pair[0] + "\" → \"" + pair[1] + "\"");
      }
    });
    return { text: out, applied: applied };
  }

  function stripWeightsAndBreaks(text) {
    return cleanStr(text)
      .replace(/\bBREAK\b/g, ",")
      .replace(/\(([^():]+):[0-9.]+\)/g, "$1")
      .replace(/\s*,\s*,+/g, ", ")
      .replace(/^\s*,\s*|\s*,\s*$/g, "")
      .trim();
  }

  function toDanbooruClauses(text) {
    var cleaned = stripWeightsAndBreaks(text).replace(BOORU_QUALITY_RE, "");
    var rawParts = cleaned.split(/[,.!;\n]+/);
    var fillers = /^(a|an|the|is|are|was|were|in|on|at|with|wearing|showing|featuring|shot of|photo of|image of)\s+/i;
    var tags = [];
    rawParts.forEach(function (seg) {
      var t = seg.trim().replace(fillers, "").replace(/\s+/g, " ");
      if (t) tags.push(t.toLowerCase());
    });
    return tags;
  }

  function estimateClipTokens(text) {
    var s = cleanStr(text).replace(/\bBREAK\b/g, " ");
    if (!s) return { tokenEstimate: 0, clipChunks: 1 };
    var words = s.split(/[\s,()[\]:]+/).filter(Boolean);
    var tokenEstimate = Math.max(1, Math.round(words.length * 1.15));
    var clipChunks = Math.max(1, Math.ceil(tokenEstimate / 75));
    return { tokenEstimate: tokenEstimate, clipChunks: clipChunks };
  }

  function resolvePonyRating(artisticIntent) {
    if (artisticIntent === "lingerie_editorial" || artisticIntent === "boudoir" || artisticIntent === "nudity_nonsexual") {
      return "rating_questionable";
    }
    if (artisticIntent === "explicit") return "rating_explicit";
    return "rating_safe";
  }

  function translatePromptForModel(rawPrompt, family, opts) {
    var o = opts || {};
    var fam = MODEL_PROFILES[family] ? family : "sdxl_photoreal";
    var tier = o.qualityTier || "balanced";
    var profile = getQualityProfile(fam, tier);
    var translated = translateVietnameseTokens(rawPrompt);
    var appliedRules = translated.applied.slice();
    var working = translated.text;
    var positive = "";
    var negative = DEFAULT_NEGATIVES[fam] || "";

    if (fam === "pony_v6") {
      var tags = toDanbooruClauses(working);
      var ponyHead = ["score_9", "score_8_up", "score_7_up", "score_6_up", "score_5_up", "score_4_up", resolvePonyRating(o.artisticIntent)];
      var hasSubjectTag = tags.some(function (t) { return /\b(1girl|1boy|solo|woman|man)\b/.test(t); });
      if (!hasSubjectTag && tags.length) ponyHead.push("1girl, solo");
      if (tags.length > 0) tags[0] = "(" + tags[0] + ":1.15)";
      var splitAt = tags.length >= 4 ? Math.ceil(tags.length / 2) : tags.length;
      var frontTags = tags.slice(0, splitAt).join(", ");
      var backTags = tags.slice(splitAt).join(", ");
      positive = ponyHead.join(", ") + (frontTags ? ", " + frontTags : "") + (backTags ? " BREAK " + backTags : "");
      appliedRules.push("Pony V6: Prepended score_9..score_4_up + " + resolvePonyRating(o.artisticIntent) + ", applied CLIP weight & BREAK chunking");
    } else if (fam === "illustrious_anime") {
      var illuTags = toDanbooruClauses(working);
      var illuHead = ["masterpiece", "best quality", "newest", "absurdres", "highres"];
      if (illuTags.length > 0) illuTags[0] = "(" + illuTags[0] + ":1.1)";
      var mid = illuTags.length >= 4 ? Math.ceil(illuTags.length / 2) : illuTags.length;
      var headPart = illuTags.slice(0, mid).join(", ");
      var tailPart = illuTags.slice(mid).join(", ");
      positive = illuHead.join(", ") + (headPart ? ", " + headPart : "") + (tailPart ? " BREAK " + tailPart : "");
      appliedRules.push("Illustrious XL: Normalized to Danbooru tags with masterpiece prefix & BREAK separator");
    } else if (fam === "sdxl_photoreal") {
      var cleanPhoto = stripWeightsAndBreaks(working).replace(BOORU_ALL_RE, "").replace(/\s*,\s*,+/g, ", ").replace(/^\s*[,.\s]+|[,.\s]+$/g, "").trim();
      var photoClauses = cleanPhoto ? cleanPhoto.split(/\s*,\s*/).filter(Boolean) : [];
      if (!/natural skin/i.test(cleanPhoto)) photoClauses.push("(natural skin texture:1.08)");
      positive = photoClauses.join(", ") + ".";
      appliedRules.push("Juggernaut XL v9: Stripped booru/score tags, kept photographic natural prose + subtle skin emphasis");
    } else if (fam === "flux_schnell" || fam === "commercial_nl") {
      var cleanFlux = stripWeightsAndBreaks(working).replace(BOORU_ALL_RE, "").replace(/\s*,\s*,+/g, ", ").replace(/^\s*[,.\s]+|[,.\s]+$/g, "").trim();
      positive = cleanFlux ? cleanFlux + "." : "";
      negative = "";
      appliedRules.push(fam + ": Stripped CLIP weights, BREAK & booru tags; flattened to cohesive natural-language prose (no negative prompt)");
    }

    var budget = estimateClipTokens(positive);
    return {
      family: fam,
      profile: profile,
      positivePrompt: positive,
      negativePrompt: negative,
      tokenEstimate: budget.tokenEstimate,
      clipChunks: budget.clipChunks,
      appliedRules: appliedRules,
    };
  }

  return {
    MODEL_PROFILES: MODEL_PROFILES,
    DEFAULT_NEGATIVES: DEFAULT_NEGATIVES,
    detectModelFamily: detectModelFamily,
    getQualityProfile: getQualityProfile,
    compileForModelFamily: compileForModelFamily,
    translatePromptForModel: translatePromptForModel,
  };
});
