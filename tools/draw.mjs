// The dealer. Left alone, an agent picks the category default every time; this deals researched motion
// directions (and then joins, sound, physics) so the agent chooses among options instead of inventing the safe one.
// Deterministic for a seed; remembers recent draws in .umd/draws.json so projects do not repeat.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkCamera, checkJoins, checkLights, filterOrAll } from './lib/library-check.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const FIELDS = ['id', 'name', 'fits', 'tones', 'needs', 'idea', 'blueprint', 'joins', 'sound', 'physics', 'camera', 'light', 'risk', 'disagrees'];
const PALETTE_STRUCTURES = ['coloured ground', 'true white with full-colour blocks', 'dark ground lit by the product', 'two-ink print', "the product's material as the ground", 'a data palette'];

export function loadLibrary(dir = join(here, '..', 'library')) {
  const read = (f) => JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const optional = (f, k) => (existsSync(join(dir, f)) ? read(f)[k] : []);
  return { directions: read('directions.json').directions, joins: read('joins.json').joins, sound: read('sound.json').sound, physics: read('physics.json').physics, camera: optional('camera.json', 'camera'), lights: optional('lights.json', 'lights') };
}

export function validateLibrary(lib) {
  const findings = [];
  const add = (id, message, evidence) => findings.push({ id, severity: 3, message, evidence });
  for (const k of ['directions', 'joins', 'sound', 'physics', 'camera', 'lights']) {
    const ids = (lib[k] ?? []).map((x) => x.id);
    if (new Set(ids).size !== ids.length) add('library-duplicate-id', `${k} has duplicate ids`, k);
  }
  for (const j of lib.joins) if (j.recipe && !existsSync(join(here, '..', 'library', j.recipe))) add('join-missing-recipe', `join ${j.id} names a recipe that does not exist: ${j.recipe}`, j.id);
  const has = (k, id) => (lib[k] ?? []).some((x) => x.id === id);
  for (const d of lib.directions) {
    for (const f of FIELDS) if (d[f] === undefined || d[f] === '' || (Array.isArray(d[f]) && f !== 'needs' && !d[f].length)) add('direction-missing-field', `direction ${d.id ?? '?'} is missing "${f}"`, d.id);
    for (const j of d.joins ?? []) if (!has('joins', j)) add('direction-unknown-join', `direction ${d.id} lists unknown join "${j}"`, d.id);
    for (const s of d.sound ?? []) if (!has('sound', s)) add('direction-unknown-sound', `direction ${d.id} lists unknown sound "${s}"`, d.id);
    for (const p of d.physics ?? []) if (!has('physics', p)) add('direction-unknown-physics', `direction ${d.id} lists unknown physics "${p}"`, d.id);
    for (const c of d.camera ?? []) if (!has('camera', c)) add('direction-unknown-camera', `direction ${d.id} lists unknown camera entry "${c}"`, d.id);
    for (const l of d.light ?? []) if (!has('lights', l)) add('direction-unknown-light', `direction ${d.id} lists unknown light setup "${l}"`, d.id);
  }
  findings.push(...checkJoins(lib.joins), ...checkCamera(lib.camera ?? []), ...checkLights(lib.lights ?? []));
  return findings;
}

const by = (value, test) => (value ? { value, test } : null);
/** Camera entries by tone and kind; when nothing matches, all of them with a note. */
export const listCamera = (library, { tone, kind } = {}) => filterOrAll(library.camera ?? [], { tone: by(tone, (c) => c.tones.includes(tone)), kind: by(kind, (c) => c.kind === kind) });

/** Light setups by material and tone; when nothing matches, all of them with a note. */
export const listLights = (library, { material, tone } = {}) => filterOrAll(library.lights ?? [], { material: by(material, (s) => s.materials.includes(material)), tone: by(tone, (s) => s.tones.includes(tone)) });

/** Joins by section energy (calm or loud, each with "any") and family; when nothing matches, all of them with a note. */
export const listJoins = (library, { energy, family } = {}) => filterOrAll(library.joins, { energy: by(energy, (j) => j.energy === energy || j.energy === 'any'), family: by(family, (j) => j.family === family) });

// small seeded generator (mulberry32) so a seed always deals the same hand
function rng(seed) {
  let a = (seed >>> 0) || 1;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const shuffle = (arr, r) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function deal({ library, seed = Date.now(), product, recent = [], count = 3 }) {
  const r = rng(seed);
  const notes = [];
  let pool = library.directions;
  if (product) {
    const f = pool.filter((d) => d.fits.includes(product));
    if (f.length >= count) pool = f;
    else notes.push(`no direction lists "${product}" enough times; dealing from the whole library`);
  }
  const fresh = shuffle(pool.filter((d) => !recent.includes(d.id)), r);
  const stale = shuffle(pool.filter((d) => recent.includes(d.id)), r);
  if (fresh.length < count) notes.push('not enough fresh directions; the rest were filled from recent draws');
  const directions = [...fresh, ...stale].slice(0, count);
  return { seed, directions, notes };
}

export function dealSheet({ library, directionId, seed = Date.now() }) {
  const direction = library.directions.find((d) => d.id === directionId);
  if (!direction) throw new Error(`unknown direction "${directionId}"`);
  const r = rng(seed ^ 0x9e3779b9);
  const pick = (k, ids, n) => shuffle(ids.map((id) => library[k].find((x) => x.id === id)).filter(Boolean), r).slice(0, n);
  return {
    direction,
    joins: pick('joins', direction.joins, Math.min(3, direction.joins.length)),
    sound: pick('sound', direction.sound, 1)[0],
    physics: pick('physics', direction.physics, 1)[0],
    paletteStructure: shuffle(PALETTE_STRUCTURES, r)[0],
    risk: direction.risk,
    disagrees: direction.disagrees,
    ...dealCameraAndLight({ library, direction, r }),
  };
}

const GLASS_ONLY = ['glass', 'liquid', 'crystal', 'gel'];
// Camera moves, a product shot and a light setup for a direction: from its own lists, else matched on its tones.
function dealCameraAndLight({ library, direction, r }) {
  const notes = [];
  const shares = (x) => x.tones.some((t) => direction.tones.includes(t));
  const own = (ids, all) => (ids ?? []).map((id) => all.find((x) => x.id === id)).filter(Boolean);
  const choose = (listed, all, what) => {
    if (listed.length) return listed;
    const near = all.filter(shares);
    if (near.length) return near;
    notes.push(`no ${what} shares a tone with ${direction.id} (${direction.tones.join(', ')}); dealt from all ${what}s`);
    return all;
  };
  const mine = own(direction.camera, library.camera ?? []);
  const moves = shuffle(choose(mine.filter((c) => c.kind === 'move'), listCamera(library, { kind: 'move' }).items, 'camera move'), r).slice(0, 2);
  const product = shuffle(choose(mine.filter((c) => c.kind === 'product'), listCamera(library, { kind: 'product' }).items, 'product shot'), r)[0];
  const listedLights = own(direction.light, library.lights ?? []);
  let lights = choose(listedLights, library.lights ?? [], 'light setup');
  if (!listedLights.length && !(direction.needs ?? []).includes('3d')) { const flat = lights.filter((s) => !s.materials.every((m) => GLASS_ONLY.includes(m))); if (flat.length) lights = flat; }
  return { camera: { moves, product }, light: shuffle(lights, r)[0], notes };
}

const sheetText = (s) => [
  `DIRECTION ${s.direction.id}: ${s.direction.name}`,
  `Idea: ${s.direction.idea}`,
  `Blueprint: ${s.direction.blueprint}`,
  `Risk to build first: ${s.risk}`,
  `Disagrees with the default: ${s.disagrees}`,
  `Joins dealt: ${s.joins.map((j) => `${j.id} (${j.payoff})`).join('; ')}`,
  ...(s.joins.some((j) => j.recipe) ? [`Remotion recipes to start from: ${s.joins.filter((j) => j.recipe).map((j) => `${j.id} = library/${j.recipe}`).join('; ')}`] : []),
  `Sound: ${s.sound.id}: ${s.sound.how}`,
  `Physics: ${s.physics.id}: ${s.physics.how}`,
  `Palette structure to test against the product: ${s.paletteStructure}`,
  `Camera: ${s.camera.moves.map((c) => `${c.id} (${c.says})`).join('; ')}; product shot ${s.camera.product.id} (${s.camera.product.says})`,
  `Light: ${s.light.id} (${s.light.says}), ratio ${s.light.ratio ?? 'n/a'}; build it with node tools/draw.mjs --light ${s.light.id} --json`,
  ...s.notes.map((n) => `Note: ${n}`),
].join('\n');

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  const opt = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
  const library = loadLibrary();
  const memoFile = join(process.cwd(), '.umd', 'draws.json');
  const memo = existsSync(memoFile) ? JSON.parse(readFileSync(memoFile, 'utf8')) : { recent: [] };
  const seed = opt('--seed') ? Number(opt('--seed')) : Date.now();
  try {
    if (a.includes('--light')) {
      const id = opt('--light') && !opt('--light').startsWith('--') ? opt('--light') : null;
      if (id) {
        const setup = library.lights.find((s) => s.id === id);
        if (!setup) throw new Error(`unknown light setup "${id}"; known: ${library.lights.map((s) => s.id).join(', ')}`);
        console.log(a.includes('--json') ? JSON.stringify(setup) : `${setup.id}: ${setup.name}\n  ${setup.says}\n  ratio ${setup.ratio ?? 'n/a'}, ground ${setup.ground}\n${setup.lights.map((l) => `  ${l.role}: az ${l.az}, el ${l.el}, size ${l.size}, power ${l.power}${l.shape ? `, ${l.shape}` : ''}`).join('\n')}`);
      } else {
        const r = listLights(library, { material: opt('--material'), tone: opt('--tone') });
        r.items.forEach((s) => console.log(`${s.id.padEnd(22)} ${(s.ratio ?? '-').padEnd(6)} ${s.ground.padEnd(7)} ${s.says}`));
        r.notes.forEach((n) => console.log(`Note: ${n}`));
      }
    } else if (a.includes('--joins')) {
      const r = listJoins(library, { energy: opt('--energy'), family: opt('--family') });
      r.items.forEach((j) => console.log(`${j.id.padEnd(28)} ${j.family.padEnd(8)} ${j.energy.padEnd(5)} ${`${j.frames[0]}-${j.frames[1]}f`.padEnd(8)} ${j.payoff}${j.recipe ? `  [library/${j.recipe}]` : ''}`));
      r.notes.forEach((n) => console.log(`Note: ${n}`));
    } else if (a.includes('--camera')) {
      const r = listCamera(library, { tone: opt('--tone'), kind: opt('--kind') });
      r.items.forEach((c) => console.log(`${c.id.padEnd(24)} ${c.kind.padEnd(8)} ${c.says}`));
      r.notes.forEach((n) => console.log(`Note: ${n}`));
    } else if (opt('--direction')) {
      console.log(sheetText(dealSheet({ library, directionId: opt('--direction'), seed })));
    } else {
      const d = deal({ library, seed, product: opt('--product'), recent: memo.recent });
      d.directions.forEach((x, i) => console.log(`Option ${i + 1}: ${x.id}: ${x.name}\n  Idea: ${x.idea}\n  Risk: ${x.risk}\n  Disagrees with: ${x.disagrees}\n  Needs: ${x.needs.join(', ') || 'nothing special'}\n`));
      d.notes.forEach((n) => console.log(`Note: ${n}`));
      console.log('Choose the one that can carry something only this product has (its verbs, UI, mascot, words), then run: node tools/draw.mjs --direction <id>');
      mkdirSync(dirname(memoFile), { recursive: true });
      writeFileSync(memoFile, JSON.stringify({ recent: [...memo.recent, ...d.directions.map((x) => x.id)].slice(-6) }, null, 2));
    }
  } catch (e) { console.error(e.message); process.exit(1); }
}
