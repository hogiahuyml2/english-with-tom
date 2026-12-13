// Lọc file vocab-seed*.js: bỏ dòng trùng từ (với DB cục bộ + các file seed khác) hoặc câu ví dụ không chứa từ khoá. Dùng: node scripts/vocab-filter.js vocab-seed4.js
const fs = require('fs'), cp = require('child_process'), path = require('path');
const file = path.resolve(process.argv[2]); let s = fs.readFileSync(file, 'utf8');
const db = path.join(__dirname, '..', 'data.db');
const have = new Set(cp.execSync('sqlite3 "' + db + '" "select lower(word) from vocab_words"').toString().split('\n'));
['vocab-seed.js', 'vocab-seed2.js', 'vocab-seed3.js'].forEach((f) => { const t = fs.readFileSync(path.join(__dirname, '..', f), 'utf8'); (t.match(/^[A-Za-z]+\|[^|\n]+\|([^|\n]+)\|/gm) || []).forEach((l) => have.add(l.split('|')[2].toLowerCase())); });
const seen = new Set(); let drop = [];
const out = s.split('\n').filter((l) => {
  const p = l.split('|'); if (p.length < 7 || !/^(KET|PET|FCE|IELTS)$/.test(p[0])) return true;
  const w = p[2].trim().toLowerCase();
  if (have.has(w) || seen.has(w)) { drop.push('trùng: ' + p[0] + ' ' + p[2]); return false; }
  if (!p[5].toLowerCase().includes(w)) { drop.push('ví dụ thiếu từ: ' + p[0] + ' ' + p[2]); return false; }
  seen.add(w); return true;
});
fs.writeFileSync(file, out.join('\n'));
console.log('đã bỏ', drop.length, 'dòng'); console.log(drop.join('\n'));
