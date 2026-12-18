// Read-only check for the default edition's inline recordings. No network or installation.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const ids = Array.from({ length: 50 }, (_, i) => 'S' + String(i + 1).padStart(2, '0'));
const game = [...ids, 'BGM_main', 'BGM_festival'];
const guide = [...ids, ...[11, 12, 18, 21, 30, 33, 35, 50].map(n => 'preS' + n)];
const list = new Map();
const messages = [];
const lines = read('elevenlabs.tsv').trimEnd().split(/\r?\n/);
if (lines.shift() !== 'id\tmp3_sha256\twav_source') throw Error('음원 목록 열 이름을 확인하세요.');
for (const line of lines) {
  const [id, hash, source, extra] = line.split('\t');
  if (list.has(id) || !/^[a-f0-9]{64}$/.test(hash) || !source?.endsWith('.wav') || extra !== undefined)
    throw Error('잘못된 음원 목록 행 · ' + id);
  list.set(id, { hash, source });
}
const expected = new Set([...game, ...guide]);
if (list.size !== expected.size || [...expected].some(id => !list.has(id)))
  throw Error('목록에는 효과음 50개, 배경곡 2개, 비교용 녹음 8개가 필요합니다.');

function check(file, required) {
  const html = read('../' + file);
  const pending = new Set(required);
  const report = (id, text) => messages.push(file + ' · ' + id + ' · ' + text);
  for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (!/\btype\s*=\s*["']audio\//i.test(attrs)) continue;
    const id = attrs.match(/\bid="([^"]+)"/)?.[1];
    if (!pending.delete(id)) {
      report(id || '?', '목록에 없거나 중복된 녹음');
      continue;
    }
    const { hash, source } = list.get(id);
    const data = body.replace(/\s/g, '');
    const bytes = Buffer.from(data, 'base64');
    if (!attrs.includes('type="audio/mpeg"') || bytes.toString('base64') !== data ||
        createHash('sha256').update(bytes).digest('hex') !== hash)
      report(id, '게임용 MP3 불일치 · ' + source);
    if (file === 'index.html' && !attrs.includes('data-original="' + source + '"'))
      report(id, '원본 이름 불일치 · ' + source);
  }
  for (const id of pending) report(id, '녹음 누락');
  if (/\bdata:audio\/|<(audio|source)\b[^>]*\bsrc\s*=/i.test(html))
    report('?', '등록되지 않은 오디오 경로');
}

check('index.html', game);
check('SFX.html', guide);
if (messages.length) {
  console.error(messages.join('\n'));
  process.exitCode = 1;
} else {
  console.log('기본판 ElevenLabs 음원 일치 · 게임 ' + game.length + '개 · 효과음 제작표 ' + guide.length + '개');
}
