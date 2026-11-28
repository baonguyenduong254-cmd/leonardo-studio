(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.PromptCompiler = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function findPreset(list, id) {
    if (!Array.isArray(list) || !list.length) return null;
    return list.find(function (item) {
      return item && item.id === id;
    }) || list[0];
  }

  function getStrengthDescriptor(strength) {
    var val = Number(strength);
    if (isNaN(val)) val = 50;
    val = Math.max(0, Math.min(100, Math.round(val)));
    if (val === 0) return null;
    if (val <= 30) return "subtle application";
    if (val <= 70) return "moderate application";
    if (val <= 90) return "strong application";
    return "intense dramatic application";
  }

  function stripConflictingPhrases(text, phrases) {
    if (!text || !Array.isArray(phrases) || !phrases.length) return text || "";
    var clauses = text
      .split(",")
      .map(function (c) {
        return c.trim();
      })
      .filter(Boolean);
    var lowerStrip = phrases.map(function (p) {
      return String(p).toLowerCase().trim();
    });
    var kept = clauses.filter(function (clause) {
      var lc = clause.toLowerCase();
      return !lowerStrip.some(function (phrase) {
        return phrase && lc.indexOf(phrase) !== -1;
      });
    });
    return kept.join(", ");
  }

  function dedupeLineClauses(lines) {
    var seen = Object.create(null);
    return lines
      .map(function (line) {
        var colonIdx = line.indexOf(":");
        if (colonIdx === -1) return line;
        var prefix = line.slice(0, colonIdx + 1);
        var body = line.slice(colonIdx + 1).trim();
        var hasPeriod = body.endsWith(".");
        if (hasPeriod) body = body.slice(0, -1);
        var parts = body
          .split(",")
          .map(function (p) {
            return p.trim();
          })
          .filter(function (p) {
            if (!p) return false;
            var key = p.toLowerCase();
            if (seen[key]) return false;
            seen[key] = true;
            return true;
          });
        if (!parts.length) return "";
        return prefix + " " + parts.join(", ") + (hasPeriod ? "." : "");
      })
      .filter(Boolean);
  }

  function ensurePeriod(text) {
    var trimmed = String(text || "").trim();
    if (!trimmed) return "";
    return /[.!?]$/.test(trimmed) ? trimmed : trimmed + ".";
  }

  function formatAssetText(asset, primaryKey, fallbackKey) {
    if (!asset) return "";
    if (typeof asset === "string") return asset.trim();
    var primary = (asset[primaryKey] || "").trim();
    var fallback = (asset[fallbackKey] || "").trim();
    var name = (asset.name || "").trim();
    if (primary && name && primary.toLowerCase().indexOf(name.toLowerCase()) === -1) {
      return name + " (" + primary + ")";
    }
    return primary || fallback || name;
  }

  function checkConflicts(ctx) {
    var warnings = [];
    var style = ctx.style;
    var medium = ctx.medium;
    var linework = ctx.linework;
    var shading = ctx.shading;
    var colorGrade = ctx.colorGrade;
    var gradeStrength = ctx.gradeStrength;
    var poseText = ctx.poseText;
    var sceneText = ctx.sceneText;

    // 1. Monochrome medium + chromatic color grading
    if (
      medium &&
      Array.isArray(medium.tags) &&
      medium.tags.indexOf("monochrome") !== -1 &&
      colorGrade &&
      Array.isArray(colorGrade.tags) &&
      colorGrade.tags.indexOf("chromatic") !== -1 &&
      gradeStrength > 0
    ) {
      warnings.push({
        id: "monochrome_vs_color_grade",
        severity: "warning",
        message: {
          en:
            medium.label.en +
            " is monochrome, while " +
            colorGrade.label.en +
            " introduces chromatic tinting. Consider Monochrome Graphite or lowering Grading Strength.",
          vi:
            medium.label.vi +
            " là chất liệu đơn sắc, trong khi " +
            colorGrade.label.vi +
            " thêm tông màu. Cân nhắc dùng Đơn sắc chì xám hoặc giảm Cường độ màu.",
        },
      });
    }

    // 2. Style vs Medium / Linework / Shading incompatibility
    if (style && medium && Array.isArray(medium.incompatibleWith) && medium.incompatibleWith.indexOf(style.id) !== -1) {
      warnings.push({
        id: "style_medium_conflict",
        severity: "warning",
        message: {
          en: style.label.en + " conflicts visually with " + medium.label.en + ". Default 3D/photo gloss phrases were stripped.",
          vi: style.label.vi + " xung đột thị giác với " + medium.label.vi + ". Đã tự động loại bỏ mô tả bóng 3D/ảnh.",
        },
      });
    }

    if (style && linework && Array.isArray(linework.incompatibleWith) && linework.incompatibleWith.indexOf(style.id) !== -1) {
      warnings.push({
        id: "style_linework_conflict",
        severity: "warning",
        message: {
          en: style.label.en + " rarely uses " + linework.label.en + "; the model may blend styles unpredictably.",
          vi: style.label.vi + " ít khi đi cùng " + linework.label.vi + "; model có thể pha trộn phong cách không đồng nhất.",
        },
      });
    }

    if (style && shading && Array.isArray(shading.incompatibleWith) && shading.incompatibleWith.indexOf(style.id) !== -1) {
      warnings.push({
        id: "style_shading_conflict",
        severity: "warning",
        message: {
          en: style.label.en + " conflicts with " + shading.label.en + ".",
          vi: style.label.vi + " không tương thích tốt với " + shading.label.vi + ".",
        },
      });
    }

    // 3. Sitting pose vs walking/running scene
    var poseLower = (poseText || "").toLowerCase();
    var sceneLower = (sceneText || "").toLowerCase();
    var isSittingPose = /\b(sit|sitting|seated)\b|ngồi/.test(poseLower);
    var isWalkingScene = /\b(walk|walking|run|running|sprint|jogging)\b|đi bộ|chạy/.test(sceneLower);
    var poseSceneConflict = isSittingPose && isWalkingScene;
    if (poseSceneConflict) {
      warnings.push({
        id: "pose_scene_conflict",
        severity: "info",
        message: {
          en: "Sitting pose conflicts with walking/running scene keywords. Pose takes priority and scene motion was reinterpreted.",
          vi: "Tư thế ngồi xung đột với bối cảnh đi/chạy. Hệ thống ưu tiên giữ tư thế ngồi và diễn giải lại bối cảnh.",
        },
      });
    }

    return {
      warnings: warnings,
      poseSceneConflict: poseSceneConflict,
    };
  }

  function compilePrompt(input, registry) {
    var safeInput = input || {};
    var reg = registry || {};
    var ad = safeInput.artDirection || {};

    var style = findPreset(reg.styles, ad.style || "semi_real");
    var medium = findPreset(reg.drawing_medium, ad.medium || "model_native");
    var linework = findPreset(reg.linework, ad.linework || "clean_fine_lines");
    var shading = findPreset(reg.shading, ad.shading || "soft_gradient");
    var colorGrade = findPreset(reg.color_grading, ad.colorGrade || "neutral_natural");
    var lighting = findPreset(reg.lighting, ad.lighting || "auto");
    var gradeStrength = ad.gradeStrength !== undefined ? Number(ad.gradeStrength) : 50;
    if (isNaN(gradeStrength)) gradeStrength = 50;
    gradeStrength = Math.max(0, Math.min(100, Math.round(gradeStrength)));

    var charText = formatAssetText(safeInput.character, "traits", "notes");
    var poseText = formatAssetText(safeInput.pose, "description", "name");
    var outfitText = formatAssetText(safeInput.outfit, "description", "name");
    var sceneText = String(safeInput.scene || "").trim();

    var conflictResult = checkConflicts({
      style: style,
      medium: medium,
      linework: linework,
      shading: shading,
      colorGrade: colorGrade,
      gradeStrength: gradeStrength,
      poseText: poseText,
      sceneText: sceneText,
    });

    // Content section
    var contentLines = [];
    if (charText) contentLines.push("Character: " + ensurePeriod(charText));
    if (poseText) contentLines.push("Pose: " + ensurePeriod(poseText));
    if (outfitText) contentLines.push("Outfit: " + ensurePeriod(outfitText));
    if (sceneText) {
      if (conflictResult.poseSceneConflict) {
        contentLines.push(
          "Scene: " +
            ensurePeriod(sceneText + " (pose priority: character remains seated while ambient motion passes around)")
        );
      } else {
        contentLines.push("Scene: " + ensurePeriod(sceneText));
      }
    }

    // Strip conflicting style phrases introduced by medium or shading
    var stripList = []
      .concat((medium && medium.stripStylePhrases) || [])
      .concat((shading && shading.stripStylePhrases) || []);
    var stylePrompt = style ? stripConflictingPhrases(style.prompt, stripList) : "";
    if (!stylePrompt && style) {
      stylePrompt = style.label.en;
    }

    // Art Direction section
    var artLines = [];
    if (stylePrompt) artLines.push("Visual style: " + ensurePeriod(stylePrompt));
    if (medium && medium.prompt) artLines.push("Drawing medium: " + ensurePeriod(medium.prompt));
    if (linework && linework.prompt) artLines.push("Linework: " + ensurePeriod(linework.prompt));
    if (shading && shading.prompt) artLines.push("Shading: " + ensurePeriod(shading.prompt));

    var strengthLabel = getStrengthDescriptor(gradeStrength);
    if (colorGrade && colorGrade.prompt && strengthLabel) {
      artLines.push("Color grading: " + colorGrade.prompt + ", " + strengthLabel + ".");
    }

    if (lighting && lighting.id !== "auto" && lighting.prompt) {
      artLines.push("Lighting: " + ensurePeriod(lighting.prompt));
    }

    if (ad.noBg) {
      artLines.push("Background: clean isolated neutral backdrop, no background clutter.");
    }

    var allLines = dedupeLineClauses(contentLines.concat(artLines));
    if (charText || outfitText) {
      allLines.push("Preserve character identity and original outfit color identity.");
    }

    return {
      prompt: allLines.join("\n"),
      sections: {
        content: contentLines,
        artDirection: artLines,
      },
      warnings: conflictResult.warnings,
      recommendations: (medium && medium.recommendedShading) || [],
    };
  }

  return {
    compilePrompt: compilePrompt,
    getStrengthDescriptor: getStrengthDescriptor,
    stripConflictingPhrases: stripConflictingPhrases,
  };
});
