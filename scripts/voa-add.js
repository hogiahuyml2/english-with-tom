#!/usr/bin/env node
/* Thêm bài VOA Learning English vào listening/bank.json.
   Dùng:  node scripts/voa-add.js <thư-mục-chứa-json-từ voa-fetch.js get> <file-câu-hỏi.js>
   File câu hỏi xuất {id: {level, title, qs:[{type,q,why,at:[i,j],options?,answer}]}}; `at` = chỉ số đoạn đã làm sạch → tự tính from/to (giây, ước lượng theo độ dài chữ). */
const fs = require('fs'), path = require('path');
const bankPath = path.join(__dirname, '..', 'listening', 'bank.json'), bank = JSON.parse(fs.readFileSync(bankPath, 'utf8'));
const dir = process.argv[2], defs = require(path.resolve(process.argv[3]));
const clean = (x) => { let t = x.transcript.filter((p) => !/^No media source/.test(p)); const i = t.findIndex((p) => /^_{5,}/.test(p)); if (i >= 0) t = t.slice(0, i); return t.filter((p) => !/^(Share|Follow us|Print|See comments|This item is part of)$/.test(p)).map((p) => p.replace(/&#x27;/g, "'")); };
for (const id of Object.keys(defs)) {
  const d = defs[id], x = JSON.parse(fs.readFileSync(path.join(dir, id + '.json'), 'utf8')), t = clean(x);
  const total = t.reduce((a, p) => a + p.length + 20, 0); let acc = 0; const pos = t.map((p) => { const s = acc; acc += p.length + 20; return [s, acc]; });
  const sec = (v) => Math.round((0.5 + v / total * (x.dur - 1.5)) * 10) / 10;
  let seed = 7; for (const ch of id) seed = (seed * 31 + ch.charCodeAt(0)) % 9973;
  const shuffle = (q) => { if (q.type !== 'mcq') return q; const right = q.options[q.answer], o = q.options.slice(); for (let k = o.length - 1; k > 0; k--) { seed = (seed * 1103 + 12345) % 100003; const m = seed % (k + 1); [o[k], o[m]] = [o[m], o[k]]; } return { ...q, options: o, answer: o.indexOf(right) }; };
  const questions = d.qs.map((q0) => { const q = shuffle(q0), [i, j] = q.at, { at, ...r } = q; return { ...r, from: Math.max(0, sec(pos[i][0]) - 3), to: Math.min(x.dur, sec(pos[j][1]) + 3) }; });
  const L = { id, level: d.level, title: d.title, source: x.source, audio: x.audio, dur: x.dur, transcript: t, questions };
  const k = bank.findIndex((b) => b.id === id); if (k >= 0) bank[k] = L; else bank.push(L);
  console.log(id, d.level, x.dur + 's', questions.length + ' câu');
}
fs.writeFileSync(bankPath, JSON.stringify(bank, null, 1));
