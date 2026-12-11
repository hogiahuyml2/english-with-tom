'use strict';
// ✍️ Viết lại sau khi được chấm: học sinh sửa bài thành bản mới, AI chấm lại và đối chiếu lỗi nào đã sửa.
// Bản viết lại để LUYỆN TẬP: lưu ở bảng riêng (writing_revisions), không tạo bài nộp mới nên không đụng sổ điểm, thống kê hay hạn nộp.
module.exports = function (app, { db, requireAuth, now, notifyUser, ai }) {
  db.exec(`CREATE TABLE IF NOT EXISTS writing_revisions (id INTEGER PRIMARY KEY AUTOINCREMENT, sub_id INTEGER NOT NULL, user_id INTEGER NOT NULL,
    essay TEXT NOT NULL, feedback TEXT NOT NULL, shared INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)`);
  db.exec('CREATE INDEX IF NOT EXISTS ix_wrev ON writing_revisions (sub_id, user_id)');

  const PER_SUB = 3, PER_DAY = 10, busy = new Set();
  const J = (s, d) => { try { return JSON.parse(s); } catch (_) { return d; } };
  const staff = (u) => u.role === 'teacher' || u.role === 'admin';
  const bad = (res, msg, code) => res.status(code || 400).json({ error: msg });

  // chỉ trả những phần giáo viên cho học sinh xem (bài chấm bằng AI tự luyện không có "visibility" → hiện đủ). Không bao giờ trả bài mẫu: viết lại là tự viết.
  function visible(fb) {
    if (!fb) return null;
    const v = fb.visibility, ok = (k) => !v || v[k] !== false;
    return {
      overall_score: ok('criteria') && fb.overall_score != null ? fb.overall_score : null, scale_label: fb.scale_label || '',
      criteria: ok('criteria') ? fb.criteria || [] : [], summary: ok('comment') ? fb.summary || '' : '',
      teacher_comment: ok('comment') ? fb.teacher_comment || '' : '', suggestions: ok('suggestions') ? fb.suggestions || [] : [],
      error_list: !v || v.error_list ? (fb.error_list || []).filter((e) => e && e.error) : [],
    };
  }
  const essayOf = (answers) => { const a = J(answers, null); return a && !Array.isArray(a) && typeof a.essay === 'string' ? a.essay : ''; };
  const norm = (s) => String(s || '').toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function checkFixed(errors, essay) {
    const t = norm(essay);
    return errors.filter((e) => e.severity !== 'improvement' && norm(e.error).length >= 3).map((e) => {
      const w = norm(e.error), re = new RegExp((/^[a-z0-9]/.test(w) ? '(^|[^a-z0-9])' : '') + esc(w) + (/[a-z0-9]$/.test(w) ? '($|[^a-z0-9])' : ''));
      return { error: e.error, correction: e.correction || '', still: re.test(t) };
    });
  }
  function load(req, res) {
    const sub = db.prepare('SELECT * FROM submissions WHERE id=?').get(Number(req.params.id));
    if (!sub || (sub.user_id !== req.user.id && !staff(req.user))) { bad(res, 'Không tìm thấy bài viết này.', 404); return null; }
    const ex = db.prepare('SELECT id,title,program,skill,content,image_url,is_private,created_by FROM exercises WHERE id=?').get(sub.exercise_id);
    if (!ex || ex.skill !== 'Writing') { bad(res, 'Chỉ viết lại được bài Writing.'); return null; }
    if (String(ex.content || '').indexOf('"_aptis') >= 0) { bad(res, 'Đề thi APTIS trọn bộ chưa hỗ trợ viết lại.'); return null; }
    if (sub.status !== 'graded') { bad(res, 'Bài này chưa được chấm xong — bạn chờ có kết quả rồi viết lại nhé.'); return null; }
    return { sub, ex };
  }
  const usedToday = (uid) => db.prepare('SELECT COUNT(*) c FROM writing_revisions WHERE user_id=? AND created_at>=?').get(uid, new Date(Date.now() - 86400000).toISOString().slice(0, 19).replace('T', ' ')).c;

  app.get('/api/revise/:id', requireAuth, (req, res) => {
    const x = load(req, res); if (!x) return;
    const { sub, ex } = x, base = visible(J(sub.feedback, null)) || visible({});
    const rows = db.prepare('SELECT * FROM writing_revisions WHERE sub_id=? AND user_id=? ORDER BY id').all(sub.id, sub.user_id);
    res.json({
      exercise: { id: ex.id, title: ex.title, program: ex.program, content: ex.content || '', image_url: ex.image_url || '' },
      base: { essay: essayOf(sub.answers), feedback: base, by: ex.is_private ? 'teacher' : 'ai', score: ex.is_private ? sub.score : null, max: ex.is_private ? sub.max_score : null, at: sub.submitted_at },
      revisions: rows.map((r) => { const fb = J(r.feedback, {}); return { id: r.id, essay: r.essay, at: r.created_at, shared: !!r.shared, feedback: visible(fb), fixed: checkFixed(base.error_list, r.essay) }; }),
      left: Math.max(0, Math.min(PER_SUB - rows.length, PER_DAY - usedToday(sub.user_id))), own: sub.user_id === req.user.id,
    });
  });

  app.post('/api/revise/:id', requireAuth, async (req, res) => {
    const x = load(req, res); if (!x) return;
    const { sub, ex } = x, uid = req.user.id;
    if (sub.user_id !== uid) return bad(res, 'Chỉ người viết bài mới viết lại được.', 403);
    const essay = String((req.body || {}).essay || '').trim();
    if (essay.split(/\s+/).filter(Boolean).length < 10) return bad(res, 'Bản viết lại còn ngắn quá (tối thiểu 10 từ).');
    if (essay.length > 8000) return bad(res, 'Bài dài quá 8000 ký tự.');
    const rows = db.prepare('SELECT essay FROM writing_revisions WHERE sub_id=? AND user_id=? ORDER BY id').all(sub.id, uid);
    const prev = rows.length ? rows[rows.length - 1].essay : essayOf(sub.answers);
    if (norm(prev) === norm(essay)) return bad(res, 'Bản này giống hệt bản trước — hãy sửa theo góp ý rồi nộp nhé.');
    if (rows.length >= PER_SUB) return bad(res, 'Mỗi bài viết lại tối đa ' + PER_SUB + ' lần.');
    if (usedToday(uid) >= PER_DAY) return bad(res, 'Hôm nay bạn đã dùng hết ' + PER_DAY + ' lượt viết lại.', 429);
    if (!ai.engineReady('gemini')) return bad(res, 'Hệ thống chấm tự động đang tạm nghỉ, bạn thử lại sau nhé. Bài của bạn vẫn còn trên máy.', 503);
    if (busy.has(uid)) return bad(res, 'Bài trước đang được chấm, bạn chờ một chút nhé.', 429);
    busy.add(uid);
    try {
      const full = db.prepare('SELECT * FROM exercises WHERE id=?').get(ex.id);
      const result = await ai.gradeWriting(full, essay, null, null, null, 'gemini');
      db.prepare('INSERT INTO writing_revisions (sub_id,user_id,essay,feedback,created_at) VALUES (?,?,?,?,?)').run(sub.id, uid, essay, JSON.stringify(result), now());
      res.json({ ok: true });
    } catch (e) {
      console.error('[revise]', e.message); bad(res, 'Chấm bài chưa thành công, bạn thử nộp lại nhé (bài vẫn còn trên máy).', 500);
    } finally { busy.delete(uid); }
  });

  // gửi bản viết lại cho thầy/cô xem (một lần mỗi bản)
  app.post('/api/revise/:id/share', requireAuth, (req, res) => {
    const x = load(req, res); if (!x) return;
    const { sub, ex } = x; if (sub.user_id !== req.user.id) return bad(res, 'Không có quyền.', 403);
    const r = db.prepare('SELECT id,shared FROM writing_revisions WHERE id=? AND sub_id=? AND user_id=?').get(Number((req.body || {}).rev), sub.id, req.user.id);
    if (!r) return bad(res, 'Không tìm thấy bản viết lại.', 404);
    if (r.shared) return res.json({ ok: true });
    const asg = ex.is_private ? db.prepare('SELECT assigned_by FROM assignments WHERE exercise_id=? AND student_email=? ORDER BY id DESC LIMIT 1').get(ex.id, req.user.email) : null;
    const teacher = asg ? asg.assigned_by : ex.created_by;
    if (!teacher) return bad(res, 'Bài này chưa có giáo viên phụ trách để gửi.');
    notifyUser(teacher, 'revision_shared', '✍️ ' + req.user.name + ' gửi bản viết lại: ' + ex.title, 'Mở để so sánh với bản đã chấm.', 'revise.html?sub=' + sub.id);
    db.prepare('UPDATE writing_revisions SET shared=1 WHERE id=?').run(r.id);
    res.json({ ok: true });
  });
};
