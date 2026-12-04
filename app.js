/* 렌더러 — 데이터는 data.js(window.DATA)에서 온다.
   data.js 재생성: python3 merge.py  (data/*.json → data.js) */
(() => {
  const D = window.DATA;
  const ORDER = ['tucson', 'santafe', 'gv70'];
  const cars = ORDER.map(id => D.cars.find(c => c.id === id)).filter(Boolean);
  const C = D.common || {};
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const won = n => n == null ? '–' : Math.round(n).toLocaleString('ko-KR') + '원';
  const man = n => {
    if (n == null) return '–';
    const eok = Math.floor(n / 10000), rest = Math.round(n % 10000);
    return eok ? `${eok}억${rest ? ' ' + rest.toLocaleString('ko-KR') + '만' : ''}원` : n.toLocaleString('ko-KR') + '만원';
  };
  const range = (a, b, f) => a == null ? '–' : (b == null || a === b ? f(a) : `${f(a)} ~ ${f(b)}`);
  const kml = n => n == null ? '–' : n.toFixed(1) + 'km/L';
  const carVar = c => `--car:var(--c-${c.id})`;
  const hero = c => c.exteriorColors?.find(x => x.img) || null;

  $('asOf').textContent = `조사 기준일 ${C.asOf || cars[0]?.asOf || ''}`;

  /* ── 한눈에 카드 ── */
  $('cards').innerHTML = cars.map(c => {
    const h = hero(c), g = c.gallery?.[0];
    const src = h?.img || g?.src;
    return `<article class="box car" style="${carVar(c)}">
      <div class="car-photo ${h ? 'cut' : ''}">${src ? `<img src="${esc(src)}" alt="${esc(c.name)}" loading="lazy">` : '<span class="muted">사진 준비 중</span>'}</div>
      <div class="car-body">
        <div class="car-name"><i class="dot"></i>${esc(c.name)}</div>
        <div class="meta">${esc(c.segment)} · ${esc(c.modelYear)}</div>
        <p style="margin:0">${esc(c.oneLine)}</p>
        <dl class="kv num" style="margin-top:auto">
          <dt>가격</dt><dd>${range(c.priceRange?.min, c.priceRange?.max, man)}</dd>
          <dt>연비</dt><dd>${range(c.efficiency?.min, c.efficiency?.max, kml)}</dd>
          <dt>가득 주유</dt><dd data-full="${c.id}"></dd>
          <dt>좌석</dt><dd>${esc(c.body?.seats)}인승</dd>
        </dl>
      </div></article>`;
  }).join('');

  /* ── 돈 비교 (기름값 입력 → 재계산) ── */
  const fp = C.fuelPrice || {};
  $('fuel').value = fp.seoulGasoline || fp.nationalGasoline || 1700;
  $('fuelSrc').innerHTML = fp.date
    ? `오피넷 ${esc(fp.date)} 기준 · 서울 ${won(fp.seoulGasoline)} / 전국 ${won(fp.nationalGasoline)}${fp.premiumGasoline ? ` / 고급휘발유 ${won(fp.premiumGasoline)}` : ''}`
    : '기름값 조사 중 — 직접 입력하세요';

  function money() {
    const p = +$('fuel').value || 0, km = +$('km').value || 0;
    const rows = cars.map(c => {
      const tank = c.fuel?.tankL, eMin = c.efficiency?.min, eMax = c.efficiency?.max ?? eMin;
      return {
        c, start: c.priceRange?.min, top: c.priceRange?.max, tank,
        full: tank ? tank * p : null,
        reach: tank && eMin ? [tank * eMin, tank * eMax] : null,
        month: eMax ? [km / eMax * p, km / eMin * p] : null,
      };
    });
    const minOf = f => Math.min(...rows.map(f).filter(v => v != null));
    const best = (v, f) => v != null && v === minOf(f) ? ' class="best"' : '';
    const line = (label, cell) => `<tr><th scope="row">${label}</th>${rows.map(cell).join('')}</tr>`;
    $('moneyTbl').innerHTML =
      `<thead><tr><th></th>${rows.map(r => `<th scope="col" style="${carVar(r.c)}"><span class="car-name" style="font-size:inherit"><i class="dot"></i>${esc(r.c.name)}</span></th>`).join('')}</tr></thead><tbody>` +
      line('시작 가격', r => `<td${best(r.start, x => x.start)}><b class="num">${man(r.start)}</b></td>`) +
      line('최고 등급', r => `<td class="num">${man(r.top)}</td>`) +
      line('연비', r => `<td class="num">${range(r.c.efficiency?.min, r.c.efficiency?.max, kml)}<div class="meta">${esc(r.c.efficiency?.note)}</div></td>`) +
      line('기름통 크기', r => `<td class="num">${r.tank ? r.tank + 'L' : '–'}<div class="meta">${esc(r.c.fuel?.type)}</div></td>`) +
      line('가득 주유 1번', r => `<td${best(r.full, x => x.full)}><b class="num">${won(r.full)}</b></td>`) +
      line('가득 채우면 약', r => `<td class="num">${r.reach ? range(Math.round(r.reach[0] / 10) * 10, Math.round(r.reach[1] / 10) * 10, n => n.toLocaleString('ko-KR') + 'km') : '–'}</td>`) +
      line(`한 달 기름값<br><span class="meta">${km.toLocaleString('ko-KR')}km 기준</span>`, r => `<td${best(r.month?.[0], x => x.month?.[0])}><b class="num">${r.month ? range(Math.round(r.month[0] / 1000) * 1000, Math.round(r.month[1] / 1000) * 1000, won) : '–'}</b></td>`) +
      '</tbody>';
    rows.forEach(r => { const el = document.querySelector(`[data-full="${r.c.id}"]`); if (el) el.textContent = won(r.full); });
  }
  $('fuel').addEventListener('input', money);
  $('km').addEventListener('input', money);
  money();

  /* ── 트림 ── */
  $('trimList').innerHTML = cars.map((c, i) => `<details class="box" ${i ? '' : 'open'} style="${carVar(c)}">
    <summary><i class="dot"></i>${esc(c.name)} <span class="meta num">${range(c.priceRange?.min, c.priceRange?.max, man)}</span></summary>
    <div class="inner">
      <div class="tbl-wrap"><table><thead><tr><th>트림</th><th>가격</th><th>연비</th><th>참고</th></tr></thead><tbody>
      ${(c.trims || []).map(t => `<tr><td><b>${esc(t.name)}</b></td><td class="num">${man(t.price)}</td><td class="num">${kml(t.efficiency)}</td><td class="meta">${esc(t.note)}</td></tr>`).join('')}
      </tbody></table></div>
      ${c.options?.length ? `<h3 style="margin-top:14px">자주 고르는 옵션</h3><ul class="clean">${c.options.map(o => `<li>${esc(o.name)} <b class="num">${o.price != null ? '+' + man(o.price) : ''}</b> <span class="meta">${esc(o.note)}</span></li>`).join('')}</ul>` : ''}
      <p class="hint">${esc(c.priceRange?.note)}</p>
      ${c.electrified ? `<p class="hint">전기차 버전: ${esc(c.electrified)}</p>` : ''}
    </div></details>`).join('');

  /* ── 색상 ── */
  const famOf = hex => {
    const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex || '');
    if (!m) return '기타';
    const [r, g, b] = m.slice(1).map(h => parseInt(h, 16) / 255);
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
    if (l > .78 && s < .35) return '흰색 계열';
    if (l < .16) return '검정 계열';
    if (s < .14) return '회색·은색 계열';
    let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
    if (h < 20 || h >= 330) return l < .35 ? '갈색·와인 계열' : '빨강 계열';
    if (h < 70) return l > .6 ? '베이지 계열' : '갈색·와인 계열';
    if (h < 170) return '초록 계열';
    if (h < 260) return '파랑 계열';
    return '보라 계열';
  };
  const FAMS = ['흰색 계열', '회색·은색 계열', '검정 계열', '파랑 계열', '초록 계열', '베이지 계열', '갈색·와인 계열', '빨강 계열', '보라 계열', '기타'];

  let cur = cars[0], ext = 0, int = 0;
  function stage(el, item, label) {
    el.innerHTML = item?.img
      ? `<img src="${esc(item.img)}" alt="${esc(cur.name + ' ' + label + ' ' + item.name)}">`
      : `<div class="ph" style="background:${esc(item?.hex || 'var(--surface)')}"></div>`;
    el.insertAdjacentHTML('beforeend', `<span class="cap">${label}${item && !item.img ? ' · 색 견본' : ''}</span>`);
  }
  function swatches(el, list, sel, kind) {
    el.innerHTML = (list || []).map((x, i) =>
      `<button type="button" class="sw" style="--c:${esc(x.hex || '#999')}" aria-pressed="${i === sel}" data-i="${i}" title="${esc(x.name)}" aria-label="${esc(x.name)}">${x.img ? '' : '<span class="nophoto"></span>'}</button>`).join('');
    el.onclick = e => {
      const b = e.target.closest('.sw'); if (!b) return;
      if (kind === 'ext') ext = +b.dataset.i; else int = +b.dataset.i;
      paint();
    };
  }
  function paint() {
    const e = cur.exteriorColors?.[ext], n = cur.interiorColors?.[int];
    stage($('extStage'), e, '외장'); stage($('intStage'), n, '내장');
    swatches($('extSw'), cur.exteriorColors, ext, 'ext'); swatches($('intSw'), cur.interiorColors, int, 'int');
    $('extName').innerHTML = e ? `${esc(e.name)}${e.code ? ` <span class="meta">${esc(e.code)}</span>` : ''}${e.extraCost ? ` <span class="tag">+${man(e.extraCost)}</span>` : ''}` : '색상 정보 없음';
    $('intName').innerHTML = n ? `${esc(n.name)} <span class="meta">${esc(n.trims)}</span>` : '색상 정보 없음';
    $('colorRules').textContent = cur.colorRules ? '조합 제한: ' + cur.colorRules : '';
    [...$('colorCar').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.id === cur.id));
  }
  $('colorCar').innerHTML = cars.map(c => `<button type="button" data-id="${c.id}">${esc(c.name)}</button>`).join('');
  $('colorCar').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    cur = cars.find(c => c.id === b.dataset.id); ext = 0; int = 0; paint();
  };
  paint();

  let mode = 'ext';
  function cross() {
    const key = mode === 'ext' ? 'exteriorColors' : 'interiorColors';
    const fams = FAMS.filter(f => cars.some(c => (c[key] || []).some(x => famOf(x.hex) === f)));
    $('cross').style.setProperty('--n', cars.length);
    $('cross').innerHTML = `<div class="head">색 계열</div>${cars.map(c => `<div class="head" style="${carVar(c)}"><span class="car-name" style="font-size:inherit"><i class="dot"></i>${esc(c.name)}</span></div>`).join('')}` +
      fams.map(f => `<div class="fam">${f}</div>` + cars.map(c => {
        const items = (c[key] || []).map((x, i) => ({x, i})).filter(o => famOf(o.x.hex) === f);
        return `<div class="cell" data-car="${esc(c.name)}">${items.length ? items.map(({x, i}) =>
          `<button type="button" class="chip" data-car="${c.id}" data-i="${i}" style="--c:${esc(x.hex)}">${x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy">` : '<i></i>'}<span>${esc(x.name)}</span></button>`).join('') : '<span class="meta">없음</span>'}</div>`;
      }).join('')).join('');
  }
  $('crossMode').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    mode = b.dataset.mode;
    [...$('crossMode').children].forEach(x => x.setAttribute('aria-pressed', x === b));
    cross();
  };
  $('cross').onclick = e => {
    const b = e.target.closest('.chip'); if (!b) return;
    const c = cars.find(x => x.id === b.dataset.car), x = c[mode === 'ext' ? 'exteriorColors' : 'interiorColors'][+b.dataset.i];
    if (x.img) open(x.img, `${c.name} · ${mode === 'ext' ? '외장' : '내장'} ${x.name}`);
    else { cur = c; mode === 'ext' ? (ext = +b.dataset.i, int = 0) : (int = +b.dataset.i, ext = 0); paint(); $('colors').scrollIntoView(); }
  };
  cross();

  /* ── 초보자 체크 ── */
  $('checks').innerHTML = cars.map(c => `<article class="box pad" style="${carVar(c)}">
    <div class="car-name"><i class="dot"></i>${esc(c.name)}</div>
    <p><b>이런 분께:</b> ${esc(c.fitFor)}</p>
    <dl class="kv"><dt>크기</dt><dd>${esc(c.segment)}${c.body?.lengthM ? ` · 길이 ${c.body.lengthM}m` : ''}</dd><dt>좌석</dt><dd>${esc(c.body?.seats)}인승</dd></dl>
    <p class="meta" style="margin:6px 0 12px">트렁크: ${esc(c.body?.trunk)}</p>
    <h3>좋은 점</h3><ul class="clean pros">${(c.pros || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3 style="margin-top:12px">아쉬운 점</h3><ul class="clean cons">${(c.cons || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3 style="margin-top:12px">안전·편의 장비</h3><ul class="clean">${(c.safety || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <p class="meta" style="margin-top:12px"><b>보증:</b> ${esc(c.warranty)}</p>
    ${c.whereToSee ? `<p class="meta"><b>구매·전시:</b> ${esc(c.whereToSee)}</p>` : ''}
    ${c.gallery?.length ? `<div class="gallery">${c.gallery.map(g => `<button type="button" data-src="${esc(g.src)}" data-cap="${esc(c.name + ' · ' + (g.caption || ''))}"><img src="${esc(g.src)}" alt="${esc(g.caption)}" loading="lazy"></button>`).join('')}</div>` : ''}
  </article>`).join('');
  $('checks').onclick = e => { const b = e.target.closest('[data-src]'); if (b) open(b.dataset.src, b.dataset.cap); };

  /* ── 혜택·팁 ── */
  const srcLink = s => s?.url ? ` <a class="meta" href="${esc(s.url)}" target="_blank" rel="noopener">출처</a>` : '';
  $('benefitGrid').innerHTML =
    (C.benefits?.length ? `<div class="box pad"><h3>세금·혜택</h3><ul class="clean">${C.benefits.map(b => `<li><b>${esc(b.title)}</b> — ${esc(b.body)}${srcLink(b.source)}</li>`).join('')}</ul></div>` : '') +
    (C.waiting?.length ? `<div class="box pad"><h3>계약하면 언제 받나 (출고 대기)</h3><ul class="clean">${C.waiting.map(w => `<li><b>${esc(w.model)}</b> ${esc(w.period)}${srcLink(w.source)}</li>`).join('')}</ul></div>` : '') +
    (C.tips?.length ? `<div class="box pad"><h3>초보자 구매 팁</h3><ul class="clean">${C.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : '') || '<div class="empty box">조사 중</div>';

  /* ── 지점 ── */
  const stClass = s => /확인됨|있음/.test(s || '') ? 'yes' : /없음/.test(s || '') ? 'no' : 'ask';
  const tel = p => p ? `<a class="btn" href="tel:${esc(String(p).replace(/[^\d+]/g, ''))}">전화 ${esc(p)}</a>` : '';
  const map = u => u ? `<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">지도</a>` : '';
  $('branchGrid').innerHTML = (C.branches || []).map(b => `<article class="box pad branch">
    <h3>${esc(b.name)} <span class="tag">${esc(b.type)}</span></h3>
    <div>${esc(b.address)}</div>
    ${b.hours ? `<div class="meta">${esc(b.hours)}</div>` : ''}
    <div class="status">${cars.map(c => { const d = b.display?.[c.id] || {}; return `<span style="${carVar(c)}"><i class="dot" style="display:inline-block;margin-right:6px"></i>${esc(c.name)}</span><span><span class="st ${stClass(d.status)}">${esc(d.status || '확인 불가 — 전화 문의')}</span>${d.note ? `<div class="meta">${esc(d.note)}</div>` : ''}</span>`; }).join('')}</div>
    ${b.testDrive ? `<div class="meta"><b>시승:</b> ${esc(b.testDrive)}</div>` : ''}
    <div class="btns">${tel(b.phone)}${map(b.mapUrl)}</div>
  </article>`).join('') || '<div class="empty box">조사 중</div>';
  $('genesis').innerHTML = C.genesisShowrooms?.length ? `<h3 style="margin-top:20px">GV70을 직접 보려면 — 가까운 제네시스 전시장</h3><div class="grid3">${C.genesisShowrooms.map(g => `<article class="box pad">
    <h3>${esc(g.name)}</h3><div>${esc(g.address)}</div>${g.display ? `<div class="meta" style="margin-top:6px">${esc(g.display)}</div>` : ''}<div class="btns">${tel(g.phone)}${map(g.mapUrl)}</div></article>`).join('')}</div>` : '';
  const how = C.howToCheckDisplay || '';
  const steps = how.split(/\n+|→|(?=\d+[.)]\s)/).map(s => s.replace(/^\d+[.)]\s*/, '').trim()).filter(Boolean);
  $('howTo').innerHTML = steps.length > 1 ? `<ol class="steps">${steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : `<p>${esc(how || '조사 중')}</p>`;

  /* ── 출처 ── */
  const all = [
    ...cars.flatMap(c => (c.sources || []).map(s => ({...s, by: c.name}))),
    ...(C.branches || []).flatMap(b => (b.sources || []).map(s => ({...s, by: b.name}))),
    ...(C.genesisShowrooms || []).flatMap(g => (g.sources || []).map(s => ({...s, by: g.name}))),
    ...[fp.source, ...(C.benefits || []).map(b => b.source), ...(C.waiting || []).map(w => w.source)].filter(s => s?.url).map(s => ({...s, by: '공통'})),
  ];
  const seen = new Set();
  $('srcList').innerHTML = all.filter(s => s.url && !seen.has(s.url) && seen.add(s.url))
    .map(s => `<li><span class="meta">[${esc(s.by)}]</span> <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url)}</a></li>`).join('');

  /* ── 확대 보기 ── */
  const lb = $('lb');
  function open(src, cap) { $('lbImg').src = src; $('lbImg').alt = cap; $('lbCap').textContent = cap; lb.showModal(); }
  $('extStage').onclick = () => { const e = cur.exteriorColors?.[ext]; if (e?.img) open(e.img, `${cur.name} · 외장 ${e.name}`); };
  $('intStage').onclick = () => { const n = cur.interiorColors?.[int]; if (n?.img) open(n.img, `${cur.name} · 내장 ${n.name}`); };
  $('lbClose').onclick = () => lb.close();
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
})();
