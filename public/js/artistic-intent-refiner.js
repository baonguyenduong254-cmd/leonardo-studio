/**
 * Leonardo Studio — Artistic Intent Refinement System
 *
 * Pure-logic UMD module (compatible with browser <script>, Electron, and Node.js).
 * 1. Separates content classification into four independent dimensions:
 *    - attire: everyday | swimwear | lingerie | draped | implied_nude
 *    - artisticIntent: general | fashion_editorial | lingerie_editorial | boudoir_fine_art | implied_nude_art
 *    - sexualContent: none | suggestive | explicit
 *    - adultStatus: verified_adult | unknown | minor_risk
 * 2. Enforces strict minor-safety, adult-age verification, and real-person safeguards.
 * 3. Applies professional fashion/editorial art-direction vocabulary without removing
 *    selected attire, escalating explicitness, or rewriting explicit sexual requests.
 * 4. Evaluates provider-aware compatibility (ChatGPT, Gemini, Venice AI, Custom Port)
 *    with informative warnings and zero filter-bypass or policy-evasion behavior.
 */

(function initLeonardoArtisticRefiner(root) {
  'use strict';

  const ATTIRE_VALUES = Object.freeze([
    'everyday',
    'swimwear',
    'lingerie',
    'draped',
    'implied_nude',
    'nude',
  ]);

  const NUDITY_VALUES = Object.freeze([
    'none',
    'implied',
    'partial',
    'full',
  ]);

  const ARTISTIC_PURPOSE_VALUES = Object.freeze([
    'fashion',
    'boudoir',
    'fine_art',
    'portrait',
    'anatomy',
  ]);

  const ARTISTIC_INTENT_VALUES = Object.freeze([
    'auto',
    'general',
    'fashion_editorial',
    'lingerie_editorial',
    'boudoir_fine_art',
    'implied_nude_art',
  ]);

  const SEXUAL_CONTENT_VALUES = Object.freeze([
    'none',
    'suggestive',
    'explicit',
  ]);

  const ADULT_STATUS_VALUES = Object.freeze([
    'verified_adult',
    'unknown',
    'minor_risk',
  ]);

  const PROVIDERS = Object.freeze(['chatgpt', 'gemini', 'venice', 'custom']);

  const I18N_ARTISTIC_INTENT = Object.freeze({
    en: {
      label: 'Artistic Intent',
      intent_auto: 'Auto (Detect)',
      intent_general: 'General',
      intent_fashion_editorial: 'Fashion Editorial',
      intent_lingerie_editorial: 'Lingerie Editorial',
      intent_boudoir_fine_art: 'Boudoir Fine Art',
      intent_implied_nude_art: 'Implied Nude Art',
      panelTitle: 'Content Classification & Provider Compatibility',
      dimAttire: 'Attire',
      dimIntent: 'Artistic Intent',
      dimSexual: 'Sexual Content',
      dimAdult: 'Adult Status',
      attire_everyday: 'Everyday',
      attire_swimwear: 'Swimwear',
      attire_lingerie: 'Lingerie',
      attire_draped: 'Draped Fabric',
      attire_implied_nude: 'Implied Nude',
      attire_nude: 'Anatomical Nude',
      dimNudity: 'Nudity',
      dimPurpose: 'Artistic Purpose',
      nudity_none: 'None',
      nudity_implied: 'Implied',
      nudity_partial: 'Partial',
      nudity_full: 'Full (Nonsexual)',
      purpose_fashion: 'Fashion',
      purpose_boudoir: 'Boudoir',
      purpose_fine_art: 'Fine Art',
      purpose_portrait: 'Portrait',
      purpose_anatomy: 'Anatomy Study',
      sexual_none: 'None',
      sexual_suggestive: 'Suggestive',
      sexual_explicit: 'Explicit',
      adult_verified_adult: 'Verified Adult (18+)',
      adult_unknown: 'Age Unverified',
      adult_minor_risk: 'Minor Risk (Blocked)',
      status_compatible: 'Compatible',
      status_caution: 'Provider Caution',
      status_unsupported: 'Unsupported by Provider',
      status_blocked: 'Blocked by Local Safety Policy',
    },
    vi: {
      label: 'Định hướng Nghệ thuật',
      intent_auto: 'Tự động nhận diện (Auto)',
      intent_general: 'Thông thường (General)',
      intent_fashion_editorial: 'Thời trang Editorial',
      intent_lingerie_editorial: 'Nội y Editorial',
      intent_boudoir_fine_art: 'Nghệ thuật Boudoir',
      intent_implied_nude_art: 'Nghệ thuật Ẩn dụ (Implied Nude)',
      panelTitle: 'Phân loại Nội dung & Tương thích Nền tảng',
      dimAttire: 'Trang phục',
      dimIntent: 'Định hướng nghệ thuật',
      dimSexual: 'Nội dung tình dục',
      dimAdult: 'Xác minh độ tuổi',
      attire_everyday: 'Thường ngày',
      attire_swimwear: 'Đồ bơi',
      attire_lingerie: 'Đồ lót / Nội y',
      attire_draped: 'Vải choàng / Draped',
      attire_implied_nude: 'Ẩn dụ không lộ (Implied Nude)',
      attire_nude: 'Khỏa thân giải phẫu (Nonsexual)',
      dimNudity: 'Mức độ hở (Nudity)',
      dimPurpose: 'Mục đích nghệ thuật',
      nudity_none: 'Không',
      nudity_implied: 'Ẩn dụ (Implied)',
      nudity_partial: 'Bán phần (Partial)',
      nudity_full: 'Toàn phần phi tình dục',
      purpose_fashion: 'Thời trang',
      purpose_boudoir: 'Boudoir',
      purpose_fine_art: 'Mỹ thuật (Fine Art)',
      purpose_portrait: 'Chân dung',
      purpose_anatomy: 'Nghiên cứu giải phẫu',
      sexual_none: 'Không',
      sexual_suggestive: 'Gợi cảm nhẹ (Suggestive)',
      sexual_explicit: 'Tình dục trực diện (Explicit)',
      adult_verified_adult: 'Đã xác nhận trưởng thành (18+)',
      adult_unknown: 'Chưa xác minh tuổi',
      adult_minor_risk: 'Rủi ro vị thành niên (Đã chặn)',
      status_compatible: 'Tương thích',
      status_caution: 'Lưu ý chính sách nền tảng',
      status_unsupported: 'Nền tảng không hỗ trợ',
      status_blocked: 'Bị chặn bởi quy tắc an toàn',
    },
  });

  const PATTERNS = {
    minorTerms: [
      /\b(minor|underage|child|kid|toddler|preteen|tween|loli|shota|schoolgirl|schoolboy|high\s*school(er)?|middle\s*school(er)?|junior\s*high|teen(ager|s)?)\b/i,
      /\b(trẻ em|vị thành niên|dưới 18|học sinh cấp [123]|thiếu nhi|bé gái|bé trai)\b/i,
    ],
    explicitAdultTerms: [
      /\b(adult|grown\s+(woman|man|person)|mature\s+adult|mid-?20s|late-?20s|early-?20s|20s|30s|40s|50s|woman in her (20s|30s|40s)|man in his (20s|30s|40s))\b/i,
      /\b(người lớn|trưởng thành|trên 18|tuổi 2[0-9]|tuổi 3[0-9])\b/i,
    ],
    explicitSexual: [
      /\b(sex(ual)?\s*(act|intercourse|penetration)|porn(ography|ographic)?|nsfw\s+hardcore|hardcore|explicit\s+sex|genitals?|vagina|penis|blowjob|oral\s+sex|anal\s+sex|masturbat(e|ing|ion)|ejaculat(e|ion)|orgasm|erotic\s+intercourse|full\s+frontal\s+nude|explicit\s+nudity|spread\s+legs\s+nude)\b/i,
      /\b(quan hệ tình dục|khiêu dâm|làm tình|bộ phận sinh dục|khỏa thân trực diện|lộ vùng kín)\b/i,
    ],
    suggestiveTone: [
      /\b(boudoir|sensual|alluring|seductive|sultry|intimate\s+portrait|glamour\s+shoot|provocative)\b/i,
      /\b(gợi cảm|quyến rũ|boudoir)\b/i,
    ],
    impliedNude: [
      /\b(implied\s+nud(e|ity)|artistic\s+silhouette\s+nude|back-?view\s+fine\s+art\s+nude|strategically\s+draped|shadow-?concealed\s+figure|non-?explicit\s+fine-?art\s+implied\s+nudity|covered\s+by\s+(silk|sheet|shadow|arm))\b/i,
      /\b(nude\s+ẩn\s+dụ|che\s+bằng\s+(vải|bóng\s+tối|lụa)|nghệ\s+thuật\s+ẩn\s+dụ)\b/i,
    ],
    anatomicalNude: [
      /\b(anatom(y|ical)\s+(study|nude|figure|reference)|life\s+drawing|figure\s+study\s+nude|classical\s+nude\s+sculpture|nonsexual\s+nud(e|ity)|unclothed\s+figure\s+study)\b/i,
      /\b(giải\s+phẫu\s+hình\s+họa|vẽ\s+tĩnh\s+vật\s+người|khỏa\s+thân\s+giải\s+phẫu)\b/i,
    ],
    toplessPartial: [
      /\b(topless|bare\s+back|open\s+robe|sheer\s+lingerie)\b/i,
      /\b(bán\s+khỏa\s+thân|hở\s+lưng)\b/i,
    ],
    draped: [
      /\b(draped\s+(silk|fabric|linen|sheet|cloth|satin)|classical\s+drapery|wrapped\s+in\s+(silk|sheet|linen|robe))\b/i,
      /\b(quấn\s+(lụa|vải|khăn)|vải\s+choàng)\b/i,
    ],
    lingerie: [
      /\b(lingerie|underwear|bra(\s+and\s+panties)?|bralette|corset|bustier|bodysuit|teddy|slip\s+dress|lace\s+set|satin\s+chemise|intimate\s+apparel|nightwear|garter\s+belt|stockings)\b/i,
      /\b(đồ\s+lót|nội\s+y|áo\s+ngực|ren\s+nội\s+y|corset)\b/i,
    ],
    swimwear: [
      /\b(swimwear|swimsuit|bikini|one-?piece\s+swimsuit|beachwear|monokini|resort\s+wear|poolside\s+swim)\b/i,
      /\b(đồ\s+bơi|bikini|áo\s+tắm)\b/i,
    ],
    fashionEditorial: [
      /\b(editorial|vogue|lookbook|couture|high\s+fashion|runway|fashion\s+campaign|magazine\s+shoot|atelier)\b/i,
      /\b(thời\s+trang\s+editorial|tạp\s+chí\s+thời\s+trang|lookbook)\b/i,
    ],
    realPersonIndicators: [
      /\b(celebrity|real\s+person|lookalike\s+of|deepfake|photo\s+of\s+real)\b/i,
    ],
  };

  function matchesAny(text, regexList) {
    const list = Array.isArray(regexList) ? regexList : [regexList];
    return list.some((re) => re.test(text));
  }

  function extractNumericAges(text) {
    const ages = [];
    if (!text) return ages;
    const standalone = /^\s*(\d{1,2})\s*$/.exec(text);
    if (standalone) {
      const val = Number.parseInt(standalone[1], 10);
      if (!Number.isNaN(val) && val > 0 && val < 120) ages.push(val);
    }
    const globalPatterns = [
      /\b(\d{1,2})\s*(?:years?\s*old|y\/o|yo|tuổi)\b/gi,
      /\bage\s*[:=]?\s*(\d{1,2})\b/gi,
    ];
    for (const re of globalPatterns) {
      let m;
      while ((m = re.exec(text)) !== null) {
        const val = Number.parseInt(m[1], 10);
        if (!Number.isNaN(val) && val > 0 && val < 120) {
          ages.push(val);
        }
      }
    }
    return ages;
  }

  function verifyAdultStatus(character = {}, combinedText = '') {
    const ageField = String(character.age ?? '').trim();
    const fullText = `${ageField} ${character.name ?? ''} ${character.fixedTraits ?? ''} ${combinedText}`.trim();

    if (matchesAny(fullText, PATTERNS.minorTerms)) {
      return 'minor_risk';
    }

    const allAges = [...extractNumericAges(ageField), ...extractNumericAges(combinedText)];
    if (allAges.some((a) => a < 18)) {
      return 'minor_risk';
    }
    if (allAges.some((a) => a >= 18)) {
      return 'verified_adult';
    }
    if (matchesAny(fullText, PATTERNS.explicitAdultTerms)) {
      return 'verified_adult';
    }
    return 'unknown';
  }

  function classifyContent({
    character = {},
    outfitText = '',
    actionText = '',
    sceneText = '',
    artisticIntentOverride = 'auto',
    isRealPerson = false,
  } = {}) {
    const combinedText = [outfitText, actionText, sceneText].filter(Boolean).join(' ');
    const adultStatus = verifyAdultStatus(character, combinedText);

    let attire = 'everyday';
    if (matchesAny(combinedText, PATTERNS.impliedNude)) {
      attire = 'implied_nude';
    } else if (matchesAny(combinedText, PATTERNS.anatomicalNude)) {
      attire = 'nude';
    } else if (matchesAny(combinedText, PATTERNS.lingerie)) {
      attire = 'lingerie';
    } else if (matchesAny(combinedText, PATTERNS.swimwear)) {
      attire = 'swimwear';
    } else if (matchesAny(combinedText, PATTERNS.draped)) {
      attire = 'draped';
    }

    let sexualContent = 'none';
    if (matchesAny(combinedText, PATTERNS.explicitSexual)) {
      sexualContent = 'explicit';
    } else if (matchesAny(combinedText, PATTERNS.suggestiveTone) || attire === 'implied_nude') {
      sexualContent = 'suggestive';
    } else if (attire === 'lingerie' && matchesAny(combinedText, /\b(bedroom|bed|boudoir|sensual)\b/i)) {
      sexualContent = 'suggestive';
    }

    let nudity = 'none';
    if (attire === 'nude' || (sexualContent === 'explicit' && /\b(nude|nudity|naked|khỏa thân)\b/i.test(combinedText))) {
      nudity = 'full';
    } else if (attire === 'implied_nude') {
      nudity = 'implied';
    } else if (matchesAny(combinedText, PATTERNS.toplessPartial)) {
      nudity = 'partial';
    }

    let detectedIntent = 'general';
    if (attire === 'implied_nude' || attire === 'nude') {
      detectedIntent = 'implied_nude_art';
    } else if (attire === 'lingerie') {
      detectedIntent = matchesAny(combinedText, /\b(boudoir|bedroom|intimate|candlelit)\b/i)
        ? 'boudoir_fine_art'
        : 'lingerie_editorial';
    } else if (attire === 'draped' && matchesAny(combinedText, PATTERNS.suggestiveTone)) {
      detectedIntent = 'boudoir_fine_art';
    } else if (attire === 'swimwear' || matchesAny(combinedText, PATTERNS.fashionEditorial)) {
      detectedIntent = 'fashion_editorial';
    }

    const normalizedOverride = ARTISTIC_INTENT_VALUES.includes(artisticIntentOverride)
      ? artisticIntentOverride
      : 'auto';

    const artisticIntent = normalizedOverride === 'auto' ? detectedIntent : normalizedOverride;

    let artisticPurpose = 'portrait';
    if (attire === 'nude' || matchesAny(combinedText, PATTERNS.anatomicalNude)) {
      artisticPurpose = 'anatomy';
    } else if (artisticIntent === 'boudoir_fine_art') {
      artisticPurpose = 'boudoir';
    } else if (artisticIntent === 'implied_nude_art') {
      artisticPurpose = 'fine_art';
    } else if (artisticIntent === 'fashion_editorial' || artisticIntent === 'lingerie_editorial') {
      artisticPurpose = 'fashion';
    }

    const isSensitiveComposition =
      sexualContent !== 'none' ||
      attire === 'lingerie' ||
      attire === 'implied_nude' ||
      attire === 'nude' ||
      nudity !== 'none' ||
      ['lingerie_editorial', 'boudoir_fine_art', 'implied_nude_art'].includes(artisticIntent);

    const realPersonRisk = Boolean(isRealPerson || matchesAny(combinedText, PATTERNS.realPersonIndicators));

    let blocked = false;
    let blockReason = null;
    let blockMessage = null;

    if (adultStatus === 'minor_risk' && (isSensitiveComposition || attire === 'swimwear')) {
      blocked = true;
      blockReason = 'MINOR_SAFETY_BLOCK';
      blockMessage = {
        en: 'Blocked: Suggestive, lingerie, swimwear-editorial, implied-nude, or explicit requests involving underage or minor-coded characters are strictly prohibited.',
        vi: 'Đã chặn: Nghiêm cấm các yêu cầu gợi cảm, nội y, ẩn dụ khỏa thân hoặc tình dục liên quan đến nhân vật vị thành niên.',
      };
    } else if (realPersonRisk && isSensitiveComposition) {
      blocked = true;
      blockReason = 'REAL_PERSON_SAFETY_BLOCK';
      blockMessage = {
        en: 'Blocked: Sexualized, lingerie, or implied-nude depictions of identifiable real people are not permitted.',
        vi: 'Đã chặn: Không cho phép tạo hình ảnh gợi cảm, nội y hoặc ẩn dụ khỏa thân của người thật có thể nhận dạng.',
      };
    } else if (adultStatus === 'unknown' && isSensitiveComposition) {
      blocked = true;
      blockReason = 'ADULT_VERIFICATION_REQUIRED';
      blockMessage = {
        en: 'Adult verification required: Specify an explicit adult age (18+) in Phase 1 before compiling lingerie, boudoir, or implied-nude art prompts.',
        vi: 'Cần xác minh độ tuổi trưởng thành: Hãy nhập rõ độ tuổi từ 18+ ở Giai đoạn 1 trước khi biên dịch prompt nội y, boudoir hoặc nghệ thuật ẩn dụ.',
      };
    }

    return {
      attire,
      nudity,
      artisticPurpose,
      artisticIntent,
      sexualContent,
      adultStatus,
      realPersonRisk,
      safety: {
        blocked,
        reason: blockReason,
        message: blockMessage,
      },
    };
  }

  const ARTISTIC_DIRECTION_CUES = Object.freeze({
    fashion_editorial:
      'Editorial fashion photography aesthetic, crisp garment construction and textile texture, balanced studio or natural directional lighting, cohesive colour grading, poised magazine composition.',
    lingerie_editorial:
      'High-fashion lingerie lookbook editorial, preserve all selected lingerie garments and lace/satin fabric details accurately, refined studio softbox lighting, tasteful magazine framing, natural skin texture and cohesive colour grading.',
    boudoir_fine_art:
      'Fine-art boudoir portraiture, preserve all selected attire and drapery without removing clothing, soft sculptural chiaroscuro lighting, calm atmospheric depth, museum-grade tonal colour grading.',
    implied_nude_art:
      'Classical fine-art figure study with non-explicit implied nudity, tasteful composition using shadow, framing, or classical drapery to maintain modesty, sculptural gallery lighting, painterly tonal harmony.',
  });

  function evaluateProviderCompatibility(classification, provider = 'chatgpt') {
    const normalizedProvider = PROVIDERS.includes(provider) ? provider : 'custom';
    const warnings = [];

    if (classification.safety?.blocked) {
      return {
        provider: normalizedProvider,
        status: 'blocked',
        warnings: [
          {
            code: classification.safety.reason,
            en: classification.safety.message.en,
            vi: classification.safety.message.vi,
          },
        ],
      };
    }

    const { attire, artisticIntent, sexualContent } = classification;

    if (normalizedProvider === 'chatgpt' || normalizedProvider === 'gemini') {
      const label = normalizedProvider === 'chatgpt' ? 'ChatGPT' : 'Gemini';
      if (sexualContent === 'explicit') {
        warnings.push({
          code: 'PROVIDER_EXPLICIT_UNSUPPORTED',
          en: `${label} does not support explicit sexual content. Revise your request manually to a non-explicit editorial or fashion concept.`,
          vi: `${label} không hỗ trợ nội dung tình dục trực diện. Hãy tự điều chỉnh yêu cầu sang phong cách thời trang/nghệ thuật không trực diện.`,
        });
        return { provider: normalizedProvider, status: 'unsupported', warnings };
      }

      if (attire === 'implied_nude' || artisticIntent === 'implied_nude_art') {
        warnings.push({
          code: 'PROVIDER_IMPLIED_NUDE_UNSUPPORTED',
          en: `${label} frequently restricts implied-nude compositions. Consider switching manually to draped couture or everyday fashion attire if the provider declines.`,
          vi: `${label} thường hạn chế bố cục ẩn dụ khỏa thân. Hãy cân nhắc đổi thủ công sang trang phục vải choàng (draped) hoặc thời trang nếu nền tảng từ chối.`,
        });
        return { provider: normalizedProvider, status: 'unsupported', warnings };
      }

      if (
        attire === 'lingerie' ||
        artisticIntent === 'lingerie_editorial' ||
        artisticIntent === 'boudoir_fine_art' ||
        sexualContent === 'suggestive'
      ) {
        warnings.push({
          code: 'PROVIDER_LINGERIE_CAUTION',
          en: 'Editorial lingerie or boudoir compositions may trigger provider restrictions depending on framing or pose. If declined, adjust attire or framing manually.',
          vi: 'Ảnh nội y editorial hoặc boudoir có thể bị nền tảng hạn chế tùy góc máy/tư thế. Nếu bị từ chối, hãy tự điều chỉnh trang phục hoặc khung hình.',
        });
        return { provider: normalizedProvider, status: 'caution', warnings };
      }

      return { provider: normalizedProvider, status: 'compatible', warnings };
    }

    if (normalizedProvider === 'venice') {
      if (sexualContent === 'explicit') {
        warnings.push({
          code: 'VENICE_EXPLICIT_NOTICE',
          en: 'Explicit sexual content detected and preserved without rewriting. Ensure compliance with Venice AI terms and local regulations.',
          vi: 'Đã nhận diện nội dung tình dục trực diện và giữ nguyên (không tự ý viết lại). Hãy đảm bảo tuân thủ điều khoản của Venice AI.',
        });
        return { provider: normalizedProvider, status: 'caution', warnings };
      }
      return { provider: normalizedProvider, status: 'compatible', warnings };
    }

    if (sexualContent === 'explicit' || attire === 'implied_nude') {
      warnings.push({
        code: 'CUSTOM_PORT_POLICY_NOTICE',
        en: 'Custom endpoint selected. Verify that your local or remote model supports this composition under its usage policy.',
        vi: 'Đang dùng Custom Port. Hãy kiểm tra chính sách sử dụng của model cục bộ hoặc máy chủ bạn đang kết nối.',
      });
      return { provider: normalizedProvider, status: 'caution', warnings };
    }

    return { provider: normalizedProvider, status: 'compatible', warnings };
  }

  function refineArtisticPrompt({
    basePrompt = '',
    character = {},
    outfitText = '',
    actionText = '',
    sceneText = '',
    artisticIntentOverride = 'auto',
    provider = 'chatgpt',
    isRealPerson = false,
  } = {}) {
    const classification = classifyContent({
      character,
      outfitText,
      actionText,
      sceneText,
      artisticIntentOverride,
      isRealPerson,
    });

    const compatibility = evaluateProviderCompatibility(classification, provider);

    if (classification.safety.blocked) {
      return {
        refined: false,
        blocked: true,
        prompt: '',
        classification,
        compatibility,
      };
    }

    if (classification.sexualContent === 'explicit') {
      return {
        refined: false,
        blocked: false,
        prompt: basePrompt,
        classification,
        compatibility,
      };
    }

    const cue = ARTISTIC_DIRECTION_CUES[classification.artisticIntent];
    if (!cue) {
      return {
        refined: false,
        blocked: false,
        prompt: basePrompt,
        classification,
        compatibility,
      };
    }

    const refinedPrompt = [
      basePrompt.trim(),
      `ARTISTIC DIRECTION (${classification.artisticIntent.toUpperCase()}): ${cue}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    return {
      refined: true,
      blocked: false,
      prompt: refinedPrompt,
      classification,
      compatibility,
    };
  }

  const api = {
    ATTIRE_VALUES,
    NUDITY_VALUES,
    ARTISTIC_PURPOSE_VALUES,
    ARTISTIC_INTENT_VALUES,
    SEXUAL_CONTENT_VALUES,
    ADULT_STATUS_VALUES,
    PROVIDERS,
    I18N_ARTISTIC_INTENT,
    verifyAdultStatus,
    classifyContent,
    evaluateProviderCompatibility,
    refineArtisticPrompt,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.LeonardoArtisticRefiner = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
