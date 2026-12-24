'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const EXAMPLES_DIR = path.join(ROOT, 'examples');
const CARTRIDGES_DIR = path.join(ROOT, 'cartridges');

function loadRuntime() {
  const ctx = {
    console,
    setTimeout,
    clearTimeout,
    performance: { now: () => 0 },
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    TextEncoder,
    TextDecoder,
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const file of ['actors.js', 'schema-healer.js', 'presets.js', 'style-dna.js', 'mediums.js']) {
    const code = fs.readFileSync(path.join(SRC_DIR, file), 'utf8');
    vm.runInContext(code, ctx, { filename: file });
  }
  return ctx.ScenePrint;
}

test('all src/*.js scripts pass syntax, deterministic PRNG, no-ESM, and naming invariants', () => {
  const files = fs.readdirSync(SRC_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.ok(files.length >= 9, 'expected at least 9 runtime scripts');
  for (const file of files) {
    const code = fs.readFileSync(path.join(SRC_DIR, file), 'utf8');
    const codeNoComments = code.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
    assert.doesNotMatch(codeNoComments, /\bMath\.random\s*\(/, `${file} must use deterministic SP.mulberry32 instead of Math.random()`);
    assert.doesNotMatch(code, /slop/i, `${file} contains informal placeholder term`);
    // vm.Script rejects top-level ES import/export syntax, proving file:/// classic-script compatibility.
    new vm.Script(code, { filename: file });
  }
});

test('runtime registry counts match docs/SCHEMA.md and SKILL.md', () => {
  const SP = loadRuntime();
  assert.equal(SP.CANONICAL_VERBS.length, 25);
  assert.equal(SP.ACTORS.length, 48);
  assert.equal(SP.MEDIUMS.length, 6);
  assert.equal(SP.BG_MODES.length, 8);
  assert.equal(SP.TRANSITIONS.length, 8);
  assert.equal(SP.TEXT_MOTIONS.length, 6);
  assert.equal(SP.LENS_FINISHES.length, 5);
  assert.equal(SP.STYLE_RECIPES.length, 8);

  const schemaDoc = fs.readFileSync(path.join(ROOT, 'docs', 'SCHEMA.md'), 'utf8');
  const skillDoc = fs.readFileSync(path.join(ROOT, 'SKILL.md'), 'utf8');
  for (const verb of SP.CANONICAL_VERBS) {
    assert.ok(schemaDoc.includes(verb), `docs/SCHEMA.md missing verb ${verb}`);
    assert.ok(skillDoc.includes(verb), `SKILL.md missing verb ${verb}`);
  }
  for (const icon of SP.ACTORS) {
    assert.ok(schemaDoc.includes(icon), `docs/SCHEMA.md missing icon ${icon}`);
    assert.ok(skillDoc.includes(icon), `SKILL.md missing icon ${icon}`);
  }
});

test('all presets, examples, and style cartridges pass lint and WCAG contrast', () => {
  const SP = loadRuntime();
  assert.ok(SP.PRESETS.length >= 4);
  for (const preset of SP.PRESETS) {
    const lint = SP.lintBlueprint(preset.project);
    assert.equal(lint.pass, true, `preset ${preset.id} failed lint: ${lint.errors.join('; ')}`);
    const ratio = SP.contrastRatio(preset.project.style.surface, preset.project.style.ink);
    assert.ok(ratio >= 4.5, `preset ${preset.id} contrast ${ratio.toFixed(2)} < 4.5`);
  }

  const examples = fs.readdirSync(EXAMPLES_DIR).filter((f) => f.endsWith('.json')).sort();
  assert.ok(examples.length >= 4);
  for (const file of examples) {
    const raw = fs.readFileSync(path.join(EXAMPLES_DIR, file), 'utf8');
    const parsed = SP.parseLooseBlueprint(raw);
    assert.equal(parsed.ok, true, `example ${file} failed parse: ${parsed.error}`);
    const lint = SP.lintBlueprint(parsed.project);
    assert.equal(lint.pass, true, `example ${file} failed lint: ${lint.errors.join('; ')}`);
    const ratio = SP.contrastRatio(parsed.project.style.surface, parsed.project.style.ink);
    assert.ok(ratio >= 4.5, `example ${file} contrast ${ratio.toFixed(2)} < 4.5`);
  }

  const cartridges = fs.readdirSync(CARTRIDGES_DIR).filter((f) => f.endsWith('.json')).sort();
  assert.ok(cartridges.length >= 4);
  for (const file of cartridges) {
    const raw = fs.readFileSync(path.join(CARTRIDGES_DIR, file), 'utf8');
    const parsed = SP.parseStyleCartridge(raw);
    assert.equal(parsed.ok, true, `cartridge ${file} failed parse: ${parsed.error}`);
    const ratio = SP.contrastRatio(parsed.style.surface, parsed.style.ink);
    assert.ok(ratio >= 4.5, `cartridge ${file} contrast ${ratio.toFixed(2)} < 4.5`);
  }
});

test('auto-healer parses messy LLM replies and prompt enforces source-only facts', () => {
  const SP = loadRuntime();
  const cases = [
    'Sure!\n```json\n{"title":"Demo","scenes":[{"verb":"counter","headline":"Jump","say":"Sales hit 94 percent overnight.","data":{"value":94,"unit":"%"}}]}\n```',
    '{\n // comment\n "title":"C","scenes":[{"verb":"quota","headline":"Limit","say":"Plan hits zero fast.",},],}',
    '{“title”: “Smart”, “scenes”: [{“verb”: “scale”, “headline”: “Weight”, “say”: “One clearly outweighs the other.”}]}',
    '[{"verb":"excerpt","headline":"Rule","say":"Read the actual line first."},{"verb":"queue","headline":"Clog","say":"Requests stack up."}]',
    '{"title":"Legacy","scenes":[{"verb":"spotlight_evidence","say":"Zoom right in."},{"verb":"stack_drain","say":"Drains fast."}]}',
    '{"title":"Launch","style":{"medium":"saas","bgMode":"aurora_mesh","transition":"zoom_through"},"scenes":[{"verb":"bento","headline":"Fast","say":"Latency hits 18ms worldwide."},{"verb":"diff","headline":"Patch","say":"Three lines fix the slow path."}]}',
    '{"title":"Search","scenes":[{"verb":"autocomplete","headline":"Why slow","say":"Every query waits on origin."},{"verb":"carousel","headline":"Steps","say":"Swipe through three clear steps."}]}',
    '{"title":"Signal","scenes":[{"verb":"tweet","headline":"Viral post","say":"One creator hit the limit fast."},{"verb":"radar","headline":"Edge nodes","say":"Global hops shrink instantly."}]}',
    '{"title":"Shift","scenes":[{"verb":"roadmap","headline":"Evolution","say":"Blueprints replaced raw code."},{"verb":"slider","headline":"Before and after","say":"Slide straight to the win."}]}',
    '{"title":"Fallback","scenes":[{"verb":"unknown_custom_verb","headline":"Works","say":"Unknown verb heals cleanly."}]}',
  ];
  for (const [idx, input] of cases.entries()) {
    const res = SP.parseLooseBlueprint(input);
    assert.equal(res.ok, true, `case ${idx} failed parse: ${res.error}`);
    const lint = SP.lintBlueprint(res.project);
    assert.equal(lint.pass, true, `case ${idx} failed lint: ${lint.errors.join('; ')}`);
  }

  const prompt = SP.buildPromptForExternalAI({ topic: 'Voyager 1 power budget', targetSec: 30 });
  assert.match(prompt, /Never invent a number/i);
  assert.match(prompt, /"auto\|bg"/);
});
