/* Ngân Vương Class — Pro module: từ vựng mở rộng, ngân hàng câu hỏi, xếp lớp thích ứng,
   mục tiêu kỹ năng, ôn tập ngắt quãng, phát âm, chuỗi ngày, báo cáo phụ huynh, sao lưu,
   chấm IELTS ước tính, phiếu bài tập in. Chạy sau app.js. */
(function () {
  'use strict';
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const jsq = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const dayNum = s => Math.floor(new Date(s + 'T00:00:00').getTime() / 86400000);
  function rng(seed) { let x = 0; for (const ch of String(seed)) x = (x * 31 + ch.charCodeAt(0)) >>> 0; x = x || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  function shuffle(arr, r) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const isReview = u => /review|fun time/i.test(u.title) || /^REV/.test(u.code);

  // ---------------------------------------------------------------- 1. VOCAB
  if (window.NVC_VOCAB) {
    LEVELS_DATA.forEach(l => {
      const v = window.NVC_VOCAB[l.id]; if (!v) return;
      l.unitsDetailed.forEach((u, i) => { if (v[i] && v[i].length) u.vocab = v[i].map(a => ({ word: a[0], ipa: a[1], pos: a[2], vi: a[3], emoji: a[4], ex: a[5] })); });
    });
  }
  const TOTAL_CARDS = LEVELS_DATA.reduce((a, l) => a + l.unitsDetailed.reduce((b, u) => b + u.vocab.length, 0), 0);

  // ---------------------------------------------------------------- 4. SKILL OBJECTIVES
  const ACT = {
    primary: {
      listening: ['Nghe và chỉ tranh (Listen and point)', 'Bingo tranh từ vựng', 'Nghe và tô màu đúng tranh', 'Nghe và đánh số thứ tự tranh', 'Nghe giai điệu chant và vỗ tay theo nhịp'],
      speaking: ['Trò chơi "Simon says" kết hợp TPR', 'Hỏi – đáp theo cặp với thẻ tranh', 'Hát và diễn tả bằng động tác', 'Trò chơi "Đoán tranh bị che"', 'Đóng vai ngắn theo tình huống trong tranh'],
      reading: ['Nối từ với tranh', 'Đọc to theo nhóm và tìm thẻ chữ đúng', 'Trò chơi "Ghép kẹo chữ" thành từ', 'Đọc câu mẫu và giơ thẻ Đúng/Sai', 'Tìm từ trong bảng chữ (word search)'],
      writing: ['Tô chữ và viết lại từ khóa', 'Điền chữ cái còn thiếu', 'Viết từ dưới tranh', 'Hoàn thành câu theo mẫu bằng thẻ từ', 'Viết 1–2 câu về bản thân theo mẫu']
    },
    middle: {
      listening: ['Nghe hội thoại và điền thông tin vào bảng', 'Nghe chọn đáp án đúng (3 lựa chọn)', 'Nghe và sắp xếp ý theo thứ tự', 'Nghe chép chính tả câu chứa từ khóa', 'Nghe và xác định Đúng/Sai'],
      speaking: ['Thảo luận cặp đôi theo câu hỏi gợi ý', 'Phỏng vấn bạn cùng lớp và báo cáo', 'Thuyết trình 1 phút theo dàn ý', 'Đóng vai giải quyết tình huống', 'Trò chơi tranh luận nhanh Agree/Disagree'],
      reading: ['Đọc lướt tìm ý chính đoạn văn', 'Đọc hiểu trả lời câu hỏi Wh-', 'Đọc và chọn tiêu đề phù hợp', 'Điền từ vào đoạn văn (cloze)', 'Đọc và ghép câu hỏi với câu trả lời'],
      writing: ['Viết đoạn văn 60–80 từ theo dàn ý', 'Viết email ngắn cho bạn', 'Hoàn thành câu dùng cấu trúc trọng tâm', 'Viết lại câu không đổi nghĩa', 'Viết mô tả dựa trên tranh/bảng']
    },
    high: {
      listening: ['Nghe bài nói và ghi chú ý chính (note-taking)', 'Nghe chọn đáp án theo ngữ cảnh học thuật', 'Nghe hoàn thành tóm tắt', 'Nghe phân biệt quan điểm người nói', 'Nghe tin tức ngắn và trả lời câu hỏi'],
      speaking: ['Tranh biện nhóm theo chủ đề bài', 'Thuyết trình 2 phút có slide', 'Thảo luận giải pháp cho vấn đề xã hội', 'Phỏng vấn mô phỏng', 'Trình bày ưu – nhược điểm'],
      reading: ['Đọc hiểu văn bản 250–300 từ, câu hỏi suy luận', 'Đọc và xác định thái độ tác giả', 'Đọc hoàn thành sơ đồ ý', 'Đoán nghĩa từ theo ngữ cảnh', 'Đọc so sánh hai quan điểm'],
      writing: ['Viết đoạn nghị luận 150 từ', 'Viết thư/email trang trọng', 'Viết bài mô tả biểu đồ đơn giản', 'Viết đoạn văn nêu giải pháp', 'Viết lại câu dùng cấu trúc nâng cao']
    },
    ielts: {
      listening: ['Luyện dạng bài theo chuyên đề, phân tích bẫy (distractor)', 'Nghe – dự đoán đáp án trước khi nghe', 'Chép chính tả từ khóa và số liệu', 'Nghe đa giọng (Anh, Úc, Mỹ)'],
      speaking: ['Mô phỏng Part 1–3 có bấm giờ', 'Ghi âm, tự chấm theo 4 tiêu chí', 'Mở rộng câu trả lời bằng lý do và ví dụ', 'Luyện collocation theo chủ đề'],
      reading: ['Làm bài theo dạng câu hỏi, giới hạn thời gian', 'Phân tích paraphrase giữa câu hỏi và bài đọc', 'Ghi sổ lỗi sai (error log) sau mỗi bài', 'Luyện skim – scan 3 phút/đoạn'],
      writing: ['Lập dàn ý 5 phút trước khi viết', 'Viết bài theo đề và tự chấm bằng rubric', 'Sửa bài theo 4 tiêu chí TR/CC/LR/GRA', 'Nâng cấp từ vựng và cấu trúc câu']
    }
  };
  function stageOf(l) {
    if (l.stageGroup === 'ielts') return 'ielts';
    if (l.stageGroup === 'primary') return 'primary';
    const g = parseInt(String(l.id).replace('g', ''), 10);
    return g >= 10 ? 'high' : 'middle';
  }
  LEVELS_DATA.forEach(l => {
    const st = stageOf(l), pool = ACT[st];
    l.unitsDetailed.forEach((u, i) => {
      const r = rng(l.id + u.code), w = u.vocab.map(v => v.word);
      const pick = k => pool[k][Math.floor(r() * pool[k].length)];
      const few = shuffle(w, r).slice(0, 4).join(', ');
      const g = (u.grammar || '').replace(/\s+/g, ' ').slice(0, 140);
      const rev = isReview(u) ? 'Ôn tập tổng hợp: ' : '';
      u.skills = {
        listening: rev + pick('listening') + ' — tập trung từ: ' + few + (u.phonics ? '. Âm/nhịp trọng tâm: ' + u.phonics.slice(0, 80) : '') + '.',
        speaking: rev + pick('speaking') + ' — dùng mẫu: ' + g + '.',
        reading: rev + pick('reading') + ' — nhận diện ' + w.length + ' từ của bài (' + few + ').',
        writing: rev + pick('writing') + ' — vận dụng: ' + g + '.'
      };
    });
  });

  // ---------------------------------------------------------------- 2. QUESTION BANK
  // nhớ câu đã làm để tải lại trang không mất bài; đổi QV khi sửa từ vựng hoặc cách sinh câu hỏi
  const QV = 1, savedQuiz = LS.get('nvc_quiz', null);
  const quizCache = {}, quizTry = savedQuiz && savedQuiz.v === QV && savedQuiz.t || {};
  if (savedQuiz && savedQuiz.v === QV) Object.assign(state.quizSelections, savedQuiz.s);
  const saveQuiz = () => LS.set('nvc_quiz', { v: QV, t: quizTry, s: state.quizSelections });
  function clearQuiz(lv, ui) {
    const qk = lv + '_' + ui, k = lv + '_u' + ui + '_q'; quizTry[qk] = (quizTry[qk] || 0) + 1; delete quizCache[qk];
    Object.keys(state.quizSelections).forEach(x => { if (x.startsWith(k)) delete state.quizSelections[x]; }); saveQuiz();
  }
  function quizScore(l, ui) {
    const qs = getQuizForActiveUnit(l, ui); let done = 0, right = 0;
    qs.forEach((q, i) => { const c = state.quizSelections[l.id + '_u' + ui + '_q' + i]; if (c !== undefined) { done++; if (c === q.ans) right++; } });
    return { done, right, total: qs.length };
  }
  window.getQuizForActiveUnit = function (lvl, uIdx) {
    const key = lvl.id + '_' + uIdx;
    return quizCache[key] || (quizCache[key] = makeQuiz(lvl, uIdx, 'quiz' + key + (quizTry[key] || '')));
  };
  const wordRe = (w, f) => new RegExp('(^|[^A-Za-z])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z])', f || 'i');
  const blank = (ex, w, gap) => ex.replace(wordRe(w, 'gi'), (m, p) => p + gap);
  // hai câu sai trật tự từ, tạo bằng cách đảo cặp từ liền kề
  function wrongOrders(ex) {
    const m = ex.match(/^(.*?)([.!?]?)$/); const t = m[1].split(' ');
    if (t.length < 4 || t.length > 9 || /[,;:]/.test(m[1])) return null;
    const sw = i => { const a = t.slice(); [a[i], a[i + 1]] = [a[i + 1], a[i]]; return a.join(' ') + m[2]; };
    const o = [sw(1), sw(2)]; return new Set(o.concat(ex)).size === 3 ? o : null;
  }
  function makeQuiz(lvl, uIdx, seed) {
    const unit = lvl.unitsDetailed[uIdx] || lvl.unitsDetailed[0];
    const r = rng(seed);
    const vocab = unit.vocab.slice();
    const own = new Set(vocab.map(v => v.word.toLowerCase()));
    let pool = [];
    lvl.unitsDetailed.forEach(u => u.vocab.forEach(v => { if (!own.has(v.word.toLowerCase())) pool.push(v); }));
    if (pool.length < 6) LEVELS_DATA.forEach(l => l.unitsDetailed.forEach(u => u.vocab.forEach(v => { if (!own.has(v.word.toLowerCase())) pool.push(v); })));
    pool = shuffle(pool, r);
    let pi = 0;
    const parts = x => String(x).toLowerCase().replace(/\(.*?\)/g, '').split(/[,;\/]/).map(p => p.trim()).filter(Boolean);
    const distract = (n, field, avoid, pos) => { const tg = vocab.find(v => v[field] === avoid); const tp = tg ? parts(tg.vi) : [];
      const clash = v => tg && parts(v.vi).some(p => tp.some(q => p === q || p.includes(q) || q.includes(p))); const out = []; const seen = new Set([String(avoid).toLowerCase()]);
      const tryAdd = v => { const val = v[field]; if (out.length < n && !clash(v) && !seen.has(String(val).toLowerCase())) { seen.add(String(val).toLowerCase()); out.push(val); } };
      if (pos) { const same = pool.filter(v => v.pos === pos); const st = Math.floor(r() * Math.max(1, same.length)); for (let k = 0; k < same.length && out.length < n; k++) tryAdd(same[(st + k) % same.length]); }
      let guard = 0; while (out.length < n && guard++ < pool.length * 2) tryAdd(pool[pi++ % pool.length]); return out; };
    const make = (q, correct, wrongs, explain, word, extra) => {
      const opts = shuffle([correct].concat(wrongs), r);
      return Object.assign({ q, options: opts.map(esc), ans: opts.indexOf(correct), explain, word }, extra || {});
    };
    const qs = [];
    const order = shuffle(vocab, r);
    const pickW = i => order[i % order.length];
    const primary = lvl.stageGroup === 'primary';
    // A. nghĩa → từ (3)
    for (let i = 0; i < 3; i++) { const v = pickW(i); qs.push(make('Từ nào có nghĩa là <b>"' + esc(v.vi) + '"</b>' + (primary ? ' ' + esc(v.emoji) : '') + '?', v.word, distract(2, 'word', v.word, v.pos), '<b>' + esc(v.word) + '</b> ' + esc(v.ipa) + ' (' + esc(v.pos) + ') = ' + esc(v.vi) + '. Ví dụ: <i>' + esc(v.ex) + '</i>', v.word)); }
    // B. từ → nghĩa (2)
    for (let i = 3; i < 5; i++) { const v = pickW(i); qs.push(make('<b>"' + esc(v.word) + '"</b> ' + esc(v.ipa) + ' nghĩa là gì?', v.vi, distract(2, 'vi', v.vi, v.pos), '"' + esc(v.word) + '" nghĩa là <b>' + esc(v.vi) + '</b>. Các lựa chọn còn lại là nghĩa của từ khác trong chương trình.', v.word)); }
    // C. điền từ vào câu ví dụ (3)
    let c = 0;
    for (let i = 5; i < 5 + order.length && c < 3; i++) {
      const v = pickW(i); const ex = v.ex || '';
      if (!wordRe(v.word).test(ex)) continue;
      c++; qs.push(make('Điền từ có nghĩa <b>"' + esc(v.vi) + '"</b> vào câu: <i>"' + esc(blank(ex, v.word, '______')) + '"</i>', v.word, distract(2, 'word', v.word, v.pos), 'Câu đúng: <i>"' + esc(ex) + '"</i> — ' + esc(v.word) + ' = ' + esc(v.vi) + '.', v.word));
    }
    // D. nghe và chọn từ (2)
    for (let i = 8; i < 10; i++) { const v = pickW(i); qs.push(make('<button type="button" class="nvc-ear" onclick="event.stopPropagation();speakEnglish(\'' + esc(jsq(v.word)) + '\', ' + (primary ? 0.8 : 0.95) + ')">🔊 Nghe</button> Bấm nghe và chọn từ đúng:', v.word, distract(2, 'word', v.word, v.pos), 'Từ được đọc là <b>' + esc(v.word) + '</b> ' + esc(v.ipa) + ' (' + esc(v.vi) + ').', v.word)); }
    // G. trật tự từ (2)
    let g = 0;
    for (const v of shuffle(vocab, r)) { if (g >= 2) break; const bad = wrongOrders(v.ex || ''); if (!bad) continue; g++;
      qs.push(make('Câu nào viết <b>đúng thứ tự từ</b>?', v.ex, bad, 'Câu đúng: <i>"' + esc(v.ex) + '"</i>', v.word)); }
    // E. phiên âm (1)
    { const v = pickW(10); qs.push(make('Phiên âm <b>' + esc(v.ipa) + '</b> là của từ nào?', v.word, distract(2, 'word', v.word, v.pos), esc(v.ipa) + ' là cách đọc của <b>' + esc(v.word) + '</b>. Đọc to 3 lần để nhớ trọng âm.', v.word)); }
    // F. trọng tâm ngữ pháp của bài (1)
    { const others = shuffle(lvl.unitsDetailed.filter(u => u !== unit && u.grammar && u.grammar !== unit.grammar), r).slice(0, 2).map(u => u.grammar);
      if (others.length === 2 && unit.grammar) qs.push(make('Mẫu câu / trọng tâm nào thuộc bài <b>' + esc(unit.title) + '</b>?', unit.grammar, others, 'Trọng tâm của bài: <b>' + esc(unit.grammar) + '</b>. Ôn lại phần Ngữ pháp trong Giáo án.', null, { unitOnly: true })); }
    return qs;
  }
  const _renderQuizBlock = window.renderQuizBlock;
  window.renderQuizBlock = function (lvl, heading) {
    const html = _renderQuizBlock(lvl, heading);
    const qs = getQuizForActiveUnit(lvl, state.selectedUnitIndex), { done, right } = quizScore(lvl, state.selectedUnitIndex);
    const bar = '<div class="nvc-quizbar"><span>Đã làm <b>' + done + '/' + qs.length + '</b> • Đúng <b>' + right + '</b>' + (done === qs.length ? ' • ' + (right / qs.length >= 0.8 ? '🎉 Xuất sắc!' : '💪 Ôn lại các từ sai trong "Ôn hôm nay"') : '') + '</span><button type="button" onclick="NVC.resetQuiz()">↺ Làm lại</button></div>';
    return html.replace('<div class="space-y-4">', bar + '<div class="space-y-4">');
  };
  // chuyên đề IELTS trước đây không có câu đố từ vựng
  const _activity = window.renderStageActivityColumn, _ielts = window.renderIeltsProWorkspace;
  window.renderStageActivityColumn = (lvl, unit) => lvl.stageGroup === 'ielts' ? renderQuizBlock(lvl, '🧠 Câu đố từ vựng chuyên đề') : _activity(lvl, unit);
  window.renderIeltsProWorkspace = (lvl, unit) => _ielts(lvl, unit) + '<div id="activityColumn">' + renderStageActivityColumn(lvl, unit) + '</div>';
  const _answerQuiz = window.answerQuiz;
  window.answerQuiz = function (qIdx, oIdx) {
    const lvl = getCurrentLevel(); const q = getQuizForActiveUnit(lvl, state.selectedUnitIndex)[qIdx];
    const already = state.quizSelections[getUnitKey() + '_q' + qIdx] !== undefined;
    if (already) return; // chỉ tính lần chọn đầu tiên
    _answerQuiz(qIdx, oIdx);
    if (!already) {
      NVC.stats.quiz(oIdx === q.ans);
      if (q.word) { const v = getCurrentUnit(lvl).vocab.find(x => x.word === q.word); if (v) NVC.srs.grade(lvl.id, state.selectedUnitIndex, v, oIdx === q.ans ? 'good' : 'again', true); }
      saveQuiz(); hwRecord(lvl, state.selectedUnitIndex); NVC.streak.touch(); renderToday(); renderHw();
    }
  };

  // ---------------------------------------------------------------- 3. PLACEMENT (adaptive)
  const PB = {
    kids: { label: 'Bé Tiểu học (lớp 1–5)', start: 2, n: 8, tiers: [
      { id: 'g1', qs: [['🐱 Đây là con gì?', ['cat', 'dog', 'fish'], 0], ['LISTEN:ball|Nghe và chọn tranh đúng', ['⚽', '🍰', '📘'], 0], ['🍎 Đây là quả gì?', ['apple', 'banana', 'orange'], 0], ['Chữ cái đầu tiên của 🐶 <b>dog</b> là gì?', ['d', 'b', 'g'], 0]] },
      { id: 'g2', qs: [['LISTEN:kitten|Nghe và chọn từ đúng', ['kitten', 'kite', 'kitchen'], 0], ['Số 15 trong tiếng Anh là?', ['fifteen', 'fifty', 'five'], 0], ['🦓 Đây là con gì?', ['zebra', 'zoo', 'horse'], 0], ['I like ___ 🍕', ['pizza', 'pasta', 'popcorn'], 0]] },
      { id: 'g3', qs: [['What\'s your name? — ___', ['My name\'s Linh.', 'I\'m fine.', 'Yes, it is.'], 0], ['🔵 Màu này là?', ['blue', 'brown', 'black'], 0], ['How old are you? — ___', ['I\'m eight years old.', 'I\'m Nam.', 'It\'s red.'], 0], ['Is this your pen? — ___', ['Yes, it is.', 'Yes, I am.', 'No, he isn\'t.'], 0]] },
      { id: 'g4', qs: [['I get up ___ six o\'clock.', ['at', 'in', 'on'], 0], ['Where are you from? — I\'m from ___.', ['Japan', 'Japanese', 'Monday'], 0], ['She ___ play the guitar.', ['can', 'cans', 'is'], 0], ['My birthday is ___ May.', ['in', 'at', 'on'], 0]] },
      { id: 'g5', qs: [['I\'d like to be a ___ in the future.', ['pilot', 'pilots', 'flying'], 0], ['Where ___ you last weekend? — I was at the zoo.', ['were', 'was', 'are'], 0], ['You should ___ a doctor.', ['see', 'sees', 'seeing'], 0], ['How often do you go swimming? — ___', ['Twice a week.', 'At seven.', 'By bus.'], 0]] }
    ] },
    teen: { label: 'Học sinh THCS – THPT (lớp 6–12)', start: 3, n: 9, tiers: [
      { id: 'g6', qs: [['There ___ a sofa in the living room.', ['is', 'are', 'be', 'am'], 0], ['She is very ___. She often helps others.', ['kind', 'lazy', 'shy', 'noisy'], 0], ['We ___ go to school on Sundays.', ['don\'t', 'doesn\'t', 'aren\'t', 'isn\'t'], 0]] },
      { id: 'g7', qs: [['I enjoy ___ stamps.', ['collecting', 'collect', 'to collected', 'collects'], 0], ['How ___ sugar do we need?', ['much', 'many', 'long', 'often'], 0], ['Although it rained, we ___ the match.', ['enjoyed', 'enjoy', 'enjoying', 'have enjoy'], 0]] },
      { id: 'g8', qs: [['He is interested ___ making crafts.', ['in', 'on', 'at', 'with'], 0], ['If we ___ rubbish, the river will be cleaner.', ['reduce', 'reduced', 'will reduce', 'reducing'], 0], ['Peer ___ can make teenagers stressed.', ['pressure', 'press', 'pressing', 'pressed'], 0]] },
      { id: 'g9', qs: [['People ___ walk barefoot in the past.', ['used to', 'use to', 'are used to', 'using to'], 0], ['I wish I ___ more free time.', ['had', 'have', 'will have', 'having'], 0], ['This is the village ___ my grandparents live.', ['where', 'which', 'who', 'when'], 0]] },
      { id: 'g10', qs: [['Household chores ___ by everyone in my family.', ['are shared', 'share', 'are sharing', 'shared'], 0], ['If I were you, I ___ volunteer more.', ['would', 'will', 'am', 'can'], 0], ['The song ___ by millions of fans.', ['has been streamed', 'has streamed', 'is streaming', 'streams'], 0]] },
      { id: 'g11', qs: [['The tradition has been ___ from generation to generation.', ['passed down', 'passed up', 'passed off', 'passed out'], 0], ['___ the traffic was heavy, we arrived on time.', ['Although', 'Because', 'Despite', 'However'], 0], ['Not only ___ healthy, but it also saves money.', ['is cycling', 'cycling is', 'does cycling', 'cycling'], 0]] },
      { id: 'g12', qs: [['Many routine inquiries are now handled ___ by chatbots.', ['automatically', 'automatic', 'automation', 'automate'], 0], ['The more you read, ___ your vocabulary becomes.', ['the richer', 'richer', 'the richest', 'more rich'], 0], ['Unregulated urban expansion tends to ___ housing shortages.', ['exacerbate', 'alleviate', 'mitigate', 'resolve'], 0]] }
    ] },
    ielts: { label: 'Luyện thi IELTS', start: 1, n: 8, tiers: [
      { id: 'ielts_foundation', qs: [['Which word means "đọc lướt lấy ý chính"?', ['skim', 'scan', 'skip', 'scheme'], 0], ['The number of tourists ___ from 2 million to 5 million.', ['increased', 'increasing', 'was increase', 'increases to'], 0], ['Most people ___ that exercise is beneficial.', ['agree', 'agrees', 'agreeing', 'are agree'], 0], ['Could you ___ your surname, please?', ['spell', 'spelling', 'spelt', 'to spell'], 0]] },
      { id: 'ielts_intensive', qs: [['The benefits of remote work ___ its drawbacks.', ['outweigh', 'overweight', 'outwit', 'outrun'], 0], ['Text: "most students passed". Statement: "all students passed". Answer?', ['False', 'True', 'Not Given', 'Yes'], 0], ['Governments should take measures to ___ traffic congestion.', ['alleviate', 'aggravate', 'elevate', 'alienate'], 0], ['Which phrase is the most academic?', ['a significant proportion of', 'a lot of', 'lots of', 'loads of'], 0]] },
      { id: 'ielts_master', qs: [['Not only ___ the policy reduce emissions, but it also creates jobs.', ['does', 'is', 'has', 'do'], 0], ['Rarely ___ such a dramatic shift in public opinion.', ['has there been', 'there has been', 'there have been', 'has been there'], 0], ['The new findings ___ the hypothesis that sleep aids memory.', ['corroborate', 'collaborate', 'corrode', 'correspond'], 0], ['Which collocation is natural?', ['bear the brunt of', 'carry the brunt of', 'hold the brunt of', 'take the brunt on'], 0]] }
    ] }
  };
  const PSUM = {
    g1: 'Làm quen (Pre-A1): bắt đầu Lớp 1 với Phonics và từ vựng bằng tranh.', g2: 'Pre-A1: Lớp 2 — củng cố âm và từ vựng theo chủ đề.', g3: 'A1: Lớp 3 — mẫu câu giao tiếp cơ bản.', g4: 'A1: Lớp 4 — sinh hoạt hằng ngày, thì hiện tại.', g5: 'A1 (Bậc 1): Lớp 5 — quá khứ, tương lai, kể chuyện.',
    g6: 'A1–A2: Lớp 6 — nền tảng THCS.', g7: 'A2: Lớp 7 — mở rộng chủ đề, so sánh, liên từ.', g8: 'A2+: Lớp 8 — câu điều kiện, động từ chỉ sở thích.', g9: 'A2–B1: Lớp 9 — used to, wish, mệnh đề quan hệ, ôn vào 10.', g10: 'B1: Lớp 10 — bị động, câu điều kiện loại 2.', g11: 'B1: Lớp 11 — cấu trúc học thuật, đảo ngữ cơ bản.', g12: 'B1+: Lớp 12 — ôn thi tốt nghiệp, sẵn sàng IELTS.',
    ielts_foundation: 'IELTS 3.5 → 5.0: xây nền 4 kỹ năng.', ielts_intensive: 'IELTS 5.0 → 6.5: chiến lược theo dạng bài.', ielts_master: 'IELTS 6.5 → 7.5+: học thuật C1 và thi thử.'
  };
  const P = { branch: null, tier: 0, asked: 0, used: {}, log: [] };
  const pLeft = t => PB[P.branch].tiers[t].qs.length - (P.used[t] || 0);
  function pQuestion() {
    const t = PB[P.branch].tiers[P.tier]; const q = t.qs[P.used[P.tier] || 0]; P.used[P.tier] = (P.used[P.tier] || 0) + 1;
    const r = rng('p' + P.asked + P.tier); const opts = shuffle(q[1].map((o, i) => ({ o, ok: i === q[2] })), r);
    return { text: q[0], opts };
  }
  // dừng khi đủ câu, khi hết câu mới ở bậc này, hoặc khi kết quả ở bậc cao nhất/thấp nhất đã rõ
  function pDone() {
    const b = PB[P.branch], L = P.log, n = L.length; if (n >= b.n || pLeft(P.tier) <= 0) return true;
    if (n < 5) return false; const a = L[n - 1], c = L[n - 2]; const top = b.tiers.length - 1;
    return a.tier === c.tier && a.ok === c.ok && ((a.tier === top && a.ok) || (a.tier === 0 && !a.ok));
  }
  function pLevel() {
    const by = {}; P.log.forEach(x => { const o = by[x.tier] = by[x.tier] || { r: 0, n: 0 }; o.n++; if (x.ok) o.r++; });
    const t = Object.keys(by).map(Number).sort((a, b) => a - b); const pass = t.filter(k => by[k].r > 0 && by[k].r * 2 >= by[k].n);
    return pass.length ? pass[pass.length - 1] : t[0];
  }
  window.openPlacementModal = function () {
    const m = document.getElementById('placementModal'); m.classList.remove('hidden'); m.classList.add('flex');
    Object.assign(P, { branch: null, tier: 0, asked: 0, used: {}, log: [] });
    document.getElementById('placementBody').innerHTML = '<div class="nvc-p"><p class="nvc-muted">Chọn đối tượng để bài kiểm tra vừa sức (5–9 câu, câu sau khó hoặc dễ hơn tùy câu trước):</p>' +
      Object.keys(PB).map(k => '<button type="button" class="nvc-opt" onclick="NVC.pStart(\'' + k + '\')">' + esc(PB[k].label) + '</button>').join('') + '</div>';
  };
  function pRender() {
    const b = PB[P.branch];
    if (pDone()) return pResult();
    P.cur = pQuestion();
    let text = P.cur.text, listen = '';
    if (text.startsWith('LISTEN:')) { const [w, rest] = text.slice(7).split('|'); text = rest; listen = '<button type="button" class="nvc-ear" onclick="speakEnglish(\'' + esc(jsq(w)) + '\',0.8)">🔊 Nghe</button> '; setTimeout(() => speakEnglish(w, 0.8), 300); }
    const pct = Math.round(P.asked / b.n * 100);
    document.getElementById('placementBody').innerHTML = '<div class="nvc-p"><div class="nvc-row"><span>Câu ' + (P.asked + 1) + ' (tối đa ' + b.n + ')</span><span>' + pct + '%</span></div><div class="nvc-prog"><i style="width:' + pct + '%"></i></div>' +
      '<div class="nvc-q">' + listen + text + '</div><div class="nvc-grid">' + P.cur.opts.map((o, i) => '<button type="button" class="nvc-opt" onclick="NVC.pAnswer(' + i + ')">' + o.o + '</button>').join('') + '</div></div>';
  }
  function pResult() {
    const b = PB[P.branch];
    const rec = pLevel();
    const id = b.tiers[rec].id, right = P.log.filter(x => x.ok).length;
    LS.set('nvc_placement', { date: today(), branch: P.branch, level: id, right, total: P.log.length });
    NVC.badges.award('placement');
    playTone('success');
    const lvl = LEVELS_DATA.find(l => l.id === id);
    document.getElementById('placementBody').innerHTML = '<div class="nvc-p"><div class="nvc-big">🎯 Đề xuất: ' + esc(lvl ? lvl.shortName || lvl.title : id) + '</div><p>' + esc(PSUM[id] || '') + '</p><p class="nvc-muted">Đúng ' + right + '/' + P.log.length + ' câu. Lộ trình: ' + P.log.map(x => (x.ok ? '✓' : '✗')).join(' ') + '</p>' +
      '<div class="nvc-grid"><button type="button" class="nvc-btn" onclick="applyPlacementRecommendation(\'' + id + '\')">Học ngay cấp độ này</button><button type="button" class="nvc-opt" onclick="openPlacementModal()">Làm lại</button></div></div>';
  }

  // ---------------------------------------------------------------- 5a. VOICE
  let bestVoice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang));
    const rank = v => { const n = v.name; let s = 0; if (/natural|neural|online/i.test(n)) s += 50; if (/Google US English/i.test(n)) s += 45; if (/Samantha|Ava|Allison|Aria|Jenny|Libby|Sonia|Daniel/i.test(n)) s += 35; if (/Google UK English/i.test(n)) s += 30; if (/en-US/i.test(v.lang)) s += 5; if (/compact|espeak/i.test(n)) s -= 40; return s; };
    vs.sort((a, b) => rank(b) - rank(a)); bestVoice = vs[0] || null;
  }
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  window.speakEnglish = function (text, rate) {
    try {
      if (!('speechSynthesis' in window)) { showToast('Trình duyệt hiện tại không hỗ trợ đọc giọng nói.', '🔊'); return; }
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = bestVoice ? bestVoice.lang : 'en-US'; if (bestVoice) u.voice = bestVoice;
      const lvl = getCurrentLevel(); const slow = LS.get('nvc_slow', lvl.stageGroup === 'primary');
      u.rate = (rate || 1) * (slow ? 0.82 : 1);
      u.onstart = () => setVoiceWaveActive(true); u.onend = () => setVoiceWaveActive(false); u.onerror = () => setVoiceWaveActive(false);
      setVoiceWaveActive(true); clearTimeout(window._voiceWaveFallback);
      window._voiceWaveFallback = setTimeout(() => setVoiceWaveActive(false), Math.max(1600, text.length * 110));
      speechSynthesis.speak(u);
    } catch (e) { setVoiceWaveActive(false); }
  };

  // ---------------------------------------------------------------- 5b. SRS
  const INTERVALS = [0, 1, 3, 7, 14, 30];
  const srs = {
    all() { return LS.get('nvc_srs_v1', {}); },
    save(d) { LS.set('nvc_srs_v1', d); },
    key(lv, ui, w) { return lv + '|' + ui + '|' + w; },
    fresh(lv, ui) { const d = this.all(); const u = LEVELS_DATA.find(l => l.id === lv).unitsDetailed[ui]; return u.vocab.map(v => this.key(lv, ui, v.word)).filter(k => !d[k] || !d[k].seen); },
    grade(lv, ui, v, res, silent) { const d = this.all(); const k = this.key(lv, ui, v.word); const t = dayNum(today()); const it = d[k] || { box: 0, due: t, seen: 0, wrong: 0 };
      it.seen++; if (res === 'again') { it.box = 1; it.wrong++; it.due = t; } else { it.box = Math.min(5, it.box + 1); it.due = t + INTERVALS[it.box]; }
      d[k] = it; this.save(d); if (!silent) NVC.stats.reviewed(); },
    due() { const d = this.all(), t = dayNum(today()); return Object.keys(d).filter(k => d[k].seen > 0 && d[k].due <= t).sort((a, b) => d[a].box - d[b].box); },
    weak(n) { const d = this.all(); return Object.keys(d).filter(k => d[k].wrong > 0 && d[k].box < 3).sort((a, b) => d[b].wrong - d[a].wrong).slice(0, n || 10); },
    lookup(k) { const [lv, ui, w] = k.split('|'); const l = LEVELS_DATA.find(x => x.id === lv); if (!l) return null; const u = l.unitsDetailed[+ui]; const v = u && u.vocab.find(x => x.word === w); return v ? { lv, ui: +ui, v, unit: u, level: l } : null; }
  };

  // ---------------------------------------------------------------- 5c. STREAK, STATS, BADGES
  const streak = {
    get() { return LS.get('nvc_streak', { last: null, count: 0, best: 0, days: [] }); },
    touch() { const s = this.get(), t = today(); if (s.last === t) return s;
      if (s.last && dayNum(t) - dayNum(s.last) === 1) s.count++; else s.count = 1;
      s.last = t; s.best = Math.max(s.best, s.count); s.days = (s.days || []).concat(t).slice(-60); LS.set('nvc_streak', s);
      if (s.count >= 3) badges.award('streak3'); if (s.count >= 7) badges.award('streak7'); if (s.count >= 30) badges.award('streak30');
      renderChip(); return s; }
  };
  const stats = {
    get() { return LS.get('nvc_stats', { quizRight: 0, quizTotal: 0, reviewed: 0, pron: 0, pronGood: 0, log: {} }); },
    bump(f) { const s = this.get(); f(s); const t = today(); s.log[t] = s.log[t] || { q: 0, r: 0, p: 0 }; LS.set('nvc_stats', s); return s; },
    quiz(ok) { const s = this.bump(s => { s.quizTotal++; if (ok) s.quizRight++; const d = s.log[today()] = s.log[today()] || { q: 0, r: 0, p: 0 }; d.q++; }); if (s.quizRight >= 50) badges.award('quiz50'); },
    reviewed() { const s = this.bump(s => { s.reviewed++; const d = s.log[today()] = s.log[today()] || { q: 0, r: 0, p: 0 }; d.r++; }); if (s.reviewed >= 20) badges.award('review20'); if (s.reviewed >= 200) badges.award('review200'); },
    pron(good) { const s = this.bump(s => { s.pron++; if (good) s.pronGood++; const d = s.log[today()] = s.log[today()] || { q: 0, r: 0, p: 0 }; d.p++; }); if (s.pronGood >= 10) badges.award('pron10'); }
  };
  const BADGES = {
    exam8: ['🎓', 'Sẵn sàng đi thi', 'Thi thử đạt từ 8 điểm'],
    placement: ['🎯', 'Nhà thám hiểm', 'Hoàn thành bài kiểm tra xếp lớp'], streak3: ['🔥', 'Chăm chỉ 3 ngày', 'Học 3 ngày liên tiếp'], streak7: ['🏅', 'Tuần lễ vàng', 'Học 7 ngày liên tiếp'], streak30: ['👑', 'Kiên trì 30 ngày', 'Học 30 ngày liên tiếp'],
    quiz50: ['🧠', 'Đầu bảng đố vui', 'Trả lời đúng 50 câu'], review20: ['🔁', 'Ôn bài đều đặn', 'Ôn 20 thẻ từ'], review200: ['📚', 'Kho từ vựng', 'Ôn 200 thẻ từ'], pron10: ['🎤', 'Phát âm chuẩn', '10 lần phát âm đạt'], report: ['📊', 'Phụ huynh đồng hành', 'Xem báo cáo tiến độ'], worksheet: ['🖨️', 'Giáo viên tận tâm', 'In phiếu bài tập']
  };
  const badges = {
    get() { return LS.get('nvc_badges', {}); },
    award(id) { const b = this.get(); if (b[id]) return; b[id] = today(); LS.set('nvc_badges', b); const x = BADGES[id]; if (x && typeof showToast === 'function') setTimeout(() => showToast('Huy hiệu mới: ' + x[1] + '!', x[0]), 400); }
  };
  const _award = window.awardProgress;
  window.awardProgress = function (k, a) { _award(k, a); streak.touch(); };

  // ---------------------------------------------------------------- 5d. PRONUNCIATION
  function lev(a, b) { const m = a.length, n = b.length; const d = Array.from({ length: m + 1 }, (_, i) => [i].concat(Array(n).fill(0))); for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
  const normT = s => String(s).toLowerCase().replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
  function listen(target, cb) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { cb({ error: 'Trình duyệt này chưa hỗ trợ nhận dạng giọng nói. Bấm Ghi âm và nghe lại để tự so với mẫu.' }); return; }
    const rec = new SR(); rec.lang = 'en-US'; rec.interimResults = false; rec.maxAlternatives = 5;
    rec.onresult = e => { const alts = Array.from(e.results[0]).map(x => x.transcript); const t = normT(target);
      let best = 0, heard = alts[0]; alts.forEach(a => { const n = normT(a); const sc = n.includes(t) ? 1 : 1 - lev(n, t) / Math.max(n.length, t.length, 1); if (sc > best) { best = sc; heard = a; } });
      cb({ heard, score: Math.round(best * 100) }); };
    rec.onerror = e => cb({ error: e.error === 'not-allowed' ? 'Bạn cần cho phép dùng micro.' : 'Không nghe rõ, thử lại nhé.' });
    rec.start();
  }

  // ---------------------------------------------------------------- 6. IELTS SCORER (ước tính)
  const LINK = ['however', 'moreover', 'furthermore', 'in addition', 'therefore', 'consequently', 'nevertheless', 'although', 'whereas', 'while', 'despite', 'in contrast', 'on the other hand', 'for example', 'for instance', 'as a result', 'in conclusion', 'to sum up', 'firstly', 'secondly', 'finally', 'similarly', 'meanwhile', 'thus', 'hence', 'overall'];
  const AWL = 'analyse approach area assess assume authority available benefit concept consist constitute context contract create data define derive distribute economy environment establish estimate evident export factor finance formula function identify income indicate individual interpret involve issue labour legal legislate major method occur percent period policy principle proceed process require research respond role section sector significant similar source specific structure theory vary achieve acquire administrate affect appropriate aspect assist category chapter commission community complex compute conclude conduct consequent construct consume credit culture design distinct element equate evaluate feature final focus impact injure institute invest item journal maintain normal obtain participate perceive positive potential previous primary purchase range region regulate relevant reside resource restrict secure seek select site strategy survey text tradition transfer alternative circumstance comment compensate component consent considerable constant constrain contribute convene coordinate core corporate correspond criteria deduce demonstrate document dominate emphasis ensure exclude framework fund illustrate immigrate imply initial instance interact justify layer link locate maximise minor negate outcome partner philosophy physical proportion publish react register rely remove scheme sequence sex shift specify sufficient task technical technique technology valid volume'.split(' ');
  function scoreText(text, kind, minutes) {
    const words = (text.match(/[A-Za-z']+/g) || []); const wc = words.length;
    const sents = text.split(/[.!?]+\s/).filter(s => s.trim().length > 3); const sc = Math.max(1, sents.length);
    const paras = text.split(/\n\s*\n|\n/).filter(p => p.trim().length > 20).length;
    const low = text.toLowerCase(); const links = LINK.filter(l => low.includes(l));
    const lw = words.map(w => w.toLowerCase()); const uniq = new Set(lw.filter(w => w.length > 3)); const ttr = uniq.size / Math.max(1, lw.filter(w => w.length > 3).length);
    const acad = [...new Set(lw.filter(w => AWL.some(a => w.startsWith(a.slice(0, Math.max(5, a.length - 2))))))];
    const complexM = (low.match(/\b(which|who|whom|whose|that|although|whereas|unless|if|because|since|while|when)\b/g) || []).length;
    const avg = wc / sc; const freq = {}; lw.filter(w => w.length > 4).forEach(w => freq[w] = (freq[w] || 0) + 1);
    const rep = Object.entries(freq).filter(e => e[1] >= 4).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const errs = []; if (/\bi\b/.test(text)) errs.push('Viết hoa đại từ "I".'); if (/\ba [aeiou]/i.test(text)) errs.push('Kiểm tra mạo từ "a/an" trước nguyên âm.'); if (/ {2,}/.test(text)) errs.push('Có khoảng trắng thừa.');
    if (sents.some(s => /^[a-z]/.test(s.trim()))) errs.push('Có câu không viết hoa chữ đầu.'); if (/\b(gonna|wanna|kinda|stuff|things)\b/i.test(text)) errs.push('Tránh từ văn nói (gonna, stuff, things…).');
    const clamp = b => Math.max(3, Math.min(8.5, Math.round(b * 2) / 2));
    const out = { wc, sents: sc, paras, links, ttr, acad, complexM, avg, rep, errs };
    if (kind === 'speaking') {
      const wpm = minutes ? wc / minutes : null; out.wpm = wpm;
      out.FC = clamp(4 + (wpm ? Math.min(2, (wpm - 70) / 30) : 0.5) + Math.min(1.5, links.length * 0.3));
      out.LR = clamp(4 + Math.min(2, (ttr - 0.45) * 8) + Math.min(1.5, acad.length * 0.15));
      out.GRA = clamp(4 + Math.min(2, complexM * 0.25) - errs.length * 0.3 + (avg > 10 ? 0.5 : 0));
      out.P = null; out.overall = clamp((out.FC + out.LR + out.GRA) / 3);
    } else {
      const min = kind === 'task1' ? 150 : 250;
      out.TR = clamp(4 + (wc >= min ? 1.5 : -1 + wc / min) + (paras >= (kind === 'task1' ? 3 : 4) ? 1 : 0) + (kind === 'task1' ? (/overall|in general/i.test(text) ? 0.5 : -0.5) : (/(in my opinion|i believe|i agree|i disagree|this essay)/i.test(text) ? 0.5 : 0)));
      out.CC = clamp(4 + Math.min(2.5, links.length * 0.3) + (paras >= 3 ? 0.5 : -0.5) - (links.length > wc / 25 ? 1 : 0));
      out.LR = clamp(4 + Math.min(1.5, (ttr - 0.5) * 6) + Math.min(1.5, acad.length * 0.1) - rep.length * 0.25);
      out.GRA = clamp(4 + Math.min(2, complexM * 0.15) + (avg > 14 && avg < 30 ? 0.5 : 0) - errs.length * 0.4);
      if (wc < min * 0.6) { ['TR', 'CC', 'LR', 'GRA'].forEach(k => out[k] = Math.min(out[k], k === 'TR' ? 4.5 : 5.5)); }
      out.overall = clamp((out.TR + out.CC + out.LR + out.GRA) / 4);
    }
    return out;
  }
  function geminiPrompt(text, kind) {
    const task = kind === 'task1' ? 'IELTS Academic Writing Task 1' : kind === 'speaking' ? 'IELTS Speaking (bản chép lời)' : 'IELTS Writing Task 2';
    return 'Bạn là giám khảo IELTS. Hãy chấm bài ' + task + ' dưới đây theo band descriptors chính thức. Cho điểm từng tiêu chí (' + (kind === 'speaking' ? 'FC, LR, GRA, P' : 'TR, CC, LR, GRA') + '), điểm tổng, liệt kê 5 lỗi quan trọng nhất kèm câu sửa, và viết lại 1 đoạn mẫu nâng band. Giải thích bằng tiếng Việt.\n\n---\n' + text;
  }

  // ---------------------------------------------------------------- 6b. WORKSHEET
  function worksheet(lvl, uIdx) {
    const u = lvl.unitsDetailed[uIdx]; const r = rng('ws' + lvl.id + uIdx); const v = u.vocab.slice(0, 10);
    const primary = lvl.stageGroup === 'primary';
    const match = shuffle(v.slice(0, 6), r); const right = shuffle(match, rng('right' + lvl.id + uIdx));
    const blanks = v.filter(x => new RegExp('\\b' + x.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(x.ex)).slice(0, 6);
    const bank = shuffle(blanks.map(x => x.word), r);
    const html = '<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu bài tập — ' + esc(u.title) + '</title><style>' +
      'body{font-family:"Segoe UI",Arial,sans-serif;color:#1e293b;max-width:760px;margin:24px auto;padding:0 20px;font-size:15px}h1{font-size:20px;margin:0}h2{font-size:16px;margin:22px 0 8px;border-bottom:2px solid #fed7aa;padding-bottom:4px}' +
      '.top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #ea580c;padding-bottom:8px}.muted{color:#64748b;font-size:13px}.line{border-bottom:1px dashed #94a3b8;display:inline-block;min-width:160px}' +
      '.trace{font-size:34px;letter-spacing:3px;color:transparent;-webkit-text-stroke:1px #94a3b8;font-family:Arial,sans-serif;margin:4px 0 2px}.tr{display:grid;grid-template-columns:1fr 1fr;gap:6px 24px}' +
      '.mt{display:grid;grid-template-columns:1fr 60px 1fr;gap:10px;align-items:center}.mt div{padding:6px 10px;border:1px solid #e2e8f0;border-radius:8px}.bank{border:1px solid #fed7aa;background:#fff7ed;padding:8px 12px;border-radius:8px;margin-bottom:8px}' +
      'ol li{margin:8px 0}.ans{page-break-before:always}@media print{button{display:none}}</style></head><body>' +
      '<div class="top"><div><h1>Ngân Vương Class — Phiếu bài tập</h1><div class="muted">' + esc(lvl.shortName || lvl.title) + ' • ' + esc(u.code) + ': ' + esc(u.title) + '</div></div><div class="muted">Họ tên: <span class="line"></span><br>Ngày: <span class="line" style="min-width:100px"></span></div></div>' +
      '<button onclick="print()" style="margin:12px 0;padding:8px 16px;background:#ea580c;color:#fff;border:0;border-radius:99px;font-weight:600;cursor:pointer">🖨️ In phiếu</button>' +
      '<h2>A. ' + (primary ? 'Tô và viết lại từ' : 'Viết lại từ và nghĩa') + '</h2><div class="tr">' + v.slice(0, 8).map(x => '<div>' + (primary ? '<div class="trace">' + esc(x.word) + '</div>' : '<b>' + esc(x.word) + '</b> ' + esc(x.ipa) + '<br>') + '<span class="line" style="min-width:220px"></span> <span class="muted">' + esc(x.emoji) + ' ' + esc(x.vi) + '</span></div>').join('') + '</div>' +
      '<h2>B. Nối ' + (primary ? 'tranh' : 'từ') + ' với ' + (primary ? 'từ' : 'nghĩa') + '</h2><div class="mt">' + match.map((x, i) => '<div>' + (i + 1) + '. ' + (primary ? '<span style="font-size:26px">' + esc(x.emoji) + '</span>' : esc(x.word)) + '</div><div></div><div>' + String.fromCharCode(97 + i) + '. ' + esc(primary ? right[i].word : right[i].vi) + '</div>').join('') + '</div>' +
      (blanks.length ? '<h2>C. Điền từ vào chỗ trống</h2><div class="bank"><b>Từ gợi ý:</b> ' + bank.map(esc).join(' • ') + '</div><ol>' + blanks.map(x => '<li>' + esc(blank(x.ex, x.word, '__________')) + ' <span class="muted">(' + esc(x.vi) + ')</span></li>').join('') + '</ol>' : '') +
      '<h2>D. ' + (primary ? 'Viết 2 câu theo mẫu' : 'Vận dụng: viết 3 câu dùng cấu trúc của bài') + '</h2><p class="muted">Mẫu: ' + esc(u.grammar) + '</p><ol>' + Array(primary ? 2 : 3).fill('<li><span class="line" style="min-width:600px"></span></li>').join('') + '</ol>' +
      '<div class="ans"><h2>Đáp án (dành cho giáo viên/phụ huynh)</h2><p><b>B.</b> ' + match.map((x, i) => (i + 1) + '–' + String.fromCharCode(97 + right.indexOf(x))).join(', ') + '</p>' + (blanks.length ? '<p><b>C.</b> ' + blanks.map((x, i) => (i + 1) + '. ' + esc(x.word)).join(' • ') + '</p>' : '') + '</div></body></html>';
    const w = window.open('', '_blank'); if (!w) { showToast('Trình duyệt đã chặn cửa sổ mới. Cho phép pop-up rồi thử lại.', '⚠️'); return; }
    w.document.open(); w.document.write(html); w.document.close(); badges.award('worksheet');
  }

  // ---------------------------------------------------------------- 7. UI: PANEL
  const css = `
  .nvc-fab{position:fixed;left:16px;bottom:16px;z-index:45;display:flex;align-items:center;gap:8px;padding:11px 16px;border-radius:999px;border:0;background:var(--primary,#ea580c);color:#fff;font-weight:700;font-size:14px;box-shadow:0 8px 24px rgba(0,0,0,.18);cursor:pointer}
  .nvc-fab b{background:#fff;color:var(--primary,#ea580c);border-radius:999px;padding:0 7px;font-size:12px}
  .nvc-chip{display:inline-flex;align-items:center;gap:4px;padding:6px 12px;border-radius:999px;background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;font-weight:700;font-size:13px;cursor:pointer}
  .nvc-ov{position:fixed;inset:0;z-index:60;background:rgba(15,23,42,.55);display:flex;align-items:flex-start;justify-content:center;padding:4vh 12px;overflow:auto}
  .nvc-pn{background:var(--bg-card,#fff);color:var(--text-main,#1e293b);width:100%;max-width:820px;border-radius:24px;box-shadow:0 20px 60px rgba(0,0,0,.25);overflow:hidden}
  .nvc-hd{display:flex;justify-content:space-between;align-items:center;padding:16px 20px;border-bottom:1px solid var(--border-color,#fed7aa)}
  .nvc-hd h3{margin:0;font-size:18px;font-weight:800}.nvc-x{border:0;background:transparent;font-size:22px;cursor:pointer;color:inherit}
  .nvc-tabs{display:flex;gap:6px;flex-wrap:wrap;padding:10px 16px;border-bottom:1px solid var(--border-color,#fed7aa)}
  .nvc-tab{border:1px solid #e2e8f0;background:#fff;border-radius:999px;padding:7px 12px;font-size:13px;font-weight:600;cursor:pointer;color:#334155}
  .nvc-tab.on{background:var(--primary,#ea580c);border-color:var(--primary,#ea580c);color:#fff}
  .nvc-bd{padding:18px 20px;min-height:280px}.nvc-muted{color:#64748b;font-size:13px}
  .nvc-card{border:1px solid #e2e8f0;border-radius:18px;padding:18px;text-align:center;margin:10px 0}
  .nvc-word{font-size:34px;font-weight:800;margin:6px 0}.nvc-em{font-size:48px}
  .nvc-row{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;font-weight:700;color:#64748b}
  .nvc-btn{border:0;background:var(--primary,#ea580c);color:#fff;border-radius:999px;padding:10px 16px;font-weight:700;cursor:pointer;font-size:14px}
  .nvc-opt{display:block;width:100%;text-align:left;border:2px solid #e2e8f0;background:#fff;border-radius:16px;padding:12px 14px;font-weight:600;cursor:pointer;margin:6px 0;color:#1e293b;font-size:14px}
  .nvc-opt:hover{border-color:var(--primary,#ea580c)}
  .nvc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin-top:8px}
  .nvc-ear{border:1px solid #fed7aa;background:#fff7ed;color:#9a3412;border-radius:999px;padding:3px 10px;font-weight:700;cursor:pointer;font-size:13px;margin-right:6px}
  .nvc-prog{height:8px;background:#f1f5f9;border-radius:99px;overflow:hidden;margin:6px 0 12px}.nvc-prog i{display:block;height:100%;background:var(--primary,#ea580c)}
  .nvc-q{font-size:16px;font-weight:700;margin:8px 0}.nvc-big{font-size:20px;font-weight:800;margin-bottom:6px}.nvc-p p{margin:6px 0}
  .nvc-quizbar{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;padding:8px 12px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0}
  .nvc-quizbar button{border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:4px 10px;font-weight:600;cursor:pointer}
  .nvc-stat{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:8px 0}.nvc-stat div{background:#f8fafc;border-radius:14px;padding:12px}.nvc-stat b{display:block;font-size:22px}
  .nvc-badges{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.nvc-badge{border:1px solid #e2e8f0;border-radius:16px;padding:12px;text-align:center}.nvc-badge.off{opacity:.38;filter:grayscale(1)}.nvc-badge span{font-size:30px}
  .nvc-ta{width:100%;min-height:200px;border:1px solid #cbd5e1;border-radius:14px;padding:12px;font:inherit;font-size:14px;box-sizing:border-box}
  .nvc-sel{border:1px solid #cbd5e1;border-radius:10px;padding:8px;font:inherit;font-size:14px;background:#fff}
  .nvc-bars div{display:flex;align-items:center;gap:8px;margin:5px 0;font-size:13px}.nvc-bars i{display:block;height:10px;border-radius:9px;background:var(--primary,#ea580c)}
  .nvc-list li{margin:4px 0;font-size:14px}
  .nvc-pn{min-width:0}.nvc-grid .nvc-opt{margin:0}
  #uiModeBadge,#heroUiDesignTag{display:none!important}
  .nvc-today{display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center;background:var(--bg-card,#fff);border:1px solid var(--border-color,#fed7aa);border-radius:22px;padding:14px 18px;box-shadow:var(--card-shadow)}
  .nvc-ring{width:62px;height:62px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:14px;color:#1e293b}
  .nvc-ring span{width:48px;height:48px;border-radius:50%;background:#fff;display:grid;place-items:center}
  .nvc-today h2{margin:0;font-size:16px;font-weight:800;color:#1e293b;line-height:1.35}.nvc-today p{margin:2px 0 0;font-size:13px;color:#475569}
  .nvc-acts{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}.nvc-acts .nvc-opt{width:auto;margin:0;border-radius:999px;padding:9px 14px;font-size:13px}
  .nvc-lp{height:6px;border-radius:9px;background:#f1f5f9;overflow:hidden;margin-top:8px;max-width:360px}.nvc-lp i{display:block;height:100%;background:var(--primary,#ea580c)}
  .nvc-share{border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:7px 13px;font-weight:700;font-size:13px;cursor:pointer;color:#334155;margin-top:10px}
  .nvc-rev{border:1px solid #e2e8f0;border-radius:14px;padding:10px 12px;margin:8px 0;font-size:14px}
  .nvc-fab:focus-visible,.nvc-pn button:focus-visible,button:focus-visible,a:focus-visible{outline:3px solid #2563eb;outline-offset:2px}
  #nvcFind{display:none}
  #nvcHw{display:grid;gap:12px}.nvc-hw{background:var(--bg-card,#fff);color:#1e293b;border:2px solid var(--primary,#ea580c);border-radius:22px;padding:14px 18px}.nvc-hw.ok{border-color:#059669}.nvc-hw.late{border-color:#dc2626}
  .nvc-hw .nvc-row b{font-size:16px;color:#1e293b}.nvc-hw p{margin:6px 0 0;font-size:14px}.nvc-hwu{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:8px;margin-top:10px}
  .nvc-hwu .nvc-opt{margin:0}.nvc-hwu .nvc-opt span{display:block;font-weight:500}.nvc-hwf{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;margin-top:12px}.nvc-hwf:empty{display:none}
  .nvc-hwn{display:grid;gap:4px;font-size:13px;font-weight:600}.nvc-hwn .nvc-sel{font-size:16px;font-weight:500;width:100%}
  .nvc-pick{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:6px;max-height:300px;overflow:auto;margin:10px 0}.nvc-pick label{display:flex;gap:10px;align-items:center;border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;font-size:14px;cursor:pointer}
  .nvc-pick input{width:18px;height:18px;flex:none;accent-color:var(--primary,#ea580c)}
  @media (max-width:767px){
    #nvcFind{display:inline-flex}.nvc-fab span.t{display:none}body{padding-bottom:64px}
    header .max-w-7xl{padding-top:8px}#brandLogoBox{width:36px!important;height:36px!important;font-size:13px!important}
    #stageGroupTabs{margin-top:8px;gap:6px}#stageGroupTabs>button{padding:7px 10px}
    #rewardBadgeContainer,#nvcStreak,#openPlacementBtn{white-space:nowrap}#openPlacementBtn{padding:8px 11px}
    #openPlacementBtn span::first-letter{text-transform:uppercase}#openPlacementBtn span{display:inline-block}#openPlacementBtn .w{display:none!important}
    #openPlacementBtn svg,#openPlacementBtn i,#fxToggleBtn,#nvcStreak .t,#openPlacementBtn .w{display:none}
    #heroPillars{display:none!important}#heroIllustration{height:150px}#heroSection .h-52{height:150px}
    .nvc-today{grid-template-columns:auto 1fr;padding:12px 14px}.nvc-acts{grid-column:1/-1;justify-content:stretch}.nvc-acts .nvc-btn,.nvc-acts .nvc-opt{flex:1 1 auto;text-align:center;white-space:nowrap;padding:10px 10px;font-size:13px}
    .nvc-tabs{flex-wrap:nowrap;overflow-x:auto}.nvc-tab{white-space:nowrap;flex:none;padding:9px 13px}
    .text-\\[10px\\],.text-\\[11px\\]{font-size:12px!important}
  }
  @media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}`;

  let curTab = 'review', rv = null;
  function el(tag, attrs, html) { const e = document.createElement(tag); Object.assign(e, attrs || {}); if (html != null) e.innerHTML = html; return e; }
  function renderChip() {
    const s = streak.get(); let chip = document.getElementById('nvcStreak');
    const box = document.getElementById('rewardBadgeContainer');
    if (!chip && box && box.parentNode) { chip = el('button', { id: 'nvcStreak', type: 'button', className: 'nvc-chip', title: 'Chuỗi ngày học liên tiếp' }); chip.onclick = () => openPanel('badges'); box.parentNode.insertBefore(chip, box.nextSibling); }
    const alive = s.last && dayNum(today()) - dayNum(s.last) <= 1;
    if (chip) chip.innerHTML = '🔥 ' + (alive ? s.count : 0) + '<span class="t">&nbsp;ngày</span>';
    const fab = document.getElementById('nvcFab'); if (fab) fab.querySelector('b').textContent = srs.due().length;
  }
  function openPanel(tab) {
    curTab = tab || curTab; let ov = document.getElementById('nvcOv');
    if (!ov) { ov = el('div', { id: 'nvcOv', className: 'nvc-ov' }); ov.onclick = e => { if (e.target === ov) closePanel(); }; document.body.appendChild(ov); }
    const tabs = [['review', '🔁 Ôn hôm nay'], ['pron', '🎤 Phát âm'], ['exam', '⏱️ Thi thử'], ['assign', '📬 Cô giao bài'], ['badges', '🏅 Huy hiệu'], ['report', '📊 Báo cáo phụ huynh'], ['sheet', '🖨️ Phiếu bài tập'], ['ielts', '📝 Chấm IELTS'], ['backup', '💾 Sao lưu']];
    ov.innerHTML = '<div class="nvc-pn" role="dialog" aria-modal="true"><div class="nvc-hd"><h3>Góc luyện tập Ngân Vương</h3><button class="nvc-x" aria-label="Đóng" onclick="NVC.close()">×</button></div><div class="nvc-tabs">' +
      tabs.map(t => '<button type="button" class="nvc-tab' + (t[0] === curTab ? ' on' : '') + '" onclick="NVC.open(\'' + t[0] + '\')">' + t[1] + '</button>').join('') + '</div><div class="nvc-bd" id="nvcBd"></div></div>';
    ov.style.display = 'flex'; ({ review: tReview, pron: tPron, exam: tExam, assign: tAssign, badges: tBadges, report: tReport, sheet: tSheet, ielts: tIelts, backup: tBackup }[curTab])();
  }
  function closePanel() { const ov = document.getElementById('nvcOv'); if (!ov || ov.style.display === 'none') return; ov.style.display = 'none'; if (examOn()) showToast('Bài thi vẫn đang tính giờ. Bấm Góc luyện tập để làm tiếp.', '⏱️'); renderChip(); renderToday(); }
  const bd = () => document.getElementById('nvcBd');

  // ---- HÔM NAY, NHỚ BÀI ĐANG HỌC, LINK RIÊNG TỪNG BÀI
  const GOAL = 20; let ready = false;
  const lessonUrl = () => location.origin + location.pathname + '#' + state.currentLevelId + '/' + (state.selectedUnitIndex + 1);
  function remember() {
    if (!ready) return; const lv = state.currentLevelId, ui = state.selectedUnitIndex;
    LS.set('nvc_last', { lv, ui }); const h = '#' + lv + '/' + (ui + 1); if (location.hash !== h) history.replaceState(null, '', location.pathname + location.search + h);
    const strip = document.getElementById('levelSelectorStrip'), i = LEVELS_DATA.findIndex(l => l.id === lv), b = strip && strip.children[i];
    if (b) strip.scrollLeft = b.offsetLeft - strip.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2;
  }
  function goTo(lv, ui) {
    const l = LEVELS_DATA.find(x => x.id === lv); if (!l) return false;
    if (state.currentLevelId !== lv) selectLevel(lv); if (ui >= 0 && ui < l.unitsDetailed.length && ui !== state.selectedUnitIndex) selectUnitPill(ui); return true;
  }
  function fromHash() { const m = location.hash.match(/^#([a-z0-9_]+)\/(\d+)$/i); return m ? { lv: m[1], ui: +m[2] - 1 } : null; }
  function renderToday() {
    const box = document.getElementById('nvcToday'); if (!box || !ready) return;
    const x = stats.get().log[today()] || { q: 0, r: 0, p: 0 }, n = x.q + x.r + x.p, pct = Math.min(100, Math.round(n / GOAL * 100));
    const l = getCurrentLevel(), u = getCurrentUnit(l), due = srs.due().length, tot = l.unitsDetailed.length;
    const done = l.unitsDetailed.filter((_, i) => state.completedItems[l.id + '_u' + i + '_done']).length;
    box.innerHTML = '<div class="nvc-ring" style="background:conic-gradient(var(--primary,#ea580c) ' + pct + '%,#f1f5f9 0)"><span>' + (pct >= 100 ? '✓' : n + '/' + GOAL) + '</span></div>' +
      '<div style="min-width:0"><h2>' + esc(l.shortName) + ' • ' + esc(u.title) + '</h2><p>' + (pct >= 100 ? 'Đạt mục tiêu hôm nay.' : 'Mục tiêu hôm nay: ' + GOAL + ' lượt luyện.') + ' Đã luyện ' + done + '/' + tot + ' bài' + (due ? ', <b>' + due + ' từ cần ôn</b>' : '') + '.</p><div class="nvc-lp"><i style="width:' + Math.round(done / tot * 100) + '%"></i></div></div>' +
      '<div class="nvc-acts"><button type="button" class="nvc-btn" onclick="NVC.open(\'review\')">' + (due ? 'Ôn ' + due + ' từ' : 'Học từ mới') + '</button><button type="button" class="nvc-opt" onclick="NVC.toQuiz()">Làm câu đố</button><button type="button" class="nvc-opt" onclick="NVC.share()">Gửi bài này</button></div>';
  }

  // ---- CÔ GIAO BÀI QUA LINK (không cần máy chủ: đề nằm trong link, kết quả học sinh tự gửi lại)
  const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const dLabel = s => { const d = new Date(s + 'T00:00:00'); return WD[d.getDay()] + ' ' + String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'); };
  const validDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(new Date(s + 'T00:00:00'));
  const hwAll = () => LS.get('nvc_hw', []);
  const hwLevel = h => LEVELS_DATA.find(l => l.id === h.lv);
  function hwParse(hash) {
    if (!/^#giao=/.test(hash)) return null;
    const p = new URLSearchParams(hash.slice(1)), [lv, list] = (p.get('giao') || '').split(':'), l = LEVELS_DATA.find(x => x.id === lv); if (!l) return null;
    const us = [...new Set((list || '').split('.').map(n => parseInt(n, 10) - 1))].filter(i => l.unitsDetailed[i]).slice(0, 10); if (!us.length) return null;
    const due = validDay(p.get('han')) ? p.get('han') : '', note = (p.get('dan') || '').slice(0, 200);
    return { id: [lv, us.join('.'), due, note].join('|'), lv, us, due, note, res: {} };
  }
  function hwAccept(h) {
    const all = hwAll(); if (all.some(x => x.id === h.id)) return;
    h.us.forEach(ui => clearQuiz(h.lv, ui)); // bài giao mới thì làm lại từ đầu
    LS.set('nvc_hw', [h].concat(all).slice(0, 10));
  }
  // giữ kết quả tốt nhất trong các lần làm trọn bài
  function hwRecord(l, ui) {
    const sc = quizScore(l, ui); if (sc.done < sc.total) return; const all = hwAll(); let hit = false;
    all.forEach(h => { if (h.lv !== l.id || !h.us.includes(ui)) return; const o = h.res[ui]; if (!o || sc.right / sc.total > o.right / o.total) { h.res[ui] = { right: sc.right, total: sc.total }; h.sent = false; hit = true; } });
    if (hit) LS.set('nvc_hw', all);
  }
  const hwDone = h => h.us.every(ui => h.res[ui]);
  function renderHw() {
    const box = document.getElementById('nvcHw'); if (!box || !ready) return;
    const list = hwAll().filter(h => !h.hidden && hwLevel(h)); box.style.display = list.length ? '' : 'none';
    const old = document.getElementById('nvcHwName'), typing = old && document.activeElement === old, name = old ? old.value : LS.get('nvc_name', '');
    let named = false;
    box.innerHTML = list.map(h => {
      const l = hwLevel(h), all = hwDone(h), late = !all && h.due && h.due < today(), n = h.us.filter(ui => h.res[ui]).length;
      const field = all && !named ? (named = true, '<label class="nvc-hwn">Họ tên của em <input id="nvcHwName" class="nvc-sel" maxlength="60" autocomplete="name" value="' + esc(name) + '"></label>') : '';
      return '<div class="nvc-hw' + (all ? ' ok' : late ? ' late' : '') + '"><div class="nvc-row"><b>Bài cô Ngân giao • ' + esc(l.shortName) + '</b><span>' + (all ? 'Đã xong' : (late ? 'Quá hạn ' : h.due ? 'Hạn ' : '') + (h.due ? dLabel(h.due) + ' • ' : '') + n + '/' + h.us.length + ' bài') + '</span></div>' +
        (h.note ? '<p>' + esc(h.note) + '</p>' : '') + '<div class="nvc-hwu">' + h.us.map(ui => { const o = h.res[ui], sc = quizScore(l, ui);
          return '<button type="button" class="nvc-opt" onclick="NVC.hwGo(\'' + l.id + '\',' + ui + ')">' + (o ? '✅ ' : '') + esc(l.unitsDetailed[ui].title) + '<span class="nvc-muted">' + (o ? 'Đúng ' + o.right + '/' + o.total : sc.done ? 'Đang làm ' + sc.done + '/' + sc.total : sc.total + ' câu') + '</span></button>'; }).join('') + '</div>' +
        '<div class="nvc-hwf">' + field + (all ? '<button type="button" class="nvc-btn" onclick="NVC.hwSend(' + esc(JSON.stringify(h.id)) + ')">' + (h.sent ? 'Gửi lại kết quả' : 'Gửi kết quả cho cô') + '</button>' : '') + (all || late ? '<button type="button" class="nvc-share" style="margin:0" onclick="NVC.hwHide(' + esc(JSON.stringify(h.id)) + ')">Ẩn bài này</button>' : '') + '</div></div>';
    }).join('');
    if (typing) { const i = document.getElementById('nvcHwName'); if (i) i.focus(); }
  }
  function hwSend(id) {
    const all = hwAll(), h = all.find(x => x.id === id); if (!h) return; const inp = document.getElementById('nvcHwName'), name = (inp ? inp.value : LS.get('nvc_name', '')).trim();
    if (!name) { showToast('Em nhập họ tên trước khi gửi nhé.', '✍️'); if (inp) inp.focus(); return; }
    LS.set('nvc_name', name); const l = hwLevel(h), d = new Date(); let r = 0, t = 0;
    const lines = h.us.map(ui => { const o = h.res[ui]; r += o.right; t += o.total; return '- ' + l.unitsDetailed[ui].title + ': đúng ' + o.right + '/' + o.total; });
    const text = 'Em ' + name + ' nộp bài cô Ngân giao (' + l.shortName + (h.due ? ', hạn ' + dLabel(h.due) : '') + ')\n' + lines.join('\n') + '\nTổng: ' + Math.round(r / t * 100) + '%. Gửi lúc ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ' ' + dLabel(today()) + '.';
    sendText(text, 'Đã sao chép kết quả. Dán vào Zalo gửi cô nhé.', () => { h.sent = true; LS.set('nvc_hw', all); renderHw(); });
  }
  function sendText(text, msg, ok) {
    const done = () => { showToast(msg, '📋'); ok(); }, old = () => { fallbackCopy(text); done(); };
    const copy = () => { if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, old); else old(); };
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { navigator.share({ text }).then(ok, e => { if (e.name !== 'AbortError') copy(); }); return; }
    copy();
  }
  function tAssign() {
    const l = getCurrentLevel(), d = new Date(); d.setDate(d.getDate() + 3); const iso = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
    bd().innerHTML = '<p class="nvc-muted">Dành cho cô: chọn bài rồi gửi link vào nhóm Zalo. Học sinh bấm link là thấy bài phải làm, làm xong bấm gửi kết quả lại cho cô. Đang chọn bài của <b>' + esc(l.shortName) + '</b>, đổi lớp ở thanh trên cùng.</p>' +
      '<div class="nvc-pick" id="nvcAu">' + l.unitsDetailed.map((u, i) => '<label><input type="checkbox" value="' + i + '"' + (i === state.selectedUnitIndex ? ' checked' : '') + '> ' + esc(u.title) + '</label>').join('') + '</div>' +
      '<div class="nvc-hwf"><label class="nvc-hwn">Hạn nộp <input type="date" id="nvcAd" class="nvc-sel" min="' + today() + '" value="' + iso(d) + '"></label><label class="nvc-hwn" style="flex:1 1 240px">Lời dặn (không bắt buộc) <input id="nvcAn" class="nvc-sel" maxlength="200" placeholder="ví dụ: Ôn trước buổi học thứ Năm nhé"></label></div>' +
      '<button type="button" class="nvc-btn" style="margin-top:12px" onclick="NVC.assign()">Tạo và gửi link giao bài</button><div id="nvcAo"></div>' +
      '<p class="nvc-muted" style="margin-top:12px">Kết quả do học sinh tự gửi từ máy của mình, nên dùng để theo dõi việc luyện tập, không dùng thay điểm kiểm tra.</p>';
  }
  function assign() {
    const l = getCurrentLevel(), us = [...document.querySelectorAll('#nvcAu input:checked')].map(x => +x.value), due = document.getElementById('nvcAd').value, note = document.getElementById('nvcAn').value.trim();
    if (!us.length) { showToast('Cô chọn ít nhất một bài nhé.', '📬'); return; } if (us.length > 10) { showToast('Mỗi lần giao tối đa 10 bài.', '📬'); return; }
    if (due && due < today()) { showToast('Hạn nộp đã qua, cô chọn ngày khác nhé.', '📬'); return; }
    const url = location.origin + location.pathname + '#giao=' + l.id + ':' + us.map(i => i + 1).join('.') + (due ? '&han=' + due : '') + (note ? '&dan=' + encodeURIComponent(note) : '');
    const text = 'Bài tập tiếng Anh ' + l.shortName + (due ? ', hạn ' + dLabel(due) : '') + ':\n' + us.map(i => '- ' + l.unitsDetailed[i].title).join('\n') + (note ? '\n' + note : '') + '\nCác em bấm vào link để làm bài: ' + url;
    document.getElementById('nvcAo').innerHTML = '<p class="nvc-muted" style="margin:12px 0 4px">Tin nhắn gửi học sinh:</p><textarea class="nvc-ta" style="min-height:130px" readonly onfocus="this.select()">' + esc(text) + '</textarea>';
    sendText(text, 'Đã sao chép tin nhắn. Dán vào nhóm Zalo nhé.', () => {});
  }

  // ---- THI THỬ
  let ex = null; const semName = x => x === 'HK1' ? 'Học kỳ 1' : x === 'HK2' ? 'Học kỳ 2' : x;
  const examOn = () => !!(ex && !ex.over); // bài thi vẫn tính giờ khi đóng bảng, mở lại là làm tiếp
  function tExam() {
    if (ex && ex.over) return examResult(); if (ex) return examQ();
    const l = getCurrentLevel(), sems = [...new Set(l.unitsDetailed.map(u => u.semester))], h = LS.get('nvc_exams', []).filter(e => e.lv === l.id).slice(-5).reverse();
    bd().innerHTML = '<div class="nvc-big">Thi thử ' + esc(l.shortName) + '</div><p class="nvc-muted">20 câu trộn từ nhiều bài, làm trong 20 phút. Đáp án chỉ hiện sau khi nộp, từ làm sai được đưa vào phần ôn.</p><div class="nvc-grid">' +
      sems.concat(sems.length > 1 ? ['Cả chương trình'] : []).map(x => '<button type="button" class="nvc-opt" onclick="NVC.examStart(\'' + esc(jsq(x)) + '\')">' + esc(semName(x)) + '</button>').join('') + '</div>' +
      (h.length ? '<p class="nvc-muted" style="margin-top:14px">Các lần thi gần đây</p><ul class="nvc-list">' + h.map(e => '<li>' + esc(e.date) + ' • ' + esc(semName(e.sem)) + ': <b>' + e.score + '/10</b></li>').join('') + '</ul>' : '');
  }
  function examStart(sem) {
    const l = getCurrentLevel(), seed = 'ex' + Date.now(), r = rng(seed); let pool = [];
    l.unitsDetailed.forEach((u, i) => { if (u.semester !== sem && sem !== 'Cả chương trình') return; pool.push(shuffle(makeQuiz(l, i, seed + i).filter(q => !q.unitOnly).map(q => Object.assign({ ui: i }, q)), r)); });
    pool = shuffle(pool, r); const qs = [], seen = new Set();
    for (let k = 0; qs.length < 20 && k < 14; k++) for (const p of pool) { const q = p[k]; if (q && qs.length < 20 && !seen.has(q.word)) { seen.add(q.word); qs.push(q); } }
    ex = { l, sem, qs, a: Array(qs.length).fill(null), i: 0, end: Date.now() + 20 * 60000, over: false };
    ex.iv = setInterval(() => { const t = document.getElementById('nvcClock'); const left = Math.max(0, Math.round((ex.end - Date.now()) / 1000)); if (t) t.textContent = formatMMSS(left); if (!left) examEnd(); }, 500);
    examQ();
  }
  function examQ() {
    const q = ex.qs[ex.i], n = ex.qs.length, left = ex.a.filter(x => x === null).length;
    bd().innerHTML = '<div class="nvc-row"><span>Câu ' + (ex.i + 1) + '/' + n + '</span><span id="nvcClock" style="font-variant-numeric:tabular-nums">' + formatMMSS(Math.max(0, Math.round((ex.end - Date.now()) / 1000))) + '</span></div><div class="nvc-prog"><i style="width:' + Math.round((n - left) / n * 100) + '%"></i></div><div class="nvc-q">' + q.q + '</div>' +
      q.options.map((o, i) => '<button type="button" class="nvc-opt"' + (ex.a[ex.i] === i ? ' style="border-color:var(--primary,#ea580c);background:var(--primary-soft,#fff7ed)"' : '') + ' onclick="NVC.examPick(' + i + ')">' + o + '</button>').join('') +
      '<div class="nvc-row" style="margin-top:12px"><button type="button" class="nvc-opt" style="width:auto" onclick="NVC.examGo(-1)">Câu trước</button>' + (ex.i === n - 1 || !left ? '<button type="button" class="nvc-btn" onclick="NVC.examEnd()">Nộp bài' + (left ? ' (còn ' + left + ' câu trống)' : '') + '</button>' : '<button type="button" class="nvc-btn" onclick="NVC.examGo(1)">Câu sau</button>') + '</div>';
  }
  function examEnd() {
    if (!ex || ex.over) return; clearInterval(ex.iv); ex.iv = null; ex.over = true; ex.right = 0;
    ex.qs.forEach((q, i) => { const ok = ex.a[i] === q.ans; if (ok) ex.right++; if (ex.a[i] === null) return; stats.quiz(ok); const v = ex.l.unitsDetailed[q.ui].vocab.find(x => x.word === q.word); if (v) srs.grade(ex.l.id, q.ui, v, ok ? 'good' : 'again', true); });
    ex.score = Math.round(ex.right / ex.qs.length * 100) / 10; const h = LS.get('nvc_exams', []); h.push({ date: today(), lv: ex.l.id, sem: ex.sem, score: ex.score }); LS.set('nvc_exams', h.slice(-60));
    streak.touch(); if (ex.score >= 8) badges.award('exam8'); playTone('success'); const ov = document.getElementById('nvcOv'); if (ov && ov.style.display !== 'none') { if (curTab === 'exam') examResult(); } else showToast('Hết giờ thi thử: ' + ex.score + '/10. Mở tab Thi thử để xem lại.', '⏱️');
  }
  function examResult() {
    const bad = ex.qs.map((q, i) => ({ q, a: ex.a[i] })).filter(x => x.a !== x.q.ans);
    bd().innerHTML = '<div class="nvc-card"><div class="nvc-word">' + ex.score + '/10</div><p>Đúng ' + ex.right + '/' + ex.qs.length + ' câu • ' + esc(ex.l.shortName) + ' • ' + esc(semName(ex.sem)) + '</p><button type="button" class="nvc-btn" onclick="NVC.examNew()">Thi lại đề khác</button></div>' +
      (bad.length ? '<p class="nvc-muted">Câu cần xem lại:</p>' + bad.map(x => '<div class="nvc-rev"><b>' + x.q.q + '</b><br>' + (x.a === null ? '<span class="nvc-muted">Bỏ trống</span>' : '✗ ' + x.q.options[x.a]) + '<br>✓ ' + x.q.options[x.q.ans] + '<div class="nvc-muted">' + x.q.explain + '</div></div>').join('') : '<p>Không sai câu nào.</p>');
  }

  function tReview() {
    const due = srs.due(); if (!rv || rv.done || !rv.list.length) rv = { list: due.slice(0, 20), i: 0, show: false, done: false, ok: 0, n: 0 };
    if (!rv.list.length) { const nw = srs.fresh(state.currentLevelId, state.selectedUnitIndex).length, u = getCurrentUnit(getCurrentLevel());
      bd().innerHTML = '<div class="nvc-card"><div class="nvc-em">' + (nw ? '🌱' : '🎉') + '</div><div class="nvc-big">' + (nw ? 'Học ' + nw + ' từ mới của bài này' : 'Hôm nay đã ôn xong!') + '</div><p class="nvc-muted">' + esc(getCurrentLevel().shortName) + ' • ' + esc(u.title) + '</p>' + (nw ? '<button class="nvc-btn" onclick="NVC.learnNew()">Bắt đầu</button>' : '<button class="nvc-btn" onclick="NVC.nextUnit()">Sang bài tiếp theo</button>') + '<p class="nvc-muted" style="margin-top:12px">Từ đã học tự quay lại sau 1, 3, 7, 14 và 30 ngày. Từ làm sai quay lại ngay.</p><label class="nvc-muted"><input type="checkbox" ' + (LS.get('nvc_slow', getCurrentLevel().stageGroup === 'primary') ? 'checked' : '') + ' onchange="NVC.slow(this.checked)"> Đọc chậm cho bé</label></div>'; return; }
    if (rv.i >= rv.list.length) { rv.done = true; streak.touch(); bd().innerHTML = '<div class="nvc-card"><div class="nvc-em">⭐</div><div class="nvc-big">Xong ' + rv.n + ' thẻ!</div><p>Nhớ ngay ' + rv.ok + '/' + rv.n + ' thẻ. Hẹn gặp lại ngày mai nhé.</p><button class="nvc-btn" onclick="NVC.open(\'review\')">Tiếp tục</button></div>'; renderChip(); return; }
    const it = srs.lookup(rv.list[rv.i]); if (!it) { rv.i++; return tReview(); }
    const v = it.v;
    bd().innerHTML = '<div class="nvc-row"><span>Thẻ ' + (rv.i + 1) + '/' + rv.list.length + ' • ' + esc(it.level.shortName || '') + ' ' + esc(it.unit.code) + '</span><span>Còn ' + due.length + ' thẻ đến hạn</span></div><div class="nvc-prog"><i style="width:' + Math.round(rv.i / rv.list.length * 100) + '%"></i></div>' +
      '<div class="nvc-card"><div class="nvc-em">' + esc(v.emoji) + '</div><div class="nvc-word">' + esc(v.word) + '</div><div class="nvc-muted">' + esc(v.ipa) + ' • ' + esc(v.pos) + '</div>' +
      '<div style="margin:10px 0"><button class="nvc-ear" onclick="speakEnglish(\'' + esc(jsq(v.word)) + '\')">🔊 Nghe</button><button class="nvc-ear" onclick="NVC.say(\'' + esc(jsq(v.word)) + '\',\'nvcRvP\')">🎤 Đọc thử</button><span id="nvcRvP" class="nvc-muted"></span></div>' +
      (rv.show ? '<div class="nvc-big" style="font-size:18px">' + esc(v.vi) + '</div><p><i>' + esc(v.ex) + '</i></p><div class="nvc-grid"><button class="nvc-opt" onclick="NVC.rv(\'again\')">😕 Chưa nhớ</button><button class="nvc-btn" onclick="NVC.rv(\'good\')">😀 Nhớ rồi</button></div>'
        : '<button class="nvc-btn" onclick="NVC.rvShow()">Xem nghĩa</button>') + '</div>';
    if (!rv.show) setTimeout(() => speakEnglish(v.word), 200);
  }
  let pr = { i: 0 };
  function tPron() {
    const lvl = getCurrentLevel(), u = getCurrentUnit(lvl), v = u.vocab[pr.i % u.vocab.length];
    const st = stats.get();
    bd().innerHTML = '<p class="nvc-muted">Bài: <b>' + esc(u.code) + ' — ' + esc(u.title) + '</b>. Bấm 🔊 nghe mẫu, rồi 🎤 đọc to. Máy nào không chấm được thì dùng Ghi âm và nghe lại để tự so với mẫu.</p>' +
      '<div class="nvc-card"><div class="nvc-em">' + esc(v.emoji) + '</div><div class="nvc-word">' + esc(v.word) + '</div><div class="nvc-muted">' + esc(v.ipa) + ' — ' + esc(v.vi) + '</div><p><i>' + esc(v.ex) + '</i></p>' +
      '<div class="nvc-grid"><button class="nvc-opt" onclick="speakEnglish(\'' + esc(jsq(v.word)) + '\')">🔊 Nghe từ</button><button class="nvc-opt" onclick="speakEnglish(\'' + esc(jsq(v.ex)) + '\')">🔊 Nghe câu</button><button class="nvc-btn" onclick="NVC.say(\'' + esc(jsq(v.word)) + '\',\'nvcPr\')">🎤 Đọc từ</button><button class="nvc-btn" onclick="NVC.say(\'' + esc(jsq(v.ex)) + '\',\'nvcPr\')">🎤 Đọc câu</button><button class="nvc-opt" onclick="NVC.record(\'nvcPr\')">⏺️ Ghi âm và nghe lại</button></div>' +
      '<div id="nvcPr" class="nvc-big" style="margin-top:12px;font-size:16px"></div></div><div class="nvc-row"><button class="nvc-opt" style="width:auto" onclick="NVC.pr(-1)">← Từ trước</button><span>' + (pr.i % u.vocab.length + 1) + '/' + u.vocab.length + ' • Đạt ' + st.pronGood + '/' + st.pron + ' lần</span><button class="nvc-opt" style="width:auto" onclick="NVC.pr(1)">Từ sau →</button></div>';
  }
  function tBadges() {
    const b = badges.get(), s = streak.get();
    bd().innerHTML = '<div class="nvc-stat"><div>🔥 Chuỗi hiện tại<b>' + (s.last && dayNum(today()) - dayNum(s.last) <= 1 ? s.count : 0) + ' ngày</b></div><div>🏆 Kỷ lục<b>' + s.best + ' ngày</b></div><div>🏅 Huy hiệu<b>' + Object.keys(b).length + '/' + Object.keys(BADGES).length + '</b></div></div>' +
      '<div class="nvc-badges">' + Object.keys(BADGES).map(k => '<div class="nvc-badge' + (b[k] ? '' : ' off') + '"><span>' + BADGES[k][0] + '</span><div><b>' + BADGES[k][1] + '</b></div><div class="nvc-muted">' + BADGES[k][2] + (b[k] ? '<br>Đạt ' + b[k] : '') + '</div></div>').join('') + '</div>' +
      '<p class="nvc-muted" style="margin-top:12px">Mẹo: cài trang ra màn hình chính (Chia sẻ → Thêm vào MH chính) để mở học mỗi ngày như một app.</p>';
  }
  function reportData() {
    const st = stats.get(), s = streak.get(), d = srs.all(); const t = dayNum(today());
    const week = []; for (let i = 6; i >= 0; i--) { const dt = new Date(Date.now() - i * 86400000); const k = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0'); const x = st.log[k] || { q: 0, r: 0, p: 0 }; week.push({ k: k.slice(5), n: x.q + x.r + x.p }); }
    const keys = Object.keys(d).filter(k => d[k].seen > 0); const mastered = keys.filter(k => d[k].box >= 3).length;
    const weak = srs.weak(8).map(k => srs.lookup(k)).filter(Boolean);
    const pl = LS.get('nvc_placement', null);
    return { st, s, week, words: keys.length, mastered, weak, pl, acc: st.quizTotal ? Math.round(st.quizRight / st.quizTotal * 100) : 0, active: week.filter(w => w.n > 0).length, stars: state.starsEarned, xp: state.xpEarned };
  }
  function tReport() {
    badges.award('report'); const r = reportData(); const mx = Math.max(1, ...r.week.map(w => w.n));
    bd().innerHTML = '<div class="nvc-stat"><div>Ngày học tuần này<b>' + r.active + '/7</b></div><div>Độ chính xác câu đố<b>' + r.acc + '%</b></div><div>Từ đã luyện<b>' + r.words + '</b></div><div>Từ đã thuộc<b>' + r.mastered + '</b></div><div>⭐ Sao / ⚡ XP<b>' + r.stars + ' / ' + r.xp + '</b></div><div>🔥 Chuỗi ngày<b>' + r.s.count + '</b></div></div>' +
      '<p class="nvc-muted">Hoạt động 7 ngày gần nhất (câu đố + thẻ ôn + lượt phát âm):</p><div class="nvc-bars">' + r.week.map(w => '<div><span style="width:44px">' + w.k + '</span><i style="width:' + Math.round(w.n / mx * 70) + '%"></i><span>' + w.n + '</span></div>').join('') + '</div>' +
      '<p class="nvc-muted" style="margin-top:10px">Từ hay sai cần ôn thêm:</p><ul class="nvc-list">' + (r.weak.length ? r.weak.map(x => '<li>' + esc(x.v.emoji) + ' <b>' + esc(x.v.word) + '</b> — ' + esc(x.v.vi) + ' <span class="nvc-muted">(' + esc(x.level.shortName || '') + ' ' + esc(x.unit.code) + ')</span></li>').join('') : '<li class="nvc-muted">Chưa có từ sai — tuyệt vời!</li>') + '</ul>' +
      (LS.get('nvc_exams', []).length ? '<p class="nvc-muted">Thi thử gần nhất: ' + LS.get('nvc_exams', []).slice(-3).reverse().map(e => esc((LEVELS_DATA.find(l => l.id === e.lv) || {}).shortName || '') + ' ' + esc(semName(e.sem)) + ' <b>' + e.score + '/10</b>').join(', ') + '.</p>' : '') +
      (r.pl ? '<p class="nvc-muted">Kết quả xếp lớp gần nhất (' + r.pl.date + '): ' + esc(r.pl.level) + ' — đúng ' + r.pl.right + '/' + r.pl.total + '.</p>' : '') +
      '<div class="nvc-grid"><button class="nvc-btn" onclick="NVC.reportPng()">⬇️ Tải ảnh báo cáo (gửi Zalo)</button><button class="nvc-opt" onclick="NVC.open(\'review\')">Bắt đầu ôn các từ yếu</button></div>';
  }
  function reportPng() {
    const r = reportData(); const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d');
    g.fillStyle = '#fffbeb'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#ea580c'; g.fillRect(0, 0, c.width, 170);
    g.fillStyle = '#fff'; g.font = 'bold 54px Segoe UI, Arial'; g.fillText('Ngân Vương Class', 60, 90); g.font = '32px Segoe UI, Arial'; g.fillText('Báo cáo học tập tuần • ' + new Date().toLocaleDateString('vi-VN'), 60, 140);
    const box = (x, y, label, val) => { g.fillStyle = '#fff'; g.fillRect(x, y, 300, 150); g.strokeStyle = '#fed7aa'; g.lineWidth = 3; g.strokeRect(x, y, 300, 150); g.fillStyle = '#64748b'; g.font = '28px Segoe UI, Arial'; g.fillText(label, x + 24, y + 50); g.fillStyle = '#1e293b'; g.font = 'bold 56px Segoe UI, Arial'; g.fillText(String(val), x + 24, y + 120); };
    box(60, 220, 'Ngày học / 7', r.active); box(390, 220, 'Chính xác', r.acc + '%'); box(720, 220, 'Chuỗi ngày', r.s.count);
    box(60, 400, 'Từ đã luyện', r.words); box(390, 400, 'Từ đã thuộc', r.mastered); box(720, 400, 'Sao / XP', r.stars + '/' + r.xp);
    g.fillStyle = '#1e293b'; g.font = 'bold 34px Segoe UI, Arial'; g.fillText('Hoạt động 7 ngày', 60, 620); const mx = Math.max(1, ...r.week.map(w => w.n));
    r.week.forEach((w, i) => { const h = Math.round(w.n / mx * 200); g.fillStyle = '#ea580c'; g.fillRect(80 + i * 135, 860 - h, 80, h); g.fillStyle = '#64748b'; g.font = '24px Segoe UI, Arial'; g.fillText(w.k, 78 + i * 135, 900); g.fillText(String(w.n), 100 + i * 135, 850 - h); });
    g.fillStyle = '#1e293b'; g.font = 'bold 34px Segoe UI, Arial'; g.fillText('Từ cần ôn thêm', 60, 980); g.font = '30px Segoe UI, Arial';
    (r.weak.length ? r.weak.slice(0, 6) : []).forEach((x, i) => g.fillText('• ' + x.v.word + ' — ' + x.v.vi, 80, 1030 + i * 44));
    if (!r.weak.length) { g.fillStyle = '#64748b'; g.fillText('Chưa có từ sai — tuyệt vời!', 80, 1030); }
    g.fillStyle = '#94a3b8'; g.font = '24px Segoe UI, Arial'; g.fillText('tranhoangthongvn-tech.github.io/NganVuongClass', 60, 1310);
    const a = document.createElement('a'); a.download = 'bao-cao-ngan-vuong-' + today() + '.png'; a.href = c.toDataURL('image/png'); a.click();
  }
  function tSheet() {
    const lvl = getCurrentLevel();
    bd().innerHTML = '<p class="nvc-muted">Tạo phiếu bài tập in được (tô/viết từ, nối, điền từ, vận dụng) kèm đáp án ở trang cuối.</p><p><select id="nvcWsU" class="nvc-sel">' + lvl.unitsDetailed.map((u, i) => '<option value="' + i + '"' + (i === state.selectedUnitIndex ? ' selected' : '') + '>' + esc(u.code + ' — ' + u.title) + '</option>').join('') + '</select></p>' +
      '<button class="nvc-btn" onclick="NVC.ws()">🖨️ Mở phiếu để in</button><p class="nvc-muted" style="margin-top:10px">Đang ở: ' + esc(lvl.title) + '. Đổi lớp ở thanh trên cùng để in phiếu lớp khác.</p>';
  }
  function tIelts() {
    const drafts = state.writingDrafts[getUnitKey()] || '';
    bd().innerHTML = '<p class="nvc-muted">Dán bài viết (hoặc bấm 🎤 để nói rồi chấm bản chép lời Speaking). Đây là <b>ước tính tự động</b> dựa trên độ dài, liên kết, từ vựng học thuật và lỗi cơ bản — không thay thế giám khảo. Muốn chấm chi tiết, bấm "Chấm bằng Gemini".</p>' +
      '<p><select id="nvcK" class="nvc-sel"><option value="task2">Writing Task 2</option><option value="task1">Writing Task 1</option><option value="speaking">Speaking (chép lời)</option></select> <button class="nvc-ear" onclick="NVC.dictate()">🎤 Nói để chép lời</button> <span id="nvcDict" class="nvc-muted"></span></p>' +
      '<textarea id="nvcTa" class="nvc-ta" placeholder="Dán bài viết tiếng Anh vào đây…">' + esc(drafts) + '</textarea><div class="nvc-grid"><button class="nvc-btn" onclick="NVC.score()">📊 Chấm ước tính</button><button class="nvc-opt" onclick="NVC.gemini()">✨ Chấm bằng Gemini (sao chép đề + bài)</button></div><div id="nvcSc" style="margin-top:12px"></div>';
  }
  function tBackup() {
    bd().innerHTML = '<p>Tiến độ hiện lưu trên trình duyệt này. Sao lưu để chuyển sang máy khác (điện thoại ↔ máy tính) hoặc phòng khi xóa dữ liệu.</p><div class="nvc-grid"><button class="nvc-btn" onclick="NVC.exportP()">⬇️ Tải file sao lưu</button><label class="nvc-opt" style="text-align:center;cursor:pointer">⬆️ Khôi phục từ file<input type="file" accept="application/json,.json" style="display:none" onchange="NVC.importP(this.files[0])"></label></div>' +
      '<p class="nvc-muted" style="margin-top:12px">Đăng nhập Google để tự đồng bộ cần một máy chủ lưu trữ (ví dụ Firebase). Khi bạn tạo dự án Firebase, tính năng này có thể nối vào cùng dữ liệu trên.</p>';
  }

  // ---------------------------------------------------------------- 8. PUBLIC API
  window.NVC = { _ok: i => P.cur.opts[i] && P.cur.opts[i].ok,
    srs, streak, stats, badges, open: openPanel, close: closePanel,
    resetQuiz() { clearQuiz(state.currentLevelId, state.selectedUnitIndex); const lvl = getCurrentLevel(); document.getElementById('activityColumn').innerHTML = renderStageActivityColumn(lvl, getCurrentUnit(lvl)); refreshIcons(); renderHw(); },
    pStart(b) { P.branch = b; P.tier = PB[b].start; P.asked = 0; P.used = {}; P.log = []; pRender(); },
    pAnswer(i) { const ok = P.cur.opts[i].ok; playTone(ok ? 'success' : 'tap'); P.log.push({ tier: P.tier, ok }); P.asked++; const n = PB[P.branch].tiers.length; P.tier = ok ? Math.min(n - 1, P.tier + 1) : Math.max(0, P.tier - 1); pRender(); },
    rvShow() { rv.show = true; tReview(); },
    rv(res) { const it = srs.lookup(rv.list[rv.i]); if (it) srs.grade(it.lv, it.ui, it.v, res); const again = rv.list.indexOf(rv.list[rv.i]) < rv.i; if (!again) { rv.n++; if (res === 'good') rv.ok++; } if (res === 'again') rv.list.push(rv.list[rv.i]); playTone(res === 'good' ? 'success' : 'tap'); rv.i++; rv.show = false; tReview(); },
    learnNew() { rv = { list: srs.fresh(state.currentLevelId, state.selectedUnitIndex), i: 0, show: false, done: false, ok: 0, n: 0 }; tReview(); },
    nextUnit() { closePanel(); stepUnit(1); },
    slow(v) { LS.set('nvc_slow', !!v); },
    say(target, outId) { const o = document.getElementById(outId); if (o) o.textContent = '🎙️ Đang nghe…'; listen(target, res => { const o2 = document.getElementById(outId); if (!o2) return; if (res.error) { o2.textContent = res.error; return; } const good = res.score >= 75; stats.pron(good); streak.touch(); playTone(good ? 'success' : 'tap'); o2.innerHTML = (good ? '✅ ' : '🔁 ') + res.score + '% — máy nghe: "' + esc(res.heard) + '"' + (good ? '' : ' • Nghe mẫu và thử lại nhé!'); }); },
    assign, hwSend, hwHide(id) { const all = hwAll(), h = all.find(x => x.id === id); if (h) { h.hidden = true; LS.set('nvc_hw', all); renderHw(); } },
    hwGo(lv, ui) { goTo(lv, ui); this.toQuiz(); },
    examStart, examEnd, examNew() { ex = null; tExam(); }, examPick(i) { ex.a[ex.i] = i; if (ex.i < ex.qs.length - 1) ex.i++; examQ(); }, examGo(d) { ex.i = Math.max(0, Math.min(ex.qs.length - 1, ex.i + d)); examQ(); },
    toQuiz() { if (state.activeWorkspaceTab !== 'learn') switchWorkspaceTab('learn'); const q = document.querySelector('.nvc-quizbar'); if (q) q.parentNode.scrollIntoView({ behavior: 'smooth', block: 'start' }); else openPanel('exam'); },
    share() { const u = getCurrentUnit(getCurrentLevel()), url = lessonUrl(), title = 'Ngân Vương Class: ' + getCurrentLevel().shortName + ' ' + u.title;
      if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({ title, text: title, url }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => showToast('Đã sao chép link bài học', '🔗'), () => showToast(url, '🔗')); else showToast(url, '🔗'); },
    record(outId) { const o = document.getElementById(outId); if (NVC._rec) { NVC._rec.stop(); return; }
      if (!navigator.mediaDevices || !window.MediaRecorder) { o.textContent = 'Thiết bị này không ghi âm được.'; return; }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(st => { const mr = new MediaRecorder(st), ch = []; NVC._rec = mr; mr.ondataavailable = e => ch.push(e.data);
        mr.onstop = () => { NVC._rec = null; st.getTracks().forEach(t => t.stop()); const o2 = document.getElementById(outId); if (!o2) return; o2.innerHTML = 'Nghe lại giọng của em: '; const a = el('audio', { controls: true, src: URL.createObjectURL(new Blob(ch, { type: mr.mimeType })) }); a.style.cssText = 'width:100%;margin-top:6px'; o2.appendChild(a); };
        mr.start(); setTimeout(() => { if (mr.state === 'recording') mr.stop(); }, 8000); o.textContent = 'Đang ghi âm, bấm lần nữa để dừng.'; }, () => { o.textContent = 'Bạn cần cho phép dùng micro.'; }); },
    pr(d) { pr.i = Math.max(0, pr.i + d); tPron(); },
    reportPng, ws() { worksheet(getCurrentLevel(), +document.getElementById('nvcWsU').value); },
    score() { const k = document.getElementById('nvcK').value, t = document.getElementById('nvcTa').value.trim(); const out = document.getElementById('nvcSc'); if (t.split(/\s+/).length < 20) { out.innerHTML = '<p style="color:#b91c1c">Bài quá ngắn để chấm (cần ít nhất 20 từ).</p>'; return; }
      const r = scoreText(t, k, NVC._dictMin); const crit = k === 'speaking' ? [['FC', 'Fluency & Coherence'], ['LR', 'Lexical Resource'], ['GRA', 'Grammar Range & Accuracy']] : [['TR', k === 'task1' ? 'Task Achievement' : 'Task Response'], ['CC', 'Coherence & Cohesion'], ['LR', 'Lexical Resource'], ['GRA', 'Grammar Range & Accuracy']];
      out.innerHTML = '<div class="nvc-stat"><div>Band ước tính<b>' + r.overall + '</b></div>' + crit.map(c => '<div>' + c[1] + '<b>' + r[c[0]] + '</b></div>').join('') + '</div><ul class="nvc-list"><li>Số từ: <b>' + r.wc + '</b>' + (k === 'task1' && r.wc < 150 ? ' (thiếu, cần ≥150)' : k === 'task2' && r.wc < 250 ? ' (thiếu, cần ≥250)' : '') + (r.wpm ? ' • Tốc độ nói ~' + Math.round(r.wpm) + ' từ/phút' : '') + ' • Câu: ' + r.sents + ' • Đoạn: ' + r.paras + '</li><li>Từ nối đã dùng (' + r.links.length + '): ' + (r.links.join(', ') || '—') + '</li><li>Từ học thuật (' + r.acad.length + '): ' + (r.acad.slice(0, 15).join(', ') || '—') + '</li>' +
        (r.rep.length ? '<li>Lặp từ nhiều: ' + r.rep.map(x => x[0] + ' ×' + x[1]).join(', ') + ' → dùng từ đồng nghĩa.</li>' : '') + (r.errs.length ? '<li>Lỗi cần sửa: ' + r.errs.join(' ') + '</li>' : '') + '</ul>'; },
    gemini() { const t = document.getElementById('nvcTa').value.trim(); const k = document.getElementById('nvcK').value; const p = geminiPrompt(t, k); const done = () => { showToast('Đã sao chép đề chấm. Dán vào Gemini nhé!', '✨'); window.open('https://gemini.google.com/app', '_blank'); };
      if (navigator.clipboard) navigator.clipboard.writeText(p).then(done, () => { fallbackCopy(p); done(); }); else { fallbackCopy(p); done(); } },
    dictate() { const SR = window.SpeechRecognition || window.webkitSpeechRecognition; const o = document.getElementById('nvcDict'); if (!SR) { o.textContent = 'Trình duyệt chưa hỗ trợ nhận dạng giọng nói.'; return; }
      const rec = new SR(); rec.lang = 'en-US'; rec.continuous = true; rec.interimResults = false; const t0 = Date.now(); const ta = document.getElementById('nvcTa'); document.getElementById('nvcK').value = 'speaking'; ta.value = '';
      rec.onresult = e => { ta.value = Array.from(e.results).map(x => x[0].transcript).join(' '); }; rec.onend = () => { NVC._dictMin = (Date.now() - t0) / 60000; o.textContent = 'Đã dừng (' + Math.round((Date.now() - t0) / 1000) + ' giây). Bấm Chấm ước tính.'; };
      o.innerHTML = '🎙️ Đang ghi… <button class="nvc-ear" id="nvcStop">Dừng</button>'; document.getElementById('nvcStop').onclick = () => rec.stop(); rec.start(); },
    exportP() { const data = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^(nvc_|edumorph_)/.test(k)) data[k] = localStorage.getItem(k); }
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'NganVuongClass', date: today(), data }, null, 1)], { type: 'application/json' })); a.download = 'ngan-vuong-sao-luu-' + today() + '.json'; a.click(); },
    importP(f) { if (!f) return; const r = new FileReader(); r.onload = () => { try { const j = JSON.parse(r.result); if (j.app !== 'NganVuongClass' || !j.data) throw 0; Object.keys(j.data).forEach(k => { if (/^(nvc_|edumorph_)/.test(k)) localStorage.setItem(k, j.data[k]); }); showToast('Đã khôi phục tiến độ. Đang tải lại…', '💾'); setTimeout(() => location.reload(), 900); } catch (e) { showToast('File sao lưu không hợp lệ.', '⚠️'); } }; r.readAsText(f); }
  };

  // ---------------------------------------------------------------- 9. BOOT
  const _raw = window.renderActiveWorkspace;
  function needChart() { if (window.Chart || needChart.p) return; needChart.p = true; const s = el('script', { src: 'lib/chart.js?v=3' }); s.onload = () => { if (state.activeWorkspaceTab === 'roadmap') renderRoadmapWorkspace(); }; document.head.appendChild(s); }
  window.renderActiveWorkspace = function () { if (state.activeWorkspaceTab === 'roadmap') needChart(); const r = _raw.apply(this, arguments); try { remember(); renderChip(); renderToday(); } catch (e) {} return r; };
  function boot() {
    document.head.appendChild(el('style', {}, css));
    const fab = el('button', { id: 'nvcFab', type: 'button', className: 'nvc-fab' }, '🧰 <span class="t">Góc luyện tập</span> <b>0</b>'); fab.onclick = () => openPanel(examOn() ? 'exam' : 'review'); document.body.appendChild(fab);
    renderChip();
    const main = document.querySelector('main'); if (main) main.insertBefore(el('section', { id: 'nvcToday', className: 'nvc-today' }), main.firstChild);
    if (main) { const hw = el('section', { id: 'nvcHw' }); hw.style.display = 'none'; hw.setAttribute('aria-label', 'Bài cô giao'); main.insertBefore(hw, main.firstChild); }
    const snd = document.getElementById('soundToggleBtn'); snd.setAttribute('aria-label', 'Bật hoặc tắt âm thanh'); document.getElementById('fxToggleBtn').setAttribute('aria-label', 'Bật hoặc tắt hiệu ứng');
    const fd = el('button', { id: 'nvcFind', type: 'button', className: snd.className, title: 'Tìm bài' }, '<i data-lucide="search" class="w-4 h-4"></i>'); fd.setAttribute('aria-label', 'Tìm bài'); fd.onclick = () => openCommandPalette(); snd.parentNode.insertBefore(fd, snd);
    // khi cuộn chỉ giữ lại thanh chọn lớp, phần đầu trang trôi lên
    const hd = document.querySelector('header'), strip = document.getElementById('levelSelectorStrip');
    const pin = () => { hd.style.top = -Math.max(0, strip.getBoundingClientRect().top - hd.getBoundingClientRect().top - 8) + 'px'; };
    if (window.ResizeObserver) new ResizeObserver(pin).observe(hd); pin(); document.documentElement.style.scrollPaddingTop = '64px';
    document.querySelector('#openPlacementBtn span').innerHTML = '<span class="w">Kiểm tra </span>xếp lớp';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) state.visualFxEnabled = false;
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = walk.nextNode())) { if (/951 Thẻ/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace('951 Thẻ', TOTAL_CARDS.toLocaleString('vi-VN') + ' Thẻ'); }
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closePanel(); });
  }
  boot();
  function start() {
    ready = true; const hw = hwParse(location.hash), h = hw ? { lv: hw.lv, ui: hw.us[0] } : fromHash(), last = LS.get('nvc_last', null); if (hw) hwAccept(hw);
    if (!(h && goTo(h.lv, h.ui)) && last) goTo(last.lv, last.ui);
    remember(); renderToday(); renderHw(); renderChip(); refreshIcons();
  }
  document.addEventListener('DOMContentLoaded', () => setTimeout(start, 0)); if (document.readyState === 'complete') start();
  window.addEventListener('hashchange', () => { const hw = hwParse(location.hash); if (hw) { hwAccept(hw); goTo(hw.lv, hw.us[0]); remember(); renderActiveWorkspace(); renderHw(); return; } const h = fromHash(); if (h && (h.lv !== state.currentLevelId || h.ui !== state.selectedUnitIndex)) goTo(h.lv, h.ui); });
})();
