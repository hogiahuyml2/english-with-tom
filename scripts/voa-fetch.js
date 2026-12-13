#!/usr/bin/env node
/* Công cụ lấy bài VOA Learning English (phạm vi công cộng) để dựng bài Listening.
   node scripts/voa-fetch.js list <outfile.json>      → quét các chuyên mục, ghi tiêu đề/mp3/số từ
   node scripts/voa-fetch.js get <url> <id>           → tải mp3, đổi sang m4a (32k mono), in transcript JSON ra stdout (không ghi bank) */
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const UA = { 'user-agent': 'Mozilla/5.0' }, BASE = 'https://learningenglish.voanews.com';
const txt = (h) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&rsquo;/g, '’').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
async function get(u) { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(u + ' ' + r.status); return r; }
async function article(url) {
  const h = await (await get(url)).text();
  const mp3 = (h.match(/https:\/\/voa-audio\.voanews\.eu\/[^"'\s]+?\.mp3/) || [])[0];
  const title = txt((h.match(/<title>([^<]*)/) || [])[1] || '').replace(/\s*\|.*$/, '');
  const i = h.indexOf('class="wsw"'); const body = i < 0 ? '' : h.slice(i, h.indexOf('</article>', i) > 0 ? h.indexOf('</article>', i) : undefined);
  const paras = [...body.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => txt(m[1])).filter((t) => t && !/^(Words in This Story|Quiz|Related|Write to us|We want to hear)/i.test(t));
  return { url, title, mp3: mp3 && mp3.replace('_hq.mp3', '.mp3'), paras, words: paras.join(' ').split(/\s+/).length };
}
(async () => {
  const [cmd, a, b] = process.argv.slice(2);
  if (cmd === 'list') {
    const secs = [987, 5535, 4456, 7468, 955, 1579, 986, 1581, 3521, 952], links = new Set();
    for (const z of secs) { try { const h = await (await get(BASE + '/z/' + z)).text(); for (const m of h.matchAll(/href="(\/a\/[^"]+)"/g)) links.add(BASE + m[1]); } catch (e) { console.error('z' + z, e.message); } }
    const out = [];
    for (const u of links) { try { const x = await article(u); if (x.mp3 && x.words > 150) out.push({ ...x, paras: undefined, p: x.paras.length }); } catch (e) { console.error(u, e.message); } }
    fs.writeFileSync(a, JSON.stringify(out, null, 1)); console.log(out.length, 'bài có mp3');
  } else if (cmd === 'get') {
    const x = await article(a); if (!x.mp3) throw new Error('không có mp3');
    const tmp = path.join(os.tmpdir(), b + '.mp3'); fs.writeFileSync(tmp, Buffer.from(await (await get(x.mp3)).arrayBuffer()));
    const out = path.join(__dirname, '..', 'listening', 'audio', b + '.m4a');
    cp.execFileSync('afconvert', [tmp, out, '-f', 'm4af', '-d', 'aac', '-b', '32000', '-c', '1']);
    const info = cp.execFileSync('afinfo', [out]).toString(); const dur = +(info.match(/estimated duration: ([\d.]+)/) || [])[1];
    fs.unlinkSync(tmp); console.log(JSON.stringify({ id: b, title: x.title, source: a, audio: b + '.m4a', dur: Math.round(dur), transcript: x.paras }));
  }
})().catch((e) => { console.error(e); process.exit(1); });
