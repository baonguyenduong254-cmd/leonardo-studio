import test from 'node:test';
import assert from 'node:assert/strict';
import Director from '../public/js/director.js';

const CHAR = {
  id: 'char_1',
  name: 'Aurelia',
  age: '26',
  hair: 'Long silver hair',
  eyesFace: 'Amber eyes',
  bodySilhouette: 'Tall Regal',
  fixedTraits: 'Silver ear cuff',
  signatureOutfit: 'Midnight navy coat',
  faceRef: '/uploads/face_initial.png',
  anchors: {
    portrait: { imageUrl: '/uploads/portrait.png' },
    hero: { imageUrl: '/uploads/hero.png' },
  },
};

test('TC2: Portrait & Hero Lab locks Image 1 to Canonical Portrait', () => {
  const pPlan = Director.resolveDirectorPlan({ compileMode: 'portrait', character: CHAR });
  assert.equal(pPlan.refs.length, 1);
  assert.equal(pPlan.refs[0].role, 'FACE_BASE');

  const hPlan = Director.resolveDirectorPlan({
    compileMode: 'hero',
    character: CHAR,
    anchorOpts: { signatureOutfitRef: '/uploads/coat.png', heroPoseRef: '/uploads/pose.png' },
  });
  assert.equal(hPlan.refs.length, 3);
  assert.equal(hPlan.refs[0].role, 'FACE_LOCK');
  assert.equal(hPlan.refs[0].url, '/uploads/portrait.png');
});

test('TC3 & TC5: Modify mode enforces max 3 slots when Hero + Portrait + Outfit + Pose are all active', () => {
  const plan = Director.resolveDirectorPlan({
    compileMode: 'modify',
    character: CHAR,
    modifyDraft: {
      sourceType: 'vault',
      locks: { lockFace: true, lockHair: true, lockBody: true, lockTraits: true, lockStyle: false },
      deltas: {
        outfit: { enabled: true, refUrl: '/uploads/new_outfit.png', text: 'Crimson gown' },
        pose: { enabled: true, refUrl: '/uploads/new_pose.png', camera: 'Thigh-Up' },
        artDirection: { enabled: false },
      },
    },
  });
  assert.equal(plan.refs.length, 3);
  assert.deepEqual(plan.refs.map((r) => r.role), ['BASE_CHARACTER', 'OUTFIT_TARGET', 'POSE_TARGET']);
  assert.ok(plan.warnings.length > 0);
});

test('All 5 Dual-Mode conflict codes trigger cleanly', () => {
  const plan = Director.resolveDirectorPlan({
    compileMode: 'modify',
    character: { ...CHAR, anchors: { portrait: { imageUrl: '/uploads/portrait.png' }, hero: null } },
    artDirection: { style: 'semi_real' },
    modifyDraft: {
      sourceType: 'vault',
      locks: { lockFace: true, lockHair: true, lockBody: true, lockTraits: true, lockStyle: true },
      deltas: {
        pose: { enabled: true, refUrl: null, camera: 'Full-Body' },
        expressionHair: { enabled: true, expression: 'smile', hairOverride: 'short bob' },
        sceneLighting: { enabled: true, scene: 'neon street', noBg: true },
        artDirection: { enabled: true },
      },
    },
  });
  assert.ok(plan.codes.includes('LOCK_STYLE_VS_AD'));
  assert.ok(plan.codes.includes('LOCK_HAIR_VS_HAIR_DELTA'));
  assert.ok(plan.codes.includes('PORTRAIT_ONLY_FULLBODY'));
  assert.ok(plan.codes.includes('NO_BG_VS_SCENE'));
  assert.equal(plan.effectiveArtDirection, null);

  const emptyPlan = Director.resolveDirectorPlan({
    compileMode: 'modify',
    character: CHAR,
    modifyDraft: { sourceType: 'vault', locks: {}, deltas: {} },
  });
  assert.ok(emptyPlan.codes.includes('NO_DELTA_SELECTED'));
});

test('Artistic Intent refiner integrates cleanly via Director.applyArtisticRefinement', () => {
  const refined = Director.applyArtisticRefinement('TASK: Editorial portrait.', {
    character: { name: 'Aurelia', age: '26' },
    outfitText: 'Black lace lingerie set',
    actionText: 'Editorial lookbook pose',
    artisticIntent: 'auto',
    provider: 'chatgpt',
  });
  assert.equal(refined.blocked, false);
  assert.equal(refined.refined, true);
  assert.equal(refined.classification.artisticIntent, 'lingerie_editorial');
});
