// Detects which tools are installed so the agent can choose a route and say what it cannot check.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { run, hasBinary } from './lib/run.mjs';

async function ok(cmd, args) {
  try {
    return (await run(cmd, args, { timeoutMs: 20000 })).code === 0;
  } catch {
    return false;
  }
}

export async function probeEnvironment(cwd = process.cwd()) {
  const [ffmpeg, ffprobe, python, blender, hyperframes] = await Promise.all([
    hasBinary('ffmpeg'), hasBinary('ffprobe'), hasBinary('python3'), hasBinary('blender'), hasBinary('hyperframes'),
  ]); // PATH lookups only: blender and hyperframes are GUI launchers and must never be executed here
  // librosa often lives in a virtual environment: UMD_PYTHON, then the project's .venv, then the system Python
  const pythons = [process.env.UMD_PYTHON, join(cwd, '.venv', 'bin', 'python'), python ? 'python3' : null].filter((x) => x && (x === 'python3' || existsSync(x)));
  let librosa = false;
  let librosaPython = null;
  for (const x of pythons) if (await ok(x, ['-c', 'import librosa, matplotlib'])) { librosa = true; librosaPython = x; break; }
  let remotion = false;
  const pkg = join(cwd, 'package.json');
  if (existsSync(pkg)) {
    try {
      const j = JSON.parse(readFileSync(pkg, 'utf8'));
      remotion = Boolean({ ...j.dependencies, ...j.devDependencies }.remotion);
    } catch { /* unreadable package.json counts as absent */ }
  }
  if (!remotion && existsSync(join(cwd, 'node_modules', '.bin', 'remotion'))) remotion = true;
  // optional finishing helpers: never required, never installed by the skill
  const [openColorIO, gmic, rembg] = await Promise.all([hasBinary('ociobakelut'), hasBinary('gmic'), hasBinary('rembg')]);
  return { ffmpeg, ffprobe, node: process.version, python, librosa, librosaPython, remotion, blender, hyperframes, openColorIO, gmic, rembg };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const e = await probeEnvironment();
  if (process.argv.includes('--json')) console.log(JSON.stringify(e, null, 2));
  else for (const [k, v] of Object.entries(e)) console.log(`${k.padEnd(9)} ${v === true ? 'yes' : v === false ? 'no' : v}`);
}
