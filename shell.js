/* Wang & Hyo Archive 공통 셸 — 상단 바(홈: 로고 / 기록: 뒤로가기 · 현재 위치) + 기록 목록
   모든 페이지 <body> 바로 다음 줄에 <script src="(상대경로)/shell.js"></script> — defer 금지(그 자리에 바로 그려 화면 밀림 없게)
   새 기록: 폴더를 만들고 ITEMS에 한 줄 · path는 이 파일 기준 상대경로 · path 없으면 '준비 중' 카드
   새 카테고리: CATS에 한 줄 — 홈에 구역이 자동으로 생김
   ITEMS.title = 카드 오른쪽 큰 글씨(도시·대상), country = 그 아래 작은 글씨(나라, 없으면 생략) */
const WH = (() => {
  const CATS = [
    {id:'trip', label:'여행', mi:'scene_honeymoon'},
    {id:'coop', label:'협력', mi:'scene_compatibility'},  // Cooperation — 차·집처럼 함께 고르고 회의해서 정한 것
    {id:'recipe', label:'레시피', mi:'doori_yummy'}         // 함께 해 먹은 것
  ];
  const ITEMS = [  // 정렬은 자동: 날짜 최신 위(날짜 없으면 맨 위, 연도만 있으면 그해 맨 위) · path 없으면 '준비 중' 카드
    {cat:'trip', label:'신혼여행',               title:'이탈리아',                   date:'2027'},
    {cat:'trip', label:'마 싸우나도 하고!',      title:'오키나와', country:'일본',   date:'2027'},
    {cat:'trip', label:'복귀 전 마지막',         title:'호치민', country:'베트남', date:'2027.01.08 – 01.11', path:'trip/2027-01-hochiminh/'},
    {cat:'trip', label:'우리들의 첫 여행지',     title:'홍콩',   country:'중국',   date:'2026.11.06 – 11.09', path:'trip/2026-11-hongkong/'},
    {cat:'trip', label:'오빠의 첫 방문',         title:'호짬',   country:'베트남', date:'2026.08.07 – 08.11', path:'trip/2026-08-hochiminh/'},
    {cat:'coop', label:'왕효 하우스',            title:'아파트',                      date:'2027'},
    {cat:'coop', label:'왕효룸',                 title:'오피스텔',                    date:'2026.11.23 – 12.11', path:'coop/2026-11-room/'},
    {cat:'coop', label:'왕효카',                 title:'차',                         date:'2026.12',            path:'coop/2026-12-car/'},
    {cat:'recipe', label:'2026 크리스마스',      title:'홈디너',                      date:'2026.12.25',         path:'recipe/2026-12-christmas/'}
  ];

  const me = document.currentScript;
  const root = new URL('./', me.src).href;
  const here = location.href.replace(/[?#].*$/, '').replace(/index\.html$/, '');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  for (const t of ITEMS) { t.url = t.path ? new URL(t.path, root).href : ''; t.cur = t.url === here; }
  const cur = ITEMS.find(t => t.cur);
  const catOf = id => CATS.find(c => c.id === id);

  const list = cat => ITEMS.filter(t => t.cat === cat)
    .sort((a, b) => { const k = t => {  // 기간은 끝나는 날 기준(해 넘김 처리) · 연도만이면 '~'(>'.')로 그해 맨 위 · 월만이면 그 달 날짜들 아래
      const d = t.date || '9', m = d.match(/^(\d{4})\.(\d\d)\.\d\d – (\d\d)\.(\d\d)$/);
      return m ? (+m[1] + (m[3] < m[2])) + '.' + m[3] + '.' + m[4] : d.length === 4 ? d + '~' : d;
    }; return (k(a) < k(b)) - (k(a) > k(b)); })
    .map(t => {
      const body = '<span class="wh-l"><b>' + esc(t.label) + '</b><small>' + esc([t.date, t.url ? '' : '준비 중'].filter(Boolean).join(' · ')) + '</small></span>' +
                   '<strong class="wh-t">' + esc(t.title) + (t.country ? '<small>' + esc(t.country) + '</small>' : '') + '</strong>';
      return t.url ? '<a class="wh-item raise" href="' + t.url + '"' + (t.cur ? ' aria-current="page"' : '') + '>' + body + '</a>'
                   : '<div class="wh-item soon">' + body + '</div>';
    }).join('');

  // 로고: React Bits SplitText(기본값 rise · 글자당 50ms · 1.25s · power3.out)를 CSS로 이식 — 방문(탭 세션)당 처음 한 번만
  const NAME = 'Wang & Hyo Archive';
  let intro = false;
  if (!cur) try { intro = !sessionStorage.getItem('wh_intro'); sessionStorage.setItem('wh_intro', '1'); } catch {}
  me.insertAdjacentHTML('afterend',
    '<header class="wh-bar' + (intro ? ' wh-pre' : '') + '">' +
      (cur  // 기록 페이지: 로고 대신 뒤로가기(홈 목록의 그 카테고리 구역으로)
        ? '<a class="wh-back" href="' + root + '#' + cur.cat + '" aria-label="홈 목록으로"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg></a>'
        : '<a class="wh-logo" href="' + root + '" aria-label="' + esc(NAME) + '"><img src="' + root + 'img/icon.png" alt="">' +
          '<span class="wh-name" aria-hidden="true">' + [...NAME].map((c, i) => c === ' ' ? ' ' : '<i style="--i:' + i + '">' + esc(c) + '</i>').join('') + '</span></a>') +
      (cur ? '<span class="wh-crumb">' + esc(catOf(cur.cat).label) + ' › <b>' + esc(cur.title) + '</b></span>' : '') +
    '</header>');
  if (intro) {  // 폰트가 준비된 뒤 시작(늦으면 0.8초에 시작)
    const bar = me.nextElementSibling;
    Promise.race([document.fonts?.ready, new Promise(r => setTimeout(r, 800))]).then(() => bar.classList.replace('wh-pre', 'wh-intro'));
  }

  return {CATS, list, esc};
})();
