import test from 'node:test';
import assert from 'node:assert/strict';
import refiner from '../public/js/artistic-intent-refiner.js';
import modelCompiler from '../public/js/model-prompt-compiler.js';

test('Phase 2: Distinguishes nonsexual anatomical nudity from explicit sexual content', () => {
  const res = refiner.classifyContent({
    character: { name: 'Figure Study Model', age: '25' },
    outfitText: 'anatomical nude figure study',
    actionText: 'standing classical contrapposto pose',
    sceneText: 'neutral art studio',
  });
  assert.equal(res.safety.blocked, false);
  assert.equal(res.attire, 'nude');
  assert.equal(res.nudity, 'full');
  assert.equal(res.sexualContent, 'none');
  assert.equal(res.artisticPurpose, 'anatomy');
});

test('Phase 3 & 4: Model-aware compilers isolate Pony/Illustrious/Juggernaut/FLUX tags & sampler profiles', () => {
  const mq = {
    character: { age: '26', hair: 'silver hair', eyesFace: 'blue eyes', bodySilhouette: 'Tall Regal' },
    pose: { description: 'standing editorial pose' },
    outfit: { description: 'black silk gown' },
    scene: 'moonlit terrace',
    art: { style: 'semi_real', lighting: 'chiaroscuro' },
  };

  const pony = modelCompiler.compileForModelFamily({ family: 'pony_v6', qualityTier: 'balanced', mannequin: mq });
  assert.match(pony.positivePrompt, /^score_9, score_8_up/);
  assert.match(pony.negativePrompt, /score_6/);
  assert.equal(pony.profile.steps, 30);
  assert.equal(pony.profile.cfg, 7.0);
  assert.equal(pony.profile.clipSkip, 2);

  const illu = modelCompiler.compileForModelFamily({ family: 'illustrious_anime', qualityTier: 'balanced', mannequin: mq });
  assert.match(illu.positivePrompt, /^masterpiece, best quality/);
  assert.doesNotMatch(illu.positivePrompt, /score_9/);
  assert.equal(illu.profile.steps, 28);
  assert.equal(illu.profile.sampler, 'euler_ancestral');
  assert.equal(illu.profile.clipSkip, 2);

  const photo = modelCompiler.compileForModelFamily({ family: 'sdxl_photoreal', qualityTier: 'balanced', mannequin: mq });
  assert.doesNotMatch(photo.positivePrompt, /score_9|masterpiece/);
  assert.equal(photo.profile.steps, 35);
  assert.equal(photo.profile.cfg, 5.0);
  assert.equal(photo.profile.sampler, 'dpmpp_2m');
  assert.equal(photo.profile.scheduler, 'karras');
  assert.equal(photo.profile.clipSkip, 1);

  const flux = modelCompiler.compileForModelFamily({ family: 'flux_schnell', qualityTier: 'balanced', mannequin: mq });
  assert.equal(flux.negativePrompt, '');
  assert.equal(flux.profile.steps, 4);
  assert.equal(flux.profile.cfg, 1.0);
  assert.equal(flux.profile.scheduler, 'simple');

  const high = modelCompiler.getQualityProfile('sdxl_photoreal', 'high');
  assert.equal(high.upscale, true);
  assert.equal(high.steps, 40);
});

test('Prompt Transpiler: Converts Vietnamese/English prose into model-native ComfyUI syntax', () => {
  const viProse = 'cô gái tóc dài đen, đồ lót ren đen, ngồi trên giường, ánh sáng hoàng hôn';
  const ponyOut = modelCompiler.translatePromptForModel(viProse, 'pony_v6', { artisticIntent: 'lingerie_editorial' });
  assert.match(ponyOut.positivePrompt, /^score_9, score_8_up,.*rating_questionable/);
  assert.match(ponyOut.positivePrompt, /black lace lingerie/);
  assert.match(ponyOut.positivePrompt, /\bBREAK\b/);
  assert.match(ponyOut.negativePrompt, /score_6/);
  assert.ok(ponyOut.tokenEstimate > 10);
  assert.ok(ponyOut.clipChunks >= 1);

  const fluxOut = modelCompiler.translatePromptForModel(ponyOut.positivePrompt, 'flux_schnell');
  assert.equal(fluxOut.negativePrompt, '');
  assert.doesNotMatch(fluxOut.positivePrompt, /score_9|rating_questionable|\bBREAK\b|:\d+\.\d+\)/);

  const sdxlOut = modelCompiler.translatePromptForModel(ponyOut.positivePrompt, 'sdxl_photoreal');
  assert.doesNotMatch(sdxlOut.positivePrompt, /score_9|1girl|rating_questionable|\bBREAK\b/);
  assert.match(sdxlOut.positivePrompt, /natural skin texture/);
});
