/* Wang & Hyo Archive 공통 셸 — 상단 바(로고 · 메뉴) + Bubble 메뉴 + 기록 목록
   모든 페이지 <body> 바로 다음 줄에 <script src="(상대경로)/shell.js"></script> — defer 금지(그 자리에 바로 그려 화면 밀림 없게)
   새 기록: 폴더를 만들고 ITEMS에 한 줄 · path는 이 파일 기준 상대경로 · path 없으면 '준비 중' 카드
   새 카테고리: CATS에 한 줄 (hover = 메뉴 알약 hover 색) — 홈에 구역, 메뉴에 알약이 자동으로 생김
   ITEMS.title = 카드 오른쪽 큰 글씨(도시·대상), country = 그 아래 작은 글씨(나라, 없으면 생략) */
const WH = (() => {
  const CATS = [
    {id:'trip', label:'여행', hover:'var(--mark)'},
    {id:'coop', label:'협력', hover:'var(--positive)'}   // Cooperation — 차·집처럼 함께 고르고 회의해서 정한 것
  ];
  const ITEMS = [  // 정렬은 자동: 날짜 최신 위(날짜 없으면 맨 위) · path 없으면 '준비 중' 카드
    {cat:'trip', label:'복귀 전 마지막',         title:'호치민', country:'베트남', date:'2027.01.08 – 01.11'},
    {cat:'trip', label:'우리들의 첫 여행지',     title:'홍콩',   country:'중국',   date:'2026.11.06 – 11.09', path:'trip/2026-11-hongkong/'},
    {cat:'trip', label:'오빠의 첫 방문',         title:'호짬',   country:'베트남', date:'2026.08.07 – 08.11', path:'trip/2026-08-hochiminh/'},
    {cat:'coop', label:'싼타페 HEV · GV70 비교', title:'차',                       date:'2026.12',            path:'coop/2026-12-car/'}
  ];

  const me = document.currentScript;
  const root = new URL('./', me.src).href;
  const here = location.href.replace(/[?#].*$/, '').replace(/index\.html$/, '');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  for (const t of ITEMS) { t.url = t.path ? new URL(t.path, root).href : ''; t.cur = t.url === here; }
  const cur = ITEMS.find(t => t.cur);
  const catOf = id => CATS.find(c => c.id === id);

  const list = cat => ITEMS.filter(t => t.cat === cat)
    .sort((a, b) => (b.date || '9').localeCompare(a.date || '9'))
    .map(t => {
      const body = '<span class="wh-l"><b>' + esc(t.label) + '</b><small>' + esc([t.date, t.url ? '' : '준비 중'].filter(Boolean).join(' · ')) + '</small></span>' +
                   '<strong class="wh-t">' + esc(t.title) + (t.country ? '<small>' + esc(t.country) + '</small>' : '') + '</strong>';
      return t.url ? '<a class="wh-item raise" href="' + t.url + '"' + (t.cur ? ' aria-current="page"' : '') + '>' + body + '</a>'
                   : '<div class="wh-item soon">' + body + '</div>';
    }).join('');

  const ROT = ['-6deg', '6deg', '-4deg', '5deg'];
  const pills = [{label:'전체', href:root, h:'var(--fg)', on: here === root},
    ...CATS.map(c => ({label:c.label, href:root + '#' + c.id, h:c.hover, n:ITEMS.filter(t => t.cat === c.id).length, on: cur?.cat === c.id}))];

  me.insertAdjacentHTML('afterend',
    '<header class="wh-bar">' +
      '<a class="wh-logo" href="' + root + '"><img src="' + root + 'img/icon.png" alt="">Wang &amp; Hyo Archive</a>' +
      (cur ? '<span class="wh-crumb">' + esc(catOf(cur.cat).label) + ' › <b>' + esc(cur.title) + '</b></span>' : '') +
      '<button class="wh-toggle" type="button" aria-expanded="false" aria-controls="whMenu" aria-label="메뉴 열기"><i></i><i></i></button>' +
    '</header>' +
    '<div class="wh-menu" id="whMenu" role="navigation" aria-label="Wang &amp; Hyo Archive 메뉴"><div class="wh-in">' +
      '<ul class="wh-pills">' + pills.map((p, i) =>
        '<li style="--i:' + i + ';--r:' + ROT[i % ROT.length] + ';--h:' + p.h + '"><a class="wh-pill" href="' + p.href + '"' +
        (p.on ? ' aria-current="true"' : '') + '><span>' + esc(p.label) + (p.n ? '<small>' + p.n + '</small>' : '') + '</span></a></li>').join('') +
      '</ul>' +
      (cur ? '<div class="wh-sib"><div class="wh-sib-h">' + esc(catOf(cur.cat).label) + ' 기록</div><div class="wh-list">' + list(cur.cat) + '</div></div>' : '') +
    '</div></div>');

  const bar = me.nextElementSibling, menu = bar.nextElementSibling, btn = bar.querySelector('.wh-toggle');
  const set = open => {
    menu.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    document.documentElement.classList.toggle('wh-lock', open);
    for (const el of document.body.children) if (el !== bar && el !== menu) el.inert = open;  // 메뉴 밖 Tab·클릭 차단
    if (open) menu.querySelector('.wh-pill').focus();
  };
  btn.addEventListener('click', () => set(!menu.classList.contains('open')));
  menu.addEventListener('click', e => e.target.closest('.soon') || set(false));  // 빈 곳·링크 클릭 = 닫기 (홈 #구역 링크 포함)
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { set(false); btn.focus(); } });

  return {CATS, list, esc};
})();
