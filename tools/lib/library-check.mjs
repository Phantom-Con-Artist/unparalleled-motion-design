// Checks the shape of the library's lists (joins, camera, light, styles), so a dealt entry always carries what the
// guides promise: how it is built, what it suits, how long it runs and where the claim comes from.
export const JOIN_FAMILIES = ['camera', 'object', 'match', 'type', 'mask', 'light', 'texture', 'speed', 'sound', 'cut'];
export const ENERGY = ['calm', 'any', 'loud'];
export const TIERS = ['B', 'O', 'M', 'I'];
export const TONES = ['precise', 'bold', 'editorial', 'calm', 'playful', 'warm', 'luxury'];

export const CAMERA_KINDS = ['move', 'lens', 'product'];

const finding = (id, message, evidence) => ({ id, severity: 3, message, evidence });
const isRange = (r) => Array.isArray(r) && r.length === 2 && r.every(Number.isInteger) && r[0] >= 1 && r[0] <= r[1];

export function checkJoins(joins) {
  const out = [];
  for (const j of joins) {
    const at = j.id ?? '?';
    for (const k of ['family', 'energy', 'frames', 'sound', 'seenIn', 'tier']) if (!(k in j)) out.push(finding('join-missing-field', `join ${at} is missing "${k}"`, at));
    if ('family' in j && !JOIN_FAMILIES.includes(j.family)) out.push(finding('join-bad-family', `join ${at}: family "${j.family}" is not one of ${JOIN_FAMILIES.join(', ')}`, at));
    if ('energy' in j && !ENERGY.includes(j.energy)) out.push(finding('join-bad-energy', `join ${at}: energy "${j.energy}" is not one of ${ENERGY.join(', ')}`, at));
    if ('frames' in j && !isRange(j.frames)) out.push(finding('join-bad-frames', `join ${at}: frames must be [min, max], whole numbers, 1 <= min <= max`, at));
    if ('tier' in j && !TIERS.includes(j.tier)) out.push(finding('join-bad-tier', `join ${at}: tier "${j.tier}" is not one of ${TIERS.join(', ')}`, at));
    if ('sound' in j && typeof j.sound !== 'string') out.push(finding('join-missing-field', `join ${at}: sound must be text`, at));
    if ('seenIn' in j && j.seenIn !== null && !(typeof j.seenIn === 'string' && j.seenIn.trim())) out.push(finding('join-missing-field', `join ${at}: seenIn is a work's name or null`, at));
  }
  return out;
}

export function checkCamera(camera) {
  const out = [];
  for (const c of camera) {
    const at = c.id ?? '?';
    for (const k of ['id', 'name', 'kind', 'says', 'use', 'avoid', 'drive', 'frames', 'tones', 'tier']) if (!(k in c) || c[k] === '') out.push(finding('camera-missing-field', `camera entry ${at} is missing "${k}"`, at));
    if ('kind' in c && !CAMERA_KINDS.includes(c.kind)) out.push(finding('camera-bad-kind', `camera entry ${at}: kind "${c.kind}" is not one of ${CAMERA_KINDS.join(', ')}`, at));
    if ('tones' in c && !(Array.isArray(c.tones) && c.tones.length && c.tones.every((t) => TONES.includes(t)))) out.push(finding('camera-bad-tone', `camera entry ${at}: tones must be some of ${TONES.join(', ')}`, at));
    if ('tier' in c && !TIERS.includes(c.tier)) out.push(finding('camera-bad-tier', `camera entry ${at}: tier "${c.tier}" is not one of ${TIERS.join(', ')}`, at));
    if ('frames' in c && !(isRange(c.frames) || (c.frames === null && c.kind === 'lens'))) out.push(finding('camera-bad-frames', `camera entry ${at}: frames must be [min, max] (null only for a lens)`, at));
  }
  return out;
}

// Keeps the entries every filter matches; when none match, returns everything and says which filter found nothing.
export function filterOrAll(all, filters) {
  const set = Object.entries(filters).filter(([, f]) => f);
  const items = all.filter((x) => set.every(([, f]) => f.test(x)));
  if (items.length || !set.length) return { items, notes: [] };
  return { items: all, notes: [`nothing matches ${set.map(([k, f]) => `${k} "${f.value}"`).join(' and ')}; listing all ${all.length}`] };
}

export const LIGHT_ROLES = ['key', 'fill', 'rim', 'back', 'kicker', 'top', 'background', 'card', 'practical', 'bounce', 'flag'];
export const LIGHT_SHAPES = ['soft', 'hard', 'strip', 'panel', 'point'];
export const GROUNDS = ['dark', 'mid', 'bright'];

export function checkLights(setups) {
  const out = [];
  const inRange = (v, lo, hi) => typeof v === 'number' && v >= lo && v <= hi;
  for (const s of setups) {
    const at = s.id ?? '?';
    for (const k of ['id', 'name', 'says', 'use', 'avoid', 'materials', 'tones', 'ratio', 'ground', 'lights', 'tier', 'source']) if (!(k in s) || s[k] === '') out.push(finding('light-missing-field', `light setup ${at} is missing "${k}"`, at));
    if ('tones' in s && !(Array.isArray(s.tones) && s.tones.length && s.tones.every((t) => TONES.includes(t)))) out.push(finding('light-bad-tone', `light setup ${at}: tones must be some of ${TONES.join(', ')}`, at));
    if ('ground' in s && !GROUNDS.includes(s.ground)) out.push(finding('light-bad-ground', `light setup ${at}: ground "${s.ground}" is not one of ${GROUNDS.join(', ')}`, at));
    if ('tier' in s && !TIERS.includes(s.tier)) out.push(finding('light-bad-tier', `light setup ${at}: tier "${s.tier}" is not one of ${TIERS.join(', ')}`, at));
    if ('materials' in s && !(Array.isArray(s.materials) && s.materials.length)) out.push(finding('light-missing-field', `light setup ${at}: materials must list at least one`, at));
    if ('ratio' in s && s.ratio !== null && !/^\d+(\.\d+)?:1$/.test(String(s.ratio))) out.push(finding('light-missing-field', `light setup ${at}: ratio is "n:1" or null`, at));
    if (!Array.isArray(s.lights) || !s.lights.length) { out.push(finding('light-no-lights', `light setup ${at} has no lights`, at)); continue; }
    s.lights.forEach((l, i) => {
      const where = `${at} light ${i + 1}`;
      if (!LIGHT_ROLES.includes(l.role)) out.push(finding('light-bad-role', `${where}: role "${l.role}" is not one of ${LIGHT_ROLES.join(', ')}`, at));
      if (!inRange(l.az, -180, 180) || !inRange(l.el, -90, 90)) out.push(finding('light-bad-angle', `${where}: az must be -180 to 180 and el -90 to 90 degrees`, at));
      for (const k of ['size', 'dist', 'power']) if (!(typeof l[k] === 'number' && l[k] > 0)) out.push(finding('light-missing-field', `${where}: ${k} must be a number above 0`, at));
      if (l.shape !== undefined && !LIGHT_SHAPES.includes(l.shape)) out.push(finding('light-bad-role', `${where}: shape "${l.shape}" is not one of ${LIGHT_SHAPES.join(', ')}`, at));
      if (l.sweep !== undefined && !(inRange(l.sweep.from, -180, 180) && inRange(l.sweep.to, -180, 180))) out.push(finding('light-bad-angle', `${where}: sweep.from and sweep.to are az angles`, at));
    });
  }
  return out;
}
