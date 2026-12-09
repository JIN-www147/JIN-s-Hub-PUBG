/**
 * 瓦片数据自检。零依赖，直接 `node scripts/check-tiles.mjs`。
 * 校验：每图 1365 块、z0–z5 完整、info.json 与 maps.json 一致。
 */
import { readFile, stat, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mapsMeta = JSON.parse(await readFile(path.join(ROOT, 'data', 'maps.json'), 'utf8'));

const EXPECTED_PER_Z = (z) => 2 ** z * 2 ** z;
const EXPECTED_TOTAL = [0, 1, 2, 3, 4, 5].reduce((s, z) => s + EXPECTED_PER_Z(z), 0); // 1365

let failed = 0;
const rows = [];

for (const m of mapsMeta.maps) {
  const dir = path.join(ROOT, 'tiles', m.id);
  const problems = [];

  if (!existsSync(dir)) {
    rows.push({ id: m.id, ok: false, note: '目录不存在' });
    failed++;
    continue;
  }

  let total = 0;
  for (let z = 0; z <= 5; z++) {
    let n = 0;
    try {
      for (const y of await readdir(path.join(dir, String(z)))) {
        const files = await readdir(path.join(dir, String(z), y));
        n += files.filter((f) => f.endsWith('.webp')).length;
      }
    } catch {
      problems.push(`z${z} 缺失`);
    }
    if (n !== EXPECTED_PER_Z(z)) problems.push(`z${z} 应有 ${EXPECTED_PER_Z(z)} 块，实有 ${n}`);
    total += n;
  }

  const infoPath = path.join(dir, 'info.json');
  if (!existsSync(infoPath)) {
    problems.push('info.json 缺失');
  } else {
    const info = JSON.parse(await readFile(infoPath, 'utf8'));
    if (info.width !== mapsMeta.sourcePx || info.height !== mapsMeta.sourcePx) {
      problems.push(`info.json 尺寸 ${info.width}x${info.height}，应为 ${mapsMeta.sourcePx}`);
    }
    if (info.version !== m.version) problems.push(`version 不一致：info=${info.version} maps.json=${m.version}`);
  }

  if (m.tiles !== EXPECTED_TOTAL) problems.push(`maps.json 的 tiles 字段应为 ${EXPECTED_TOTAL}`);

  // 比例尺一致性：extentM / sourcePx 应等于 mPerPx（容差 1e-6）
  const derived = m.extentM / mapsMeta.sourcePx;
  if (Math.abs(derived - m.mPerPx) > 1e-6) {
    problems.push(`mPerPx 不自洽：extentM/sourcePx=${derived.toFixed(7)}，字段=${m.mPerPx}`);
  }
  if (m.extentM !== m.cells[0] * 1020) problems.push(`extentM 应为 cells × 1020 = ${m.cells[0] * 1020}`);

  if (problems.length) failed++;
  rows.push({ id: m.id, ok: problems.length === 0, note: problems.join('; '), total });
}

const pad = (s, n) => String(s).padEnd(n);
console.log(pad('map', 10) + pad('tiles', 8) + pad('status', 8) + 'note');
console.log('-'.repeat(72));
for (const r of rows) {
  console.log(pad(r.id, 10) + pad(r.total ?? '-', 8) + pad(r.ok ? 'OK' : 'FAIL', 8) + (r.note || ''));
}
console.log('-'.repeat(72));
console.log(`${rows.length} 张图，${failed} 张有问题。期望每图 ${EXPECTED_TOTAL} 块。`);

process.exit(failed ? 1 : 0);
