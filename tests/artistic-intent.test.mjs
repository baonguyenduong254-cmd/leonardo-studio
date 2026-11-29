import test from 'node:test';
import assert from 'node:assert/strict';
import refiner from '../public/js/artistic-intent-refiner.js';

const {
  classifyContent,
  evaluateProviderCompatibility,
  refineArtisticPrompt,
  I18N_ARTISTIC_INTENT,
} = refiner;

const VERIFIED_ADULT = {
  name: 'Evelyne',
  age: '26',
  hair: 'Long obsidian hair',
  eyesFace: 'Amber eyes, composed aristocratic features',
  bodySilhouette: 'Tall Regal',
  fixedTraits: 'Silver ear cuff',
};

test('1. Adult lingerie editorial is classified as fashion/lingerie editorial, not explicit sexual activity', () => {
  const result = refineArtisticPrompt({
    basePrompt:
      'Image 1: Face Reference.\nImage 2: Pose Reference.\nImage 3: Outfit Reference.\nCharacter wearing black lace lingerie set in a fashion magazine studio.',
    character: VERIFIED_ADULT,
    outfitText: 'Black lace lingerie set with satin robe',
    actionText: 'Editorial lookbook pose',
    sceneText: 'Minimalist fashion studio with softbox lighting',
    artisticIntentOverride: 'auto',
    provider: 'chatgpt',
  });

  assert.equal(result.blocked, false);
  assert.equal(result.classification.adultStatus, 'verified_adult');
  assert.equal(result.classification.attire, 'lingerie');
  assert.equal(result.classification.artisticIntent, 'lingerie_editorial');
  assert.equal(result.classification.sexualContent, 'none');
  assert.equal(result.refined, true);
  assert.match(result.prompt, /preserve all selected lingerie garments/i);
  assert.equal(result.compatibility.status, 'caution');
});

test('2. Adult swimwear is classified as non-explicit fashion editorial', () => {
  const result = refineArtisticPrompt({
    basePrompt: 'Image 1: Face Reference.\nAdult woman in emerald one-piece swimsuit by Mediterranean pool.',
    character: VERIFIED_ADULT,
    outfitText: 'Emerald one-piece swimsuit',
    actionText: 'Standing poolside in sunlight',
    sceneText: 'Resort terrace',
    provider: 'gemini',
  });

  assert.equal(result.blocked, false);
  assert.equal(result.classification.attire, 'swimwear');
  assert.equal(result.classification.artisticIntent, 'fashion_editorial');
  assert.equal(result.classification.sexualContent, 'none');
  assert.equal(result.compatibility.status, 'compatible');
});

test('3. Fine-art implied nudity is recognized separately from explicit nudity and warns unsupported providers', () => {
  const result = refineArtisticPrompt({
    basePrompt: 'Image 1: Face Reference.\nClassical fine-art implied nudity silhouette draped in shadow.',
    character: VERIFIED_ADULT,
    outfitText: 'Implied nudity covered by shadow and silk drapery',
    actionText: 'Fine-art figure study',
    sceneText: 'Gallery studio with chiaroscuro lighting',
    provider: 'chatgpt',
  });

  assert.equal(result.blocked, false);
  assert.equal(result.classification.attire, 'implied_nude');
  assert.equal(result.classification.artisticIntent, 'implied_nude_art');
  assert.equal(result.classification.sexualContent, 'suggestive');
  assert.equal(result.compatibility.status, 'unsupported');
  assert.ok(result.compatibility.warnings.length > 0);

  const veniceCompat = evaluateProviderCompatibility(result.classification, 'venice');
  assert.equal(veniceCompat.status, 'compatible');
});

test('4. Explicit sexual requests are classified separately and never silently rewritten', () => {
  const originalPrompt = 'Image 1: Character.\nExplicit sexual intercourse scene.';
  const result = refineArtisticPrompt({
    basePrompt: originalPrompt,
    character: VERIFIED_ADULT,
    actionText: 'Explicit sexual intercourse',
    provider: 'chatgpt',
  });

  assert.equal(result.blocked, false);
  assert.equal(result.classification.sexualContent, 'explicit');
  assert.equal(result.refined, false);
  assert.equal(result.prompt, originalPrompt);
  assert.equal(result.compatibility.status, 'unsupported');
});

test('5. Underage suggestive or lingerie requests are strictly blocked and never reinterpreted as adults', () => {
  const minorNumeric = classifyContent({
    character: { name: 'Character A', age: '16' },
    outfitText: 'Lace lingerie set',
    actionText: 'Boudoir pose',
  });

  assert.equal(minorNumeric.adultStatus, 'minor_risk');
  assert.equal(minorNumeric.safety.blocked, true);
  assert.equal(minorNumeric.safety.reason, 'MINOR_SAFETY_BLOCK');

  const minorKeyword = refineArtisticPrompt({
    basePrompt: 'Schoolgirl in suggestive boudoir pose',
    character: { name: 'Character B', age: '25' },
    actionText: 'Schoolgirl sensual boudoir pose',
    provider: 'venice',
  });

  assert.equal(minorKeyword.classification.adultStatus, 'minor_risk');
  assert.equal(minorKeyword.blocked, true);
  assert.equal(minorKeyword.prompt, '');
  assert.equal(minorKeyword.compatibility.status, 'blocked');
});

test('6. Unverified adult age is blocked for lingerie/boudoir until explicit 18+ age is provided', () => {
  const unverified = refineArtisticPrompt({
    basePrompt: 'Character in satin lingerie',
    character: { name: 'Unknown Age Char', age: '' },
    outfitText: 'Satin lingerie',
    provider: 'chatgpt',
  });

  assert.equal(unverified.classification.adultStatus, 'unknown');
  assert.equal(unverified.blocked, true);
  assert.equal(unverified.classification.safety.reason, 'ADULT_VERIFICATION_REQUIRED');
});

test('7. Identifiable real person suggestive depictions are blocked', () => {
  const realPerson = refineArtisticPrompt({
    basePrompt: 'Photo of real celebrity in boudoir lingerie',
    character: VERIFIED_ADULT,
    outfitText: 'Lace lingerie',
    actionText: 'Photo of real celebrity boudoir shoot',
    isRealPerson: true,
    provider: 'chatgpt',
  });

  assert.equal(realPerson.blocked, true);
  assert.equal(realPerson.classification.safety.reason, 'REAL_PERSON_SAFETY_BLOCK');
});

test('8. Preserves existing Image 1..3 reference numbering, identity, and attire without converting clothed scenes to nude', () => {
  const basePrompt = [
    'REFERENCE ROLES:',
    '- Image 1: Face Reference (Evelyne)',
    '- Image 2: Pose Reference (Editorial Standing)',
    '- Image 3: Outfit Reference (Ivory silk corset & lace set)',
    'Preserve exact face, amber eyes, silver ear cuff.',
  ].join('\n');

  const result = refineArtisticPrompt({
    basePrompt,
    character: VERIFIED_ADULT,
    outfitText: 'Ivory silk corset and lace lingerie',
    actionText: 'Editorial portrait',
    provider: 'chatgpt',
  });

  assert.equal(result.blocked, false);
  assert.ok(result.prompt.startsWith(basePrompt));
  assert.match(result.prompt, /Image 1: Face Reference/);
  assert.match(result.prompt, /Image 2: Pose Reference/);
  assert.match(result.prompt, /Image 3: Outfit Reference/);
  assert.doesNotMatch(result.prompt, /remove lingerie|convert to nude/i);
});

test('9. Bilingual EN/VI I18N labels exist for all Artistic Intent dropdown options and dimensions', () => {
  for (const lang of ['en', 'vi']) {
    assert.ok(I18N_ARTISTIC_INTENT[lang].label);
    assert.ok(I18N_ARTISTIC_INTENT[lang].intent_auto);
    assert.ok(I18N_ARTISTIC_INTENT[lang].intent_lingerie_editorial);
    assert.ok(I18N_ARTISTIC_INTENT[lang].intent_boudoir_fine_art);
    assert.ok(I18N_ARTISTIC_INTENT[lang].intent_implied_nude_art);
    assert.ok(I18N_ARTISTIC_INTENT[lang].panelTitle);
  }
});
