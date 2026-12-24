/* 렌더러 — 데이터: data.js(window.DATA). 재생성: python3 merge.py
   페이지: #home(종합) · #santafe · #gv70 · #branch (해시 라우팅) */
(() => {
  const D = window.DATA;
  const cars = ['santafe', 'gv70'].map(id => D.cars.find(c => c.id === id)).filter(Boolean);
  const C = D.common || {};
  const SHORT = {santafe: '싼타페 HEV', gv70: 'GV70'};
  const $ = id => document.getElementById(id);
  const mi = n => `<img class="mi" src="../../img/wd/${n}.webp" alt="" aria-hidden="true">`; // 우리·두리 감정 이미지
  const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const won = n => n == null ? '–' : Math.round(n).toLocaleString('ko-KR') + '원';
  const man = n => n == null ? '–' : n.toLocaleString('ko-KR') + '만원';
  const manR = (a, b) => a == null ? '–' : b == null || a === b ? man(a) : `${a.toLocaleString('ko-KR')}~${man(b)}`;
  const kml = (a, b) => a == null ? '–' : (b == null || a === b ? a.toFixed(1) : `${a.toFixed(1)}~${b.toFixed(1)}`) + 'km/L';
  const wb = s => esc(s).replace(/~/g, '~<wbr>');  // 범위는 '~' 뒤에서만 줄바꿈
  const carVar = c => `--car:var(--c-${c.id})`;
  const B = c => c.brief || {};
  const list = (arr, cls = 'bul') => arr?.length ? `<ul class="${cls}">${arr.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const srcList = arr => arr?.length ? `<ul class="src">${arr.filter(s => s?.url).map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url)}</a></li>`).join('')}</ul>` : '';
  const pickOf = c => ({ext: c.exteriorColors?.find(x => x.adopted), int: c.interiorColors?.find(x => x.adopted)});
  const heroImg = c => pickOf(c).ext?.img || c.exteriorColors?.find(x => x.img)?.img || c.gallery?.[0]?.src;
  const ADOPT = '<span class="tag adopt">채택</span>';
  const stClass = s => /있음|확인됨/.test(s || '') ? 'yes' : /없음/.test(s || '') ? 'no' : 'ask';
  const tel = p => p ? `<a class="btn" href="tel:${esc(String(p).replace(/[^\d+]/g, ''))}">전화 ${esc(p)}</a>` : '';
  const mapBtn = u => u ? `<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">지도</a>` : '';

  /* ── 기름값 상태 — 종합 카드·비교표·차종 페이지가 공유 ── */
  const fp = C.fuelPrice || {};
  const fuel = {p: Math.round(fp.seoulGasoline || fp.nationalGasoline || 1900), km: 10000};  // km은 연 주행
  const fpDay = String(fp.date || '').slice(0, 10);
  const calc = c => {
    const t = c.fuel?.tankL, lo = c.efficiency?.min, hi = c.efficiency?.max ?? lo;
    return {
      full: t ? t * fuel.p : null,
      reach: t && lo ? [Math.round(t * lo / 10) * 10, Math.round(t * hi / 10) * 10] : null,
      month: hi ? [Math.round(fuel.km / 12 / hi * fuel.p / 1000) * 1000, Math.round(fuel.km / 12 / lo * fuel.p / 1000) * 1000] : null,
    };
  };
  const wonR = r => r ? (r[0] === r[1] ? won(r[0]) : `${r[0].toLocaleString('ko-KR')}~${won(r[1])}`) : '–';
  function refreshFuel() {
    cars.forEach(c => {
      const k = calc(c);
      document.querySelectorAll(`[data-full="${c.id}"]`).forEach(el => el.textContent = won(k.full));
      document.querySelectorAll(`[data-month="${c.id}"]`).forEach(el => el.innerHTML = wb(wonR(k.month)));
      document.querySelectorAll(`[data-reach="${c.id}"]`).forEach(el => el.innerHTML = k.reach ? wb(`${k.reach[0].toLocaleString('ko-KR')}~${k.reach[1].toLocaleString('ko-KR')}km`) : '–');
    });
    const cheapest = (f) => { const v = cars.map(c => f(calc(c))); const m = Math.min(...v.filter(x => x != null)); return cars.filter((_, i) => v[i] === m).map(c => c.id); };
    document.querySelectorAll('.cmp [data-best]').forEach(el => el.classList.remove('best'));
    cheapest(k => k.full).forEach(id => document.querySelector(`.cmp [data-full="${id}"]`)?.classList.add('best'));
    cheapest(k => k.month?.[0]).forEach(id => document.querySelector(`.cmp [data-month="${id}"]`)?.classList.add('best'));
    document.querySelectorAll('[data-kmlabel]').forEach(el => el.textContent = '연 ' + fuel.km.toLocaleString('ko-KR') + 'km');
    refreshUpkeep();
  }
  const fuelBar = () => `<div class="fuelbar">
      <label>휘발유 <input data-fuel="p" type="number" inputmode="numeric" min="1000" max="3000" step="10" value="${fuel.p}"> 원/L</label>
      <label>연 주행 <input data-fuel="km" type="number" inputmode="numeric" min="1000" max="100000" step="1000" value="${fuel.km}"> km</label>
      <span class="meta">${fpDay ? `오피넷 ${esc(fpDay)} 서울 평균 ${won(fp.seoulGasoline)}` : ''}</span>
    </div>`;

  /* ── 유지비 — 확정한 차(upkeep 데이터가 있는 차) 하나만 ── */
  const UC = cars.find(c => c.upkeep), U = UC?.upkeep;
  const up = {trim: 0, ins: U?.insurance, etc: 0};  // 등급 · 연 보험료 · 월 주차·통행료
  function upkeep() {
    const t = UC.trims[up.trim], n = x => x.toLocaleString('ko-KR');
    const gas = fuel.km / t.efficiency * fuel.p, tax = t.cc * 200 * 1.3;
    const rows = [
      ['기름값', `${n(fuel.km)}km ÷ ${t.efficiency}km/L × ${n(fuel.p)}원`, gas],
      ['자동차보험', '누구나 운전(가족 외 포함) + 자차 · 추정', up.ins],
      ['자동차세', `${n(t.cc)}cc × 200원 + 지방교육세 30%`, tax],
      ['타이어 적립', `4짝 ${n(U.tire.set / 1e4)}만원, ${n(U.tire.lifeKm / 1e4)}만km마다 교체`, U.tire.set * fuel.km / U.tire.lifeKm],
      ['노터치 세차', `${n(U.wash.price)}원 × ${U.wash.times}회(두 달에 한 번)`, U.wash.price * U.wash.times],
      ['엔진오일 등 소모품', '3년·6만km까지 제네시스 무상', 0],
      ...(up.etc ? [['주차·통행료', `월 ${n(up.etc)}원`, up.etc * 12]] : [])
    ];
    return {t, gas, tax, rows, sum: rows.reduce((s, r) => s + r[2], 0)};
  }
  function refreshUpkeep() {
    if (!U) return;
    const k = upkeep(), man1 = x => (Math.round(x / 1e3) / 10).toLocaleString('ko-KR') + '만원';
    document.querySelectorAll('[data-upm]').forEach(el => el.textContent = '월 약 ' + man1(k.sum / 12));
    $('upFigs').innerHTML = [['1년', man1(k.sum)], ['한 달', man1(k.sum / 12)], ['1km', fuel.km ? won(k.sum / fuel.km) : '–']].map(([a, b]) => `<div class="fig"><span>${a}</span><b>${b}</b></div>`).join('');
    $('upRows').innerHTML = k.rows.map(([a, d, v]) => `<tr><td><b>${a}</b><span class="tdesc">${esc(d)}</span></td><td>${won(v)}</td><td>${won(v / 12)}</td></tr>`).join('') +
      `<tr class="sum"><td><b>합계</b></td><td><b>${won(k.sum)}</b></td><td><b>${won(k.sum / 12)}</b></td></tr>`;
    $('upTips').innerHTML = [
      `첫해 취득세 약 ${man1((k.t.price + U.interiorOption) * 1e4 / 1.1 * .07)} — 채택 내장 옵션 포함 가격 기준, 다른 옵션을 넣으면 늘어남`,
      `자동차세를 1월에 한꺼번에 내면 약 ${won(Math.round(k.tax * .05 * 334 / 365 / 100) * 100)} 할인`,
      `실제 연비가 공인보다 15% 낮으면 기름값 연 ${man1(k.gas / .85 - k.gas)} 추가`,
      ...U.tips].map(x => `<li>${esc(x)}</li>`).join('');
  }
  const upkeepBox = () => `<div id="upkeep">
      <h2>예상 유지비 <small>${esc(U.asOf)} 기준</small>${mi('scene_budget')}</h2>
      <div class="fuelbar">
        <label>등급 <select data-up="trim">${UC.trims.map((t, i) => `<option value="${i}">${esc(t.name.replace('가솔린 ', ''))}</option>`).join('')}</select></label>
        <label>휘발유 <input data-fuel="p" type="number" inputmode="numeric" min="1000" max="3000" step="10" value="${fuel.p}"> 원/L</label>
        <label>연 주행 <input data-fuel="km" type="number" inputmode="numeric" min="1000" max="100000" step="1000" value="${fuel.km}"> km</label>
        <label>연 보험료 <input data-up="ins" type="number" inputmode="numeric" min="0" step="10000" value="${up.ins}"> 원</label>
        <label>월 주차·통행료 <input data-up="etc" type="number" inputmode="numeric" min="0" step="10000" value="0"> 원</label>
      </div>
      <div class="figs up3 num" id="upFigs"></div>
      <table class="trims num"><thead><tr><th>항목</th><th>1년</th><th>한 달</th></tr></thead><tbody id="upRows"></tbody></table>
      <p class="meta" style="margin-top:6px">휘발유: 오피넷 ${esc(fpDay)} 서울 평균 · 보험료: 30대 중반·부부한정 견적 사례(51~66만원)에 신차 값과 누구나 운전을 더한 추정. 나이·경력에 따라 크게 달라 실제 견적 입력 필요</p>
      <div class="box pad" style="margin-top:12px"><h3>놓치기 쉬운 것</h3><ul class="bul num" id="upTips"></ul>
        <p class="meta" style="margin-top:8px">합계에 없는 것: ${esc(U.excluded)}</p></div>
      <details class="box" style="margin-top:12px"><summary>유지비 출처</summary><div class="inner">${srcList(U.sources)}</div></details>
    </div>`;
  document.addEventListener('input', e => {
    const u = e.target.dataset?.up;
    if (u) { up[u] = +e.target.value || 0; return refreshUpkeep(); }
    const k = e.target.dataset?.fuel; if (!k) return;
    fuel[k] = +e.target.value || 0;
    document.querySelectorAll(`[data-fuel="${k}"]`).forEach(x => { if (x !== e.target) x.value = e.target.value; });
    refreshFuel();
  });

  /* ── 종합 ── */
  const minId = f => { const v = cars.map(f); const m = Math.min(...v.filter(x => x != null)); return cars[v.indexOf(m)]?.id; };
  const maxId = f => { const v = cars.map(f); const m = Math.max(...v.filter(x => x != null)); return cars[v.indexOf(m)]?.id; };
  const cheapStart = minId(c => c.priceRange?.min), bestEff = maxId(c => c.efficiency?.max);
  const row = (label, cell) => `<tr><th scope="row">${label}</th>${cars.map(cell).join('')}</tr>`;
  const C0 = C.brief || {};
  $('v-home').innerHTML = `
    <div class="g2">${cars.map(c => `<a class="box car" href="#${c.id}" style="${carVar(c)}">
      <div class="car-photo"><img src="${esc(heroImg(c))}" alt="${esc(c.name)}"></div>
      <div class="car-body">
        <div class="car-name"><i class="dot"></i>${esc(c.name)}${c.decided ? ' <span class="tag adopt">확정</span>' : ''}</div>
        <div class="tagline">${esc(B(c).tagline || c.oneLine)}</div>
        <dl class="kv num">
          <dt>가격</dt><dd>${manR(c.priceRange?.min, c.priceRange?.max)}</dd>
          <dt>연비</dt><dd>${kml(c.efficiency?.min, c.efficiency?.max)}</dd>
          <dt>가득 주유</dt><dd data-full="${c.id}"></dd>
          ${c.upkeep ? '<dt>예상 유지비</dt><dd data-upm></dd>' : ''}
          <dt>좌석</dt><dd>${esc(c.body?.seats)}인승</dd>
          ${pickOf(c).ext ? `<dt>채택 색상</dt><dd>${esc([pickOf(c).ext, pickOf(c).int].filter(Boolean).map(x => x.name.replace(/\s*\(.*\)$/, '')).join(' + '))}</dd>` : ''}
        </dl>
        <div class="fit meta">${esc((B(c).fit || []).join(' · '))}</div>
        <span class="more">상세 보기 →</span>
      </div></a>`).join('')}</div>

    <div>
      <h2>한눈에 비교${mi('woori_pondering')}</h2>
      ${fuelBar()}
      <table class="cmp num">
        <thead><tr><th></th>${cars.map(c => `<th scope="col" style="${carVar(c)}"><a href="#${c.id}"><i class="dot"></i>${SHORT[c.id]}</a></th>`).join('')}</tr></thead>
        <tbody>
          ${row('시작 가격', c => `<td class="${c.id === cheapStart ? 'best' : ''}"><b>${man(c.priceRange?.min)}</b></td>`)}
          ${row('최고 등급', c => `<td>${man(c.priceRange?.max)}</td>`)}
          ${row('연비', c => `<td class="${c.id === bestEff ? 'best' : ''}"><b>${wb(kml(c.efficiency?.min, c.efficiency?.max))}</b></td>`)}
          ${row('가득 주유', c => `<td data-best data-full="${c.id}"></td>`)}
          ${row('1회 주유 거리', c => `<td data-reach="${c.id}"></td>`)}
          ${row('월 기름값<br><span class="meta" data-kmlabel></span>', c => `<td data-best data-month="${c.id}"></td>`)}
          ${row('크기', c => `<td>${esc(c.segment)}</td>`)}
          ${row('좌석', c => `<td>${esc(c.body?.seats)}인승</td>`)}
          ${row('트렁크', c => `<td>${esc(B(c).trunk || c.body?.trunk)}</td>`)}
          ${row('지점 전시', c => { const s = (C.branches || []).map(b => b.display?.[c.id]?.status); const has = s.some(x => stClass(x) === 'yes'); return `<td class="st ${has ? 'yes' : stClass(s[0])}">${has ? '일부 있음' : esc(s[0] || '전화 확인')}</td>`; })}
        </tbody>
      </table>
      <p class="meta" style="margin-top:6px">연비: 공인 복합연비 · 실주행 10~20% 차이 가능 · 가득 주유 = 탱크 용량 × 기름값</p>
    </div>

    <div>
      <h2>색상 계열 비교${mi('doori_affection')}</h2>
      <div class="seg" id="crossMode" role="group" aria-label="외장·내장">
        <button type="button" data-mode="ext" aria-pressed="true">외장</button>
        <button type="button" data-mode="int" aria-pressed="false">내장</button>
      </div>
      <div class="cross" id="cross"></div>
    </div>

    <div class="stack">
      ${C.benefits?.length ? `<details class="box"><summary>세금 혜택 · 출고 대기</summary><div class="inner">
        <div><h4>세금 혜택</h4><ul class="bul">${C.benefits.map(b => `<li><b>${esc(b.title)}</b> — ${esc(b.body)}${b.source?.url ? ` <a class="meta" href="${esc(b.source.url)}" target="_blank" rel="noopener">출처</a>` : ''}</li>`).join('')}</ul></div>
        ${C.waiting?.length ? `<div><h4>출고 대기</h4><ul class="bul">${C.waiting.map(w => `<li><b>${esc(w.model)}</b> ${esc(w.period)}</li>`).join('')}</ul></div>` : ''}
      </div></details>` : ''}
      ${C.tips?.length ? `<details class="box"><summary>구매 팁</summary><div class="inner"><ul class="bul">${C.tips.map(t => typeof t === 'string' ? `<li>${esc(t)}</li>` : `<li>${esc(t.text)}${t.source?.url ? ` <a class="meta" href="${esc(t.source.url)}" target="_blank" rel="noopener">출처</a>` : ''}</li>`).join('')}</ul></div></details>` : ''}
      ${C.glossary?.length ? `<details class="box"><summary>용어 사전</summary><div class="inner"><dl class="gloss">${C.glossary.map(g => `<dt>${esc(g.term)}</dt><dd>${esc(g.body)}</dd>`).join('')}</dl></div></details>` : ''}
    </div>
    <p class="foot">가격: 제조사 가격표 2026-12-01 · 유가: 오피넷 ${esc(fpDay)} · 계약 전 공식 견적 확인 필요</p>`;

  /* 색 계열 분류 (hex → 계열) */
  // 색 이름 우선 — 투톤은 마지막 색 단어(포인트 색) 기준. 이름에 색 단어가 없을 때만 hex 로 추정
  const WORDS = [['화이트', '흰색'], ['블랙', '검정'], ['실버', '회색·은색'], ['그레이', '회색·은색'], ['그래파이트', '회색·은색'],
    ['블루', '파랑'], ['그린', '초록'], ['세이지', '초록'], ['베이지', '베이지'], ['샌드', '베이지'],
    ['브라운', '갈색·와인'], ['카퍼', '갈색·와인'], ['브래스', '갈색·와인'], ['버건디', '갈색·와인'], ['와인', '갈색·와인'],
    ['레드', '빨강·주황'], ['오렌지', '빨강·주황']];
  const famOf = x => {
    let best = null, at = -1;
    for (const [w, f] of WORDS) { const i = (x.name || '').lastIndexOf(w); if (i > at) { at = i; best = f; } }
    return best || famHex(x.hex);
  };
  const famHex = hex => {
    const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex || '');
    if (!m) return '기타';
    const [r, g, b] = m.slice(1).map(h => parseInt(h, 16) / 255);
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
    if (l > .78 && s < .35) return '흰색';
    if (l < .16) return '검정';
    if (s < .14) return '회색·은색';
    let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
    if (h < 20 || h >= 330) return l < .35 ? '갈색·와인' : '빨강·주황';
    if (h < 70) return l > .6 ? '베이지' : '갈색·와인';
    if (h < 170) return '초록';
    if (h < 260) return '파랑';
    return '보라';
  };
  const FAMS = ['흰색', '회색·은색', '검정', '파랑', '초록', '베이지', '갈색·와인', '빨강·주황', '보라', '기타'];
  let mode = 'ext';
  function cross() {
    const key = mode === 'ext' ? 'exteriorColors' : 'interiorColors';
    const fams = FAMS.filter(f => cars.some(c => (c[key] || []).some(x => famOf(x) === f)));
    const el = $('cross'); el.style.setProperty('--n', cars.length);
    el.innerHTML = `<div class="head">계열</div>${cars.map(c => `<div class="head" style="${carVar(c)}"><i class="dot"></i>${SHORT[c.id]}</div>`).join('')}` +
      fams.map(f => `<div class="fam">${f}</div>` + cars.map(c => {
        const items = (c[key] || []).map((x, i) => ({x, i})).filter(o => famOf(o.x) === f);
        return `<div class="cell${items.length ? '' : ' none'}" data-car="${SHORT[c.id]}">${items.length ? items.map(({x, i}) =>
          `<button type="button" class="chip" data-car="${c.id}" data-i="${i}" style="--c:${esc(x.hex)}">${x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy">` : '<i></i>'}<span>${esc(x.name)}</span></button>`).join('') : '<span class="meta">–</span>'}</div>`;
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
    const c = cars.find(x => x.id === b.dataset.car);
    if (mode === 'ext') { state[c.id] = +b.dataset.i; paint(c); }
    location.hash = c.id;
  };
  cross();

  /* ── 차종 페이지 ── */
  const state = Object.fromEntries(cars.map(c => [c.id, Math.max(0, c.exteriorColors?.findIndex(x => x.adopted) ?? 0)])); // 선택한 외장 색 index(채택 색 우선)
  const displayRows = c => (C.branches || []).map(b => {
    const d = b.display?.[c.id] || {};
    return `<li><span>${esc((b.name || '').replace('현대자동차 ', ''))}</span><span class="st ${stClass(d.status)}">${esc(d.status || '전화 확인')}</span></li>`;
  }).join('');
  const nearbyOf = c => (C.branches || []).flatMap(b => b.display?.[c.id]?.nearby || [])
    .filter((n, i, a) => a.findIndex(x => x.name === n.name) === i);

  cars.forEach(c => {
    const b = B(c), near = nearbyOf(c);
    $('v-' + c.id).innerHTML = `
      <div class="hero">
        <div>
          <div class="stage" data-stage="ext"></div>
          <div class="swatches" data-sw="ext" role="group" aria-label="외장 색상"></div>
          <div class="picked" data-name="ext"></div>
        </div>
        <div class="summary" style="${carVar(c)}">
          <h1 class="car-name"><i class="dot"></i>${esc(c.name)}</h1>
          <div class="meta">${esc(c.segment)} · ${esc(String(c.modelYear || '').split(/\s*[(（]/)[0])}</div>
          <p class="tagline" style="margin-top:6px">${esc(b.tagline || c.oneLine)}</p>
          <div class="figs num">
            <div class="fig"><span>가격</span><b>${manR(c.priceRange?.min, c.priceRange?.max)}</b></div>
            <div class="fig"><span>연비</span><b>${kml(c.efficiency?.min, c.efficiency?.max)}</b></div>
            <div class="fig"><span>가득 주유</span><b data-full="${c.id}"></b></div>
            <div class="fig"><span>월 기름값 · <span data-kmlabel></span></span><b data-month="${c.id}"></b></div>
            <div class="fig"><span>좌석</span><b>${esc(c.body?.seats)}인승</b></div>
            <div class="fig"><span>트렁크</span><b style="font-size:var(--t-label)">${esc(b.trunk || c.body?.trunk)}</b></div>
          </div>
          ${list(b.fit, 'chips')}
        </div>
      </div>

      ${(({ext, int}) => ext || int ? `<div class="box pad pick"><h3>최종 채택${mi('woori_celebrating')}</h3><div class="pick-row">${[['외장', ext], ['내장', int]].filter(([, x]) => x).map(([k, x]) => `<figure>
        <button type="button" data-src="${esc(x.img)}" data-cap="${esc(`${c.name} · ${k} ${x.name}`)}"><img src="${esc(x.img)}" alt="${esc(`${c.name} ${k} ${x.name}`)}"></button>
        <figcaption><span class="meta">${k}</span><b>${esc(x.name)}</b></figcaption></figure>`).join('')}</div></div>` : '')(pickOf(c))}

      ${c.upkeep ? upkeepBox() : ''}

      ${c.interiorColors?.length ? `<div>
        <h2>내장 색상${mi('woori_pondering')}</h2>
        <div class="ints">${c.interiorColors.map(x => `<figure class="int${x.adopted ? ' adopted' : ''}">
          ${x.img ? `<button type="button" data-src="${esc(x.img)}" data-cap="${esc(c.name + ' · 내장 ' + x.name)}"><img src="${esc(x.img)}" alt="${esc(c.name + ' 내장 ' + x.name)}" loading="lazy"></button>` : `<div class="ph" style="background:${esc(x.hex || 'var(--surface)')}"></div>`}
          <figcaption><b>${esc(x.name)}${x.adopted ? ' ' + ADOPT : ''}</b>${x.trims ? `<span class="meta">${esc(x.trims)}</span>` : ''}</figcaption>
        </figure>`).join('')}</div>
      </div>` : ''}

      <div class="g2">
        <div class="box pad"><h3>좋은 점${mi('doori_happy')}</h3>${list(b.pros || c.pros, 'bul pros')}</div>
        <div class="box pad"><h3>아쉬운 점${mi('doori_sad')}</h3>${list(b.cons || c.cons, 'bul cons')}</div>
      </div>

      <div>
        <h2>트림별 가격 <small>${esc(b.priceBasis || '')}</small>${mi('scene_budget')}</h2>
        <table class="trims num">
          <thead><tr><th>트림</th><th>가격</th><th>연비</th></tr></thead>
          <tbody>${(c.trims || []).map(t => `<tr><td><b>${esc(t.name)}</b>${t.desc ? `<span class="tdesc">${esc(t.desc)}</span>` : ''}</td><td>${man(t.price)}</td><td>${t.efficiency ? t.efficiency.toFixed(1) : '–'}</td></tr>`).join('')}</tbody>
        </table>
      </div>

      <div class="g2">
        <div class="box pad"><h3>안전·편의</h3>${list(b.safety || c.safety, 'chips')}<p class="meta" style="margin-top:10px">보증: ${esc(b.warranty || c.warranty)}</p></div>
        <div class="box pad"><h3>지점 전시${mi('woori_sleepy')}</h3><ul class="disp">${displayRows(c)}</ul>
          ${near.length ? `<p class="meta" style="margin-top:8px">근처 전시: ${near.map(n => `${esc(n.name)} ${n.phone ? `<a href="tel:${esc(n.phone.replace(/[^\d+]/g, ''))}">${esc(n.phone)}</a>` : ''}`).join(' · ')}</p>` : ''}
          <div class="btns"><a class="btn" href="#branch">지점 정보</a></div></div>
      </div>

      ${c.gallery?.length ? `<div><h2>사진${mi('woori_love')}</h2><div class="gallery">${c.gallery.map(g => `<button type="button" data-src="${esc(g.src)}" data-cap="${esc(c.name + ' · ' + (g.caption || ''))}"><img src="${esc(g.src)}" alt="${esc(g.caption)}" loading="lazy"></button>`).join('')}</div></div>` : ''}

      <details class="box"><summary>자세히 — 트림 설명 · 옵션 · 기준</summary><div class="inner">
        <div><h4>트림 설명</h4><ul class="bul">${(c.trims || []).map(t => `<li><b>${esc(t.name)}</b> ${esc(t.note)}</li>`).join('')}</ul></div>
        ${c.options?.length ? `<div><h4>옵션 가격</h4><ul class="bul">${c.options.map(o => `<li>${esc(o.name)} <b>${o.price != null ? '+' + man(o.price) : ''}</b> <span class="meta">${esc(o.note)}</span></li>`).join('')}</ul></div>` : ''}
        <div><h4>가격 기준</h4><p>${esc(c.priceRange?.note)}</p></div>
        <div><h4>연비</h4><p>${esc(c.efficiency?.note)}</p><p class="meta">연료: ${esc(c.fuel?.type)} · 탱크 ${esc(c.fuel?.tankL)}L · 1회 주유 <span data-reach="${c.id}"></span></p></div>
        ${c.colorRules ? `<div><h4>색상 조합 제한</h4><p>${esc(c.colorRules)}</p></div>` : ''}
        ${c.electrified ? `<div><h4>전기차 버전</h4><p>${esc(c.electrified)}</p></div>` : ''}
        ${c.whereToSee ? `<div><h4>구매·전시</h4><p>${esc(c.whereToSee)}</p></div>` : ''}
      </div></details>
      <details class="box"><summary>자세히 — 장단점 · 안전 장비 전체</summary><div class="inner">
        ${c.fitFor ? `<div><h4>추천 대상</h4><p>${esc(c.fitFor)}</p></div>` : ''}
        <div><h4>좋은 점</h4>${list(c.pros, 'bul pros')}</div>
        <div><h4>아쉬운 점</h4>${list(c.cons, 'bul cons')}</div>
        <div><h4>안전·편의 장비</h4>${list(c.safety)}</div>
        <div><h4>보증</h4><p>${esc(c.warranty)}</p></div>
      </div></details>
      <details class="box"><summary>출처</summary><div class="inner">${srcList(c.sources)}</div></details>`;

    const v = $('v-' + c.id);
    v.addEventListener('click', e => {
      const sw = e.target.closest('.sw');
      if (sw) { state[c.id] = +sw.dataset.i; paint(c); return; }
      if (e.target.closest('[data-stage]')) { const x = item(c); if (x?.img) open(x.img, `${c.name} · 외장 ${x.name}`); return; }
      const g = e.target.closest('[data-src]');
      if (g) open(g.dataset.src, g.dataset.cap);
    });
    paint(c);
  });

  function item(c) { return c.exteriorColors?.[state[c.id]]; }
  function paint(c) {
    const v = $('v-' + c.id), x = item(c);
    v.querySelector('[data-stage]').innerHTML = (x?.img
      ? `<img src="${esc(x.img)}" alt="${esc(c.name + ' 외장 ' + x.name)}">`
      : `<div class="ph" style="background:${esc(x?.hex || 'var(--surface)')}"></div>`) +
      `<span class="cap">외장${x && !x.img ? ' · 색 견본' : ''}</span>`;
    v.querySelector('[data-sw]').innerHTML = (c.exteriorColors || []).map((y, i) =>
      `<button type="button" class="sw${y.adopted ? ' adopted' : ''}" style="--c:${esc(y.hex || '#999')}" aria-pressed="${i === state[c.id]}" data-i="${i}" title="${esc(y.name)}" aria-label="${esc(y.name + (y.adopted ? ' (채택)' : ''))}">${y.img ? '' : '<span class="np"></span>'}</button>`).join('');
    v.querySelector('[data-name]').innerHTML = x
      ? `${esc(x.name)}${x.code ? ` <span class="meta">${esc(x.code)}</span>` : ''}${x.extraCost ? ` <span class="tag">+${man(x.extraCost)}</span>` : ''}${x.adopted ? ADOPT : ''}${x.note ? `<span class="meta note">${esc(x.note)}</span>` : ''}`
      : '–';
  }

  /* ── 지점 ── */
  $('v-branch').innerHTML = `
    <div>
      <h2>마곡 · 영등포 · 종로 <small>${C.displayCheckedAt ? `전시 현황 ${esc(C.displayCheckedAt)} 기준 · 수시 변동` : ''}</small>${mi('scene_calendar')}</h2>
      <div class="g3">${(C.branches || []).map(b => `<article class="box pad branch">
        <h3>${esc(b.name)} <span class="tag">${esc(b.type)}</span></h3>
        <div class="addr">${esc(b.address)}</div>
        <div class="mx">${cars.map(c => { const d = b.display?.[c.id] || {}; return `<span style="${carVar(c)}"><i class="dot"></i>${SHORT[c.id]}</span><span class="st ${stClass(d.status)}">${esc(d.status || '전화 확인')}</span>`; }).join('')}</div>
        <div class="btns">${tel(b.phone)}${mapBtn(b.mapUrl)}</div>
        <details class="box" style="margin-top:12px"><summary>자세히</summary><div class="inner">
          ${cars.map(c => { const d = b.display?.[c.id] || {}; return (d.note || d.nearby?.length) ? `<div><h4>${SHORT[c.id]}</h4>${d.note ? `<p>${esc(d.note)}</p>` : ''}${d.nearby?.length ? `<ul class="bul">${d.nearby.map(n => `<li>${esc(n.name)} · ${esc(n.address)} ${n.phone ? `<a href="tel:${esc(n.phone.replace(/[^\d+]/g, ''))}">${esc(n.phone)}</a>` : ''}</li>`).join('')}</ul>` : ''}</div>` : ''; }).join('')}
          ${b.testDrive ? `<div><h4>시승</h4><p>${esc(b.testDrive)}</p></div>` : ''}
          ${b.extra ? `<div><h4>참고</h4><p>${esc(b.extra)}</p></div>` : ''}
          ${srcList(b.sources)}
        </div></details>
      </article>`).join('')}</div>
    </div>

    ${C.genesisShowrooms?.length ? `<div>
      <h2>GV70 실물 — 제네시스 전시장${mi('doori_love')}</h2>
      ${C.genesisSalesNote ? `<p class="meta" style="margin:-4px 0 10px">${esc(C.genesisSalesNote)}</p>` : ''}
      <div class="g3">${C.genesisShowrooms.map(g => `<article class="box pad">
        <h3>${esc(g.name)}</h3><div class="addr">${esc(g.address)}</div>${g.display ? `<p class="meta" style="margin-top:6px">${esc(g.display)}</p>` : ''}
        <div class="btns">${tel(g.phone)}${mapBtn(g.mapUrl)}</div></article>`).join('')}</div>
    </div>` : ''}

    <div class="box pad">
      <h3>전시차·시승 직접 확인${mi('woori_confident')}</h3>
      ${C0.howTo?.length ? `<ol class="steps">${C0.howTo.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : `<p>${esc(C.howToCheckDisplay)}</p>`}
    </div>`;

  /* ── 라우팅 ── */
  const VIEWS = ['home', ...cars.map(c => c.id), 'branch'];
  history.scrollRestoration = 'manual';
  let pos = {}, cur;
  try { pos = JSON.parse(sessionStorage.getItem('car_scroll')) || {}; } catch {}
  addEventListener('pagehide', () => { pos[cur] = scrollY; try { sessionStorage.setItem('car_scroll', JSON.stringify(pos)); } catch {} });
  function route() {
    if (cur) pos[cur] = scrollY;
    const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home';
    document.querySelectorAll('.view').forEach(s => s.hidden = s.dataset.v !== v);
    document.querySelectorAll('.tabs a').forEach(a => a.dataset.v === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    const car = cars.find(c => c.id === v);
    document.title = car ? `${SHORT[v]} · 왕효카` : v === 'branch' ? '지점·전시 · 왕효카' : '왕효카';
    cur = v;
    window.scrollTo(0, pos[v] || 0);
  }
  addEventListener('hashchange', route);
  route();
  refreshFuel();

  /* ── 확대 보기 ── */
  const lb = $('lb');
  function open(src, cap) { $('lbImg').src = src; $('lbImg').alt = cap; $('lbCap').textContent = cap; lb.showModal(); }
  $('lbClose').onclick = () => lb.close();
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
})();
