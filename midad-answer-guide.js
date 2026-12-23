'use strict';

// The guide reads the same model bank as the quizzes. It never changes an attempt.
function guideLink(label, href, cls) {
  const link = el('a', cls, label);
  link.href = href;
  return link;
}
function guideDownload() {
  const link = guideLink('تنزيل دليل الإجابات (PDF)', './midad-answers.pdf?v=5', 'mg-action mg-download');
  link.download = 'midad-answers.pdf';
  return link;
}
function homeAnswerGuide() {
  const card = el('section', 'mg-banner');
  const copy = el('div');
  copy.append(el('h2', '', 'دليل إجابات مِداد'),
    el('p', '', 'راجع إجابتك بعد الحل • ' + ar(sections.reduce((n, s) => n + s.models.length, 0)) + ' نموذجًا'));
  card.append(copy, guideLink('استعرض الإجابات النموذجية', '?guide=all', 'mg-action'));
  app.append(card);
}
function guideChoice(s, label, detail, href, modelIndex = null) {
  const link = guideLink('', href, 'mg-choice ' + s.id);
  const art = illustration(s, modelIndex, modelIndex === null ? 'tile-illustration' : 'lesson-cover');
  art.classList.add('mg-choice-art');
  art.setAttribute('aria-hidden', 'true');
  const copy = el('span', 'mg-choice-copy');
  copy.append(el('strong', '', label), el('small', '', detail));
  link.append(art, copy);
  return link;
}
function guideBookNote(s, i) {
  if (s.id !== 'spelling') return '';
  if (i === 2) return 'فقرة القراءة • النموذج الخامس في كتاب مِداد (ص ٤٩)';
  if (i === 4) return 'معرض الابتكارات • النموذج الثالث في كتاب مِداد (ص ٤٧)';
  return '';
}
function showMidadGuide() {
  const params = new URLSearchParams(location.search);
  if (!params.has('guide')) return false;
  const s = sections.find(entry => entry.id === params.get('guide'));
  const raw = params.get('model') || '';
  const m = s && /^[1-9][0-9]*$/.test(raw) ? s.models[Number(raw) - 1] : undefined;
  const nav = el('nav', 'topbar mg-nav');
  nav.setAttribute('aria-label', 'التنقّل في دليل الإجابات');
  nav.append(logo('mini-logo'), guideLink('الرئيسية', './', 'back'));
  if (s) nav.append(guideLink('فروع الدليل', '?guide=all', 'back'));
  if (m) nav.append(guideLink('نماذج الفرع', '?guide=' + s.id, 'back'));
  app.append(nav);
  const wrap = el('div', 'mg-wrap');
  const hero = el('header', 'mg-hero' + (m ? ' mg-hero-with-art' : ''));
  const heroCopy = el('div', 'mg-hero-copy');
  heroCopy.append(el('div', 'mg-kicker', 'مِداد • اللغة العربية • الصف السابع'),
    el('h1', '', m ? m.title : s ? s.name : 'دليل إجابات مِداد'));
  if (m) {
    heroCopy.append(el('p', '', s.name + ' • ' + scoreLabel(totalFor(s, m))));
    const bookNote = guideBookNote(s, Number(raw) - 1);
    if (bookNote) heroCopy.append(el('p', '', bookNote));
  } else if (s) {
    heroCopy.append(el('p', '', 'اختر النموذج الذي حللته للاطّلاع على إجاباته.'));
  } else {
    const count = sections.reduce((n, entry) => n + entry.models.length, 0);
    const items = sections.reduce((n, entry) => n + entry.models.reduce((k, model) => k + model.qs.length, 0), 0);
    heroCopy.append(el('p', '', ar(count) + ' نموذجًا • ' + ar(items) + ' بنود اختبارية'));
  }
  heroCopy.append(el('p', 'mg-tip', m
    ? 'قارن إجابتك بالإجابة النموذجية. في السؤال المفتوح، قد تُقبل صياغة أخرى تؤدّي المعنى نفسه.'
    : 'حُلَّ النموذج أولًا، ثم استخدم الدليل لمراجعة إجاباتك.'),
    guideDownload());
  hero.append(heroCopy);
  if (m) {
    const cover = illustration(s, Number(raw) - 1, 'lesson-cover');
    cover.classList.add('mg-hero-art');
    cover.setAttribute('aria-hidden', 'true');
    hero.append(cover);
  }
  wrap.append(hero);

  if (m) {
    m.qs.forEach((q, i) => {
      const item = el('article', 'mg-item');
      const heading = el('div', 'mg-item-head');
      heading.append(el('h2', '', 'السؤال ' + (q.label || ar(i + 1))),
        el('span', 'mg-points', pointsLabel((m.w || weights[s.id])[i])));
      const value = q.o ? (q.accepted || [q.a]).map(j => q.o[j]).join(' أو ') : q.a;
      const block = el('div', 'mg-key');
      block.append(el('strong', '', 'الإجابة النموذجية'),
        el('div', 'mg-text', value));
      if (q.source && q.source.startsWith('https://home.moe.gov.om/')) {
        block.append(guideLink('راجع النص في الكتاب المدرسي', q.source, 'mg-source'));
      }
      item.append(heading, el('p', 'mg-text', q.q), block);
      wrap.append(item);
    });
  } else {
    const list = el('div', s ? 'mg-grid' : 'mg-grid mg-branch-grid');
    if (s) s.models.forEach((model, i) => {
      list.append(guideChoice(s, model.title, (guideBookNote(s, i) ? guideBookNote(s, i) + ' • ' : '') + scoreLabel(totalFor(s, model)) + ' • عرض الإجابات ←',
        '?guide=' + s.id + '&model=' + (i + 1), i));
    });
    else sections.forEach(entry => {
      list.append(guideChoice(entry, entry.name, ar(entry.models.length) + ' نماذج • عرض النماذج ←',
        '?guide=' + entry.id));
    });
    wrap.append(list);
  }
  app.append(wrap);
  document.title = (m ? m.title + ' | ' : '') + 'دليل إجابات مِداد';
  foot();
  return true;
}
