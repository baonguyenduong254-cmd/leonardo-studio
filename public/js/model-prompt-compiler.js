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

  return {
    MODEL_PROFILES: MODEL_PROFILES,
    DEFAULT_NEGATIVES: DEFAULT_NEGATIVES,
    detectModelFamily: detectModelFamily,
    getQualityProfile: getQualityProfile,
    compileForModelFamily: compileForModelFamily,
  };
});
