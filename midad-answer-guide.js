'use strict';

// The guide reads the same model bank as the quizzes. It never changes an attempt.
function guideLink(label, href, cls) {
  const link = el('a', cls, label);
  link.href = href;
  return link;
}
function guideDownload() {
  const link = guideLink('تنزيل دليل الإجابات (PDF)', './midad-answers.pdf', 'mg-action mg-download');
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
  const hero = el('header', 'mg-hero');
  hero.append(el('div', 'mg-kicker', 'مِداد • اللغة العربية • الصف السابع'),
    el('h1', '', m ? m.title : s ? s.name : 'دليل إجابات مِداد'));
  if (m) {
    hero.append(el('p', '', s.name + ' • ' + scoreLabel(totalFor(s, m))));
  } else if (s) {
    hero.append(el('p', '', 'اختر النموذج الذي حللته للاطّلاع على إجاباته.'));
  } else {
    const count = sections.reduce((n, entry) => n + entry.models.length, 0);
    const items = sections.reduce((n, entry) => n + entry.models.reduce((k, model) => k + model.qs.length, 0), 0);
    hero.append(el('p', '', ar(count) + ' نموذجًا • ' + ar(items) + ' بنود اختبارية'));
  }
  hero.append(el('p', 'mg-tip', m
    ? 'قارن إجابتك بالإجابة النموذجية. في السؤال المفتوح، قد تُقبل صياغة أخرى تؤدّي المعنى نفسه.'
    : 'حُلَّ النموذج أولًا، ثم استخدم الدليل لمراجعة إجاباتك.'),
    guideDownload());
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
        el('div', 'mg-text', value.replace(/فاساقط نخلةً/g, 'فأساقط نخلةً')));
      if (q.source && q.source.startsWith('https://home.moe.gov.om/')) {
        block.append(guideLink('راجع النص في الكتاب المدرسي', q.source, 'mg-source'));
      }
      item.append(heading, el('p', 'mg-text', q.q), block);
      wrap.append(item);
    });
  } else {
    const list = el('div', 'mg-grid');
    if (s) s.models.forEach((model, i) => {
      const link = guideLink(model.title, '?guide=' + s.id + '&model=' + (i + 1), 'mg-choice ' + s.id);
      link.append(el('small', '', scoreLabel(totalFor(s, model)) + ' • عرض الإجابات ←'));
      list.append(link);
    });
    else sections.forEach(entry => {
      const link = guideLink(entry.name, '?guide=' + entry.id, 'mg-choice ' + entry.id);
      link.append(el('small', '', ar(entry.models.length) + ' نماذج • عرض النماذج ←'));
      list.append(link);
    });
    wrap.append(list);
  }
  app.append(wrap);
  document.title = (m ? m.title + ' | ' : '') + 'دليل إجابات مِداد';
  foot();
  return true;
}
