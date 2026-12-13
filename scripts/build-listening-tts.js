#!/usr/bin/env node
/* Dựng bài Listening tự soạn bằng giọng đọc tổng hợp (macOS `say`) — chạy trên máy Mac của người phát triển.
   Đọc  : listening/src/tts-*.js  (mỗi file xuất mảng bài: {id, level, title, rate, speakers:{A:'Samantha',...}, lines:[[spk,text]...], questions:[...]})
   Ghi  : listening/audio/<id>.m4a  và hợp nhất vào listening/bank.json (bài có source:'' và tts:true; bài VOA giữ nguyên)
   Câu hỏi dùng `at:[i,j]` = số thứ tự dòng (từ 0) → tự tính from/to (giây) để nút "nghe lại đoạn này" chạy đúng.
   Dùng: node scripts/build-listening-tts.js [id ...]   (không có id = dựng tất cả) */
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const root = path.join(__dirname, '..'), srcDir = path.join(root, 'listening', 'src'), audioDir = path.join(root, 'listening', 'audio'), bankPath = path.join(root, 'listening', 'bank.json');
const only = process.argv.slice(2);
const RATE = 22050, GAP_LINE = 0.45, GAP_SPK = 0.8, LEAD = 0.5, TAIL = 0.6;

function readWav(file) { // PCM 16-bit mono
  const b = fs.readFileSync(file); let p = 12, data = null;
  while (p < b.length - 8) { const id = b.toString('ascii', p, p + 4), sz = b.readUInt32LE(p + 4); if (id === 'data') { data = b.subarray(p + 8, p + 8 + sz); break; } p += 8 + sz + (sz % 2); }
  if (!data) throw new Error('WAV không hợp lệ: ' + file); return data;
}
function wavFile(pcm) { const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40); return Buffer.concat([h, pcm]); }
const silence = (s) => Buffer.alloc(Math.round(s * RATE) * 2);

const bank = JSON.parse(fs.readFileSync(bankPath, 'utf8'));
let lessons = [];
for (const f of fs.readdirSync(srcDir).filter((x) => /^tts-.*\.js$/.test(x)).sort()) lessons = lessons.concat(require(path.join(srcDir, f)));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ewt-ls-'));
let built = 0;
for (const L of lessons) {
  if (only.length && !only.includes(L.id)) continue;
  const parts = [silence(LEAD)], times = []; let t = LEAD, prev = null;
  L.lines.forEach(([sp, text], i) => {
    const voice = L.speakers[sp]; if (!voice) throw new Error(L.id + ': không có giọng cho ' + sp);
    const f = path.join(tmp, L.id + '-' + i + '.wav');
    cp.execFileSync('say', ['-v', voice, '-r', String(L.rate || 160), '-o', f, '--data-format=LEI16@' + RATE, text]);
    const pcm = readWav(f), dur = pcm.length / 2 / RATE;
    if (i > 0) { const g = prev === sp ? GAP_LINE : GAP_SPK; parts.push(silence(g)); t += g; }
    times.push([+t.toFixed(2), +(t + dur).toFixed(2)]); parts.push(pcm); t += dur; prev = sp;
  });
  parts.push(silence(TAIL)); t += TAIL;
  const wav = path.join(tmp, L.id + '.wav'); fs.writeFileSync(wav, wavFile(Buffer.concat(parts)));
  cp.execFileSync('afconvert', [wav, path.join(audioDir, L.id + '.m4a'), '-f', 'm4af', '-d', 'aac', '-b', '32000', '-c', '1']);
  const questions = L.questions.map((q) => { const o = Object.assign({}, q); const [i, j] = o.at; delete o.at; o.from = +Math.max(0, times[i][0] - 1.2).toFixed(1); o.to = +Math.min(t, times[j === undefined ? i : j][1] + 1.2).toFixed(1); return o; });
  const entry = { id: L.id, level: L.level, title: L.title, source: '', audio: L.id + '.m4a', dur: Math.round(t), tts: true, transcript: L.lines.map(([sp, text]) => (L.dialogue ? L.names[sp] + ': ' : '') + text), questions };
  const k = bank.findIndex((b) => b.id === L.id); if (k >= 0) bank[k] = entry; else bank.push(entry);
  built++; console.log('✓', L.id, Math.round(t) + 's', questions.length + ' câu');
}
const order = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4 };
bank.sort((a, b) => (order[a.level] - order[b.level]));
fs.writeFileSync(bankPath, JSON.stringify(bank, null, 1));
console.log('Đã dựng', built, 'bài; tổng', bank.length);
