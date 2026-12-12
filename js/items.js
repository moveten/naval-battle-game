// ================= 아이템 · 잡화점 · 탐험 =================
// · 등급 5단계: 일반 → 고급 → 희귀 → 영웅 → 전설
// · 장비 칸 4개: 무기 · 방어구 · 항해 도구 · 부적 (선장이 지님)
// · 효과(fx): atk 결투·백병전 공격 · hp 선장 체력 · speed 속도 · find 탐험 성공·발견 거리
//             sup 식량·물 절약 · luck 좋은 물건 확률 · trade 사고팔기 값
// · 소모품: 바다나 항구에서 바로 씀
// · 영웅·전설 등급은 가게에서 팔지 않고 탐험·전리품으로만 얻음

const GRADES = {
  c:{ nm:'일반', col:'#cfc8b6' }, u:{ nm:'고급', col:'#86cf6f' }, r:{ nm:'희귀', col:'#64b0f0' },
  e:{ nm:'영웅', col:'#bd8cf0' }, l:{ nm:'전설', col:'#f5ad3c' },
};
const GRADE_ORDER = ['c', 'u', 'r', 'e', 'l'];
const SLOTS = { wpn:'무기', arm:'방어구', tool:'항해 도구', chm:'부적' };

// 가게 지역
const REG = {
  eu:['lisbon', 'madeira', 'seville', 'venice', 'london', 'amsterdam'],
  af:['capeverde', 'elmina', 'luanda', 'saotome', 'mozambique', 'mombasa', 'sofala', 'mogadishu'],
  me:['hormuz', 'algiers', 'aden', 'muscat', 'diu'],
  in:['goa', 'cochin', 'colombo', 'masulipatnam', 'bengal'],
  sea:['malacca', 'pegu', 'ayutthaya', 'aceh', 'banten', 'brunei', 'ternate', 'banda', 'manila'],
  cn:['macau', 'yuegang', 'ryukyu'],
  jp:['nagasaki', 'sakai'],
  am:['veracruz', 'havana', 'santodomingo', 'sanjuan', 'jamaica', 'portobelo', 'maracaibo', 'cayenne', 'pernambuco'],
};
const ALL = Object.keys(REG);

// shop: 파는 지역 · price: 가게 값 (없으면 팔지 않음) · nosell: 팔 수 없음 (아버지의 물건) · 전설도 잡화점에 팔 수 있음 (4800 금화)
const ITEMS = {
  // ---- 무기 ----
  fdagger:   { nm:'아버지의 단검', slot:'wpn', g:'c', fx:{ atk:.10 }, nosell:true, ds:'알메이다 가문의 문장이 새겨진 낡은 단검.' },
  cutlass:   { nm:'커틀러스', slot:'wpn', g:'c', fx:{ atk:.15 }, price:160, shop:['eu', 'af', 'me', 'am'], ds:'뱃사람들이 즐겨 쓰는 짧고 굽은 칼.' },
  rapier:    { nm:'레이피어', slot:'wpn', g:'u', fx:{ atk:.25 }, price:460, shop:['eu', 'am'], ds:'찌르기에 뛰어난 유럽 귀족의 가는 칼.' },
  scimitar:  { nm:'시미터', slot:'wpn', g:'u', fx:{ atk:.25 }, price:460, shop:['me', 'in'], ds:'크게 휘어진 페르시아식 칼.' },
  kris:      { nm:'크리스', slot:'wpn', g:'u', fx:{ atk:.22, hp:5 }, price:430, shop:['sea'], ds:'물결 모양 날을 가진 말레이의 단검. 부적처럼 여긴다.' },
  katana:    { nm:'명품 일본도', slot:'wpn', g:'r', fx:{ atk:.40 }, price:1300, shop:['jp'], ds:'이름난 대장장이가 벼린 일본 칼.' },
  machete:   { nm:'마체테', slot:'wpn', g:'c', fx:{ atk:.14, hp:3 }, price:150, shop:['am'], ds:'사탕수수와 밀림 덩굴을 베는 넓적한 칼. 싸움에도 쓴다.' },
  pirate:    { nm:'해적왕의 커틀러스', slot:'wpn', g:'e', fx:{ atk:.55, hp:10 }, ds:'수많은 배를 턴 해적 두목이 쓰던 칼. 손잡이에 금이 박혀 있다.' },
  sebastiao: { nm:'세바스티앙 왕의 검', slot:'wpn', g:'l', fx:{ atk:.80, hp:20 }, ds:'1578년 알카세르 키비르에서 사라진 포르투갈 왕의 검이라 전해진다.' },
  muramasa:  { nm:'무라마사', slot:'wpn', g:'l', fx:{ atk:1.0, hp:-10 }, ds:'피를 부른다는 저주받은 명검. 누구보다 날카롭지만 지닌 사람도 다치게 한다.' },
  // ---- 방어구 ----
  leather:   { nm:'가죽 조끼', slot:'arm', g:'c', fx:{ hp:15 }, price:110, shop:ALL, ds:'두꺼운 소가죽 조끼.' },
  chain:     { nm:'사슬 갑옷', slot:'arm', g:'u', fx:{ hp:30 }, price:420, shop:['eu', 'me', 'in'], ds:'쇠고리를 엮어 만든 갑옷.' },
  morion:    { nm:'모리온 투구와 흉갑', slot:'arm', g:'u', fx:{ hp:35 }, price:520, shop:['eu', 'am'], ds:'스페인 병사들이 쓰는 볏 달린 투구와 가벼운 흉갑.' },
  cuirass:   { nm:'강철 흉갑', slot:'arm', g:'r', fx:{ hp:50 }, price:1150, shop:['eu'], ds:'총알도 막는다는 두꺼운 가슴 갑옷.' },
  yoroi:     { nm:'일본 갑옷', slot:'arm', g:'r', fx:{ hp:45, atk:.05 }, price:1150, shop:['jp'], ds:'가볍고 움직이기 편한 일본 무사의 갑옷.' },
  scale:     { nm:'명나라 장수의 비늘 갑옷', slot:'arm', g:'e', fx:{ hp:70 }, ds:'쇠 비늘을 촘촘히 꿰맨 명나라 장수의 갑옷.' },
  immortal:  { nm:'불사 부대의 비늘 갑옷', slot:'arm', g:'l', fx:{ hp:90, atk:.10 }, ds:'옛 페르시아 왕을 지키던 \'불사 부대\'의 황금 비늘 갑옷이라 전해진다.' },
  // ---- 항해 도구 ----
  bcompass:  { nm:'아버지의 나침반', slot:'tool', g:'c', fx:{ speed:.03, find:.05 }, nosell:true, ds:'바렌츠 원정에서 코르넬리스가 가지고 돌아온 얀 블롬의 나침반.' },
  hourglass: { nm:'모래시계', slot:'tool', g:'c', fx:{ speed:.02 }, price:90, shop:ALL, ds:'배의 속도를 재는 데 쓴다.' },
  compass:   { nm:'나침반', slot:'tool', g:'c', fx:{ speed:.03, find:.05 }, price:170, shop:['eu', 'in', 'cn', 'am'], ds:'바늘이 늘 북쪽을 가리킨다.' },
  crossstaff:{ nm:'직각기', slot:'tool', g:'u', fx:{ speed:.02, find:.15 }, price:480, shop:['eu'], ds:'별의 높이를 재어 위도를 알아내는 막대.' },
  astrolabe: { nm:'아스트롤라베', slot:'tool', g:'u', fx:{ speed:.05, find:.08 }, price:520, shop:['eu', 'me', 'in'], ds:'해와 별로 위치를 재는 놋쇠 원반.' },
  portolan:  { nm:'포르톨라노 해도', slot:'tool', g:'e', fx:{ speed:.06, find:.20, sup:.08 }, ds:'해안선과 바람 길을 꼼꼼히 그린 옛 해도.' },
  zhenghe:   { nm:'정화의 나침반', slot:'tool', g:'l', fx:{ speed:.10, find:.20, sup:.15 }, ds:'200년 전 명나라 함대를 이끈 정화가 쓰던 나침반이라 전해진다.' },
  magellan:  { nm:'마젤란의 아스트롤라베', slot:'tool', g:'l', fx:{ speed:.08, find:.30, sup:.05 }, ds:'1521년 막탄 섬에서 쓰러진 마젤란이 지녔던 아스트롤라베라 전해진다.' },
  // ---- 부적 ----
  medal:     { nm:'성 크리스토퍼 메달', slot:'chm', g:'c', fx:{ luck:.05 }, price:90, shop:['eu', 'am'], ds:'여행자를 지켜 준다는 성인의 메달.' },
  shark:     { nm:'상어 이빨 목걸이', slot:'chm', g:'c', fx:{ atk:.05, luck:.03 }, price:100, shop:['af', 'sea'], ds:'바다의 힘을 빌린다는 목걸이.' },
  rosary:    { nm:'묵주', slot:'chm', g:'u', fx:{ hp:10, luck:.08 }, price:320, shop:['eu', 'in', 'cn', 'jp'], ds:'구슬을 꿴 기도 줄.' },
  obsidian:  { nm:'흑요석 거울', slot:'chm', g:'u', fx:{ luck:.08, find:.05 }, price:380, shop:['am'], ds:'누에바 에스파냐의 옛 사제들이 점을 칠 때 들여다보던 검은 돌 거울.' },
  coral:     { nm:'붉은 산호 부적', slot:'chm', g:'r', fx:{ luck:.15, trade:.02 }, price:950, shop:['me'], ds:'지중해의 붉은 산호를 깎아 만든 부적.' },
  pearl:     { nm:'흑진주', slot:'chm', g:'e', fx:{ luck:.20, trade:.04 }, ds:'남쪽 바다에서 난다는 검은 진주.' },
  thomas:    { nm:'성 토마스의 십자가', slot:'chm', g:'l', fx:{ luck:.30, hp:30 }, ds:'사도 토마스가 인도로 가는 길에 소코트라에 남겼다고 전해지는 십자가.' },
  smaria:    { nm:'산타 마리아호의 종', slot:'chm', g:'l', fx:{ luck:.25, speed:.05, sup:.10 }, ds:'1492년 크리스마스 밤, 에스파뇰라 북쪽 여울에서 부서진 콜럼버스의 기함 산타 마리아호에 달려 있던 종이라 전해진다.' },
  // ---- 소모품 ----
  // ---- 보물지도 (영웅): 이것이 있어야 그 탐험지에서 전설을 찾을 수 있음 · 새 이야기마다 절반은 아무 항구 잡화점(비쌈), 나머지는 아무 탐험지에 숨겨짐 (Maps) ----
  // port·mapDrop(SITES)은 예전 저장에서 쓰던 원래 자리
  tmap_kibir:   { nm:'알카세르 키비르의 지도', map:'kibir', g:'e', price:3200, port:'seville', ds:'1578년 전장 어딘가에 왕의 검이 묻힌 자리를 표시한 낡은 지도.' },
  tmap_socotra: { nm:'소코트라의 순례 지도', map:'socotra', g:'e', price:3200, port:'cochin', ds:'사도 토마스의 십자가가 남은 곳을 그린 순례자의 지도.' },
  tmap_makran:  { nm:'마크란 성채의 설계도', map:'makran', g:'e', price:3600, port:'hormuz', ds:'무너진 페르시아 성채의 지하 통로가 그려진 양피지.' },
  tmap_pasai:   { nm:'정화 함대의 항해도', map:'pasai', g:'e', price:3600, port:'malacca', ds:'200년 전 명나라 대함대가 무언가를 묻은 자리가 적힌 항해도.' },
  tmap_mactan:  { nm:'마젤란 선원의 일지', map:'mactan', g:'e', price:4000, port:'manila', ds:'막탄에서 살아남은 선원이 마젤란의 물건을 숨긴 곳을 적어 둔 일지.' },
  tmap_navidad: { nm:'라 나비다드의 해도', map:'navidad', g:'e', price:3800, ds:'콜럼버스가 처음 세운 마을과 산타 마리아호가 부서진 여울을 그린 빛바랜 해도.' },
  tmap_kumano:  { nm:'구마노 폐사찰의 그림', map:'kumano', g:'e', price:4000, port:'sakai', ds:'저주받은 칼이 봉인된 자리를 그린 오래된 절 그림.' },
  repair:    { nm:'수리 자재', use:'repair', g:'c', price:60, shop:ALL, ds:'선체와 돛의 파손을 일부 수리한다.' },
  medicine:  { nm:'약 상자', use:'medicine', g:'u', price:150, shop:['eu', 'in', 'cn', 'am'], ds:'다친 선원(해전·탐험에서 다친 사람) 3명까지 다시 일하게 한다.' },
};
const FX_NM = { atk:'공격', hp:'체력', speed:'속도', find:'탐험', sup:'식량·물 절약', luck:'행운', trade:'교역' };
const fxText = it => it.use || !it.fx ? it.ds : Object.entries(it.fx).map(([k, v]) => k === 'hp' ? `${FX_NM[k]} ${v > 0 ? '+' : ''}${v}` : `${FX_NM[k]} +${Math.round(v*100)}%`).join(' · ');
const gname = it => `<b style="color:${GRADES[it.g].col}">${it.nm}</b>`; // 등급은 글자색으로만 보여 줌
const itemKind = it => it.slot ? SLOTS[it.slot] : it.map ? '보물지도' : '소모품';

const Items = {
  init(){
    if(!save.inv || typeof save.inv !== 'object') save.inv = {};
    if(!save.eq) save.eq = { ...HEROES[HERO_ID()].eq };
    if(!save.sites) save.sites = {};
    // 비상 식량은 없어졌어요 (선원 수십 명의 며칠치 식량은 주머니에 안 들어가요): 산 값을 돌려줌
    if(save.inv.ration){ save.rationBack = save.inv.ration * 45; save.gold += save.rationBack; delete save.inv.ration; } // ui.js spaceNote가 알려 줌
  },
  count: id => save.inv[id] || 0,
  add(id, n = 1){ save.inv[id] = (save.inv[id] || 0) + n; persist(); },
  take(id, n = 1){ if(!save.inv[id]) return; save.inv[id] -= n; if(save.inv[id] <= 0) delete save.inv[id]; persist(); },
  // 장착한 장비 효과 합
  fx(k){ return Object.values(save.eq).reduce((a, id) => a + ((id && ITEMS[id].fx && ITEMS[id].fx[k]) || 0), 0); },
  equip(id){
    const it = ITEMS[id]; if(!it.slot || !this.count(id)) return;
    const old = save.eq[it.slot]; this.take(id); save.eq[it.slot] = id;
    if(old) this.add(old);
    persist();
  },
  unequip(slot){ const id = save.eq[slot]; if(!id) return; save.eq[slot] = null; this.add(id); },
  use(id){
    const sea = seaScene(), pl = sea.player, it = ITEMS[id];
    if(!this.count(id)) return;
    if(it.use === 'repair'){
      if(pl.hull >= pl.maxHull && pl.sail >= 100){ toast('선체와 돛이 이미 멀쩡해요'); return; }
      const r = Items.fix(pl, 1); toast(`수리 자재로 고쳤어요 · 선체 +${r.hull} · 돛 +${r.sail}`);
    }
    if(it.use === 'medicine'){ // 다친 선원만 치료 (굶주림·괴혈병으로 쓰러지거나 달아난 선원은 못 돌아옴)
      const n = Math.min(3, Hurt.n());
      if(n <= 0){ toast('다친 선원이 없어요'); return; }
      pl.crew += n; save.hurt -= n; toast(`다친 선원 ${n}명이 다시 일어났어요${Hurt.n() ? ` · 아직 다친 선원 ${Hurt.n()}명` : ''}`);
    }
    this.take(id);
    hudBars(pl); // 왼쪽 위 계기판에 바로 반영
  },
  // 수리 자재: 선체 +20 × (쉬는 동료 수 + 1) (일손), 돛 +20%. 바다에 떠다니는 수리 자재는 절반(k = 0.5)
  fix(pl, k){
    const h0 = pl.hull, s0 = pl.sail;
    pl.hull = Math.min(pl.maxHull, pl.hull + 20 * (Crew.idle() + 1) * k);
    pl.sail = Math.min(100, pl.sail + 20 * k);
    if(pl.torn && pl.sail >= 50){ pl.torn = false; pl.img.setTexture(pl.key); }
    return { hull:Math.round(pl.hull - h0), sail:Math.round(pl.sail - s0) };
  },
  // 파는 값: 가게 값의 40% · 전설은 4800 · 보물지도와 아버지의 물건은 팔 수 없음
  sellPrice(id){ const it = ITEMS[id]; if(it.nosell || it.map) return 0; return Math.floor((it.price || { c:60, u:200, r:500, e:1200, l:12000 }[it.g]) * 0.4); },

  // 등급 뽑기: tier 1~4, luck만큼 한 번 더 뽑아 좋은 쪽
  // explore: 탐험지 표 (희귀 이상이 더 드묾)
  rollGrade(tier, explore){
    const T = (explore ? { 1:[72, 25, 3, 0], 2:[45, 42, 11, 2], 3:[25, 45, 24, 6], 4:[10, 45, 35, 10] }
                       : { 1:[60, 30, 9, 1], 2:[30, 40, 22, 8], 3:[10, 35, 35, 20], 4:[0, 25, 45, 30] })[Math.min(4, Math.max(1, tier))];
    const once = () => { let r = Math.random() * 100; for(let i = 0; i < 4; i++){ r -= T[i]; if(r <= 0) return i; } return 3; };
    let g = once();
    if(Math.random() < this.fx('luck') + 0.05*seatVal('sur')) g = Math.max(g, once());
    return GRADE_ORDER[g];
  },
  // 그 등급의 물건 하나 (전설·아버지 단검 제외, 일반 등급은 소모품도 나옴)
  rollItem(tier, explore){
    const g = this.rollGrade(tier, explore);
    const pool = Object.keys(ITEMS).filter(id => ITEMS[id].g === g && id !== 'fdagger' && id !== 'bcompass' && !ITEMS[id].map); // 보물지도는 정해진 곳에서만
    return pool[Math.floor(Math.random() * pool.length)];
  },
  // 백병전 승리 전리품: 보통 25%, 보스는 반드시 좋은 물건
  boardingDrop(e){
    const boss = !!e.bossId;
    if(!boss && Math.random() > 0.25) return;
    const id = this.rollItem(boss ? 3 : 1); this.add(id);
    setTimeout(() => toast(`전리품: ${ITEMS[id].nm} (${GRADES[ITEMS[id].g].nm})`), 1400);
  },
};
Items.init();

// ---------- 잡화점 ----------
let shopMode = 'buy';
const regionOf = portId => Object.keys(REG).filter(r => REG[r].includes(portId));
function shopItems(portId){
  const rs = regionOf(portId);
  return Object.keys(ITEMS).filter(id => ITEMS[id].price && (
    (ITEMS[id].shop && ITEMS[id].shop.some(r => rs.includes(r))) ||
    (ITEMS[id].map && Maps.portOf(id) === portId && Explore.mapForSale(id)))); // 보물지도: 그 항구에 한 장뿐
}
function renderItemShop(){
  const p = seaScene().inPort;
  $('isGold').textContent = save.gold;
  $('isTitle').textContent = `${p.nm} 잡화점`;
  document.querySelectorAll('#isTabs button').forEach(b => b.classList.toggle('on', b.dataset.m === shopMode));
  const row = (id, btn) => { const it = ITEMS[id]; return `<div class="iRow"><div class="ii">${gname(it)} <small>${itemKind(it)}</small><div class="fx">${fxText(it)}</div><div class="ds">${it.slot ? it.ds : ''}</div></div>${btn}</div>`; };
  if(shopMode === 'buy'){
    $('isList').innerHTML = shopItems(p.id).map(id => {
      const it = ITEMS[id], c = Items.count(id) + Object.values(save.eq).filter(x => x === id).length;
      return row(id, `<button data-buy="${id}" ${save.gold < it.price ? 'disabled' : ''}>${it.price} 금화${c ? `<small>가진 것 ${c}</small>` : ''}</button>`);
    }).join('') + '<p class="rTip">영웅·전설 등급은 가게에서 팔지 않아요 (보물지도만 어느 항구 잡화점에 한 장씩 숨어 있어요). 탐험지나 백병전에서 찾아보세요.</p>';
  } else {
    const ids = Object.keys(save.inv);
    $('isList').innerHTML = ids.length ? ids.map(id => {
      const v = Items.sellPrice(id);
      return row(id, v ? `<button data-sell="${id}">${v} 금화에 팔기<small>${save.inv[id]}개</small></button>` : '<button disabled>팔 수 없음</button>');
    }).join('') : '<p class="tNone">팔 물건이 없어요. (장착한 장비는 먼저 빼야 팔 수 있어요)</p>';
  }
}
$('isTabs').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if(!b) return; shopMode = b.dataset.m; renderItemShop(); });
$('isList').addEventListener('click', e => {
  const buy = e.target.closest('[data-buy]'), sell = e.target.closest('[data-sell]');
  if(buy){ const id = buy.dataset.buy, it = ITEMS[id]; if(save.gold < it.price) return; addGold(-it.price); Items.add(id); if(it.map) Explore.gotMap(id); toast(`${it.nm} 구입`); }
  if(sell){
    const id = sell.dataset.sell, v = Items.sellPrice(id); if(!v) return;
    const doSell = () => { Items.take(id); addGold(v); toast(`${ITEMS[id].nm} 판매 +${v} 금화`); renderItemShop(); };
    if(ITEMS[id].g === 'l'){ askConfirm({ title:`${ITEMS[id].nm}${josa(ITEMS[id].nm, '을', '를')} 팔까요?`, text:`전설 물건은 다시 구할 수 없어요. ${v} 금화를 받아요.`, yes:'팔기' }, doSell); return; } // 전설은 한 번 더 물어봄
    doSell(); return;
  }
  renderItemShop();
});
$('pShop').addEventListener('click', () => { $port.hidden = true; shopMode = 'buy'; renderItemShop(); $('itemShop').hidden = false; });
$('isClose').addEventListener('click', () => { $('itemShop').hidden = true; portStatus(); $port.hidden = false; });

// ---------- 배 상태창의 장비 탭 ----------
function renderItemsPane(){
  $('rEq').innerHTML = Object.entries(SLOTS).map(([slot, nm]) => {
    const id = save.eq[slot], it = id && ITEMS[id];
    return `<div class="rSeat eq${it ? '' : ' empty'}"><span class="rFace none slotIcon">${{ wpn:'⚔', arm:'🛡', tool:'🧭', chm:'✦' }[slot]}</span>
      <div><span class="sn">${nm}</span>${it ? gname(it) : '<b>비어 있음</b>'}<small>${it ? fxText(it) : '아래 목록에서 장착'}</small></div>
      ${it ? `<button class="mini" data-un="${slot}">빼기</button>` : ''}</div>`;
  }).join('');
  const ids = Object.keys(save.inv).sort((a, b) => GRADE_ORDER.indexOf(ITEMS[b].g) - GRADE_ORDER.indexOf(ITEMS[a].g));
  $('rInv').innerHTML = ids.length ? ids.map(id => {
    const it = ITEMS[id];
    const btn = it.use ? `<button class="primary" data-use="${id}">쓰기</button>` : `<button class="primary" data-eq="${id}">장착</button>`;
    return `<div class="rMate"><div class="mi"><div class="mn">${gname(it)} <small>${itemKind(it)} · ${save.inv[id]}개</small></div>
      <div class="sk"><span class="hi">${fxText(it)}</span></div><div class="ms">${it.slot ? it.ds : it.use === 'medicine' ? `지금 다친 선원 ${Hurt.n()}명` : ''}</div></div>${btn}</div>`;
  }).join('') : '<p class="rTip">가진 물건이 없어요. 항구 잡화점에서 사거나, 탐험지와 백병전에서 얻을 수 있어요.</p>';
  const hpB = Items.fx('hp'), atkB = Items.fx('atk');
  $('rEqSum').textContent = `선장 체력 ${90 + hpB} · 공격 +${Math.round(atkB*100)}%`;
}
$('rEq').addEventListener('click', e => { const b = e.target.closest('[data-un]'); if(!b) return; Items.unequip(b.dataset.un); renderItemsPane(); renderRoom(); }); // 빼면 속도 등 바로 다시 표시
$('rInv').addEventListener('click', e => {
  const eq = e.target.closest('[data-eq]'), use = e.target.closest('[data-use]');
  if(eq){ Items.equip(eq.dataset.eq); toast(`${ITEMS[eq.dataset.eq].nm} 장착`); }
  if(use) Items.use(use.dataset.use);
  renderItemsPane(); renderRoom();
});
let roomTab = 'seats';
function showRoomTab(t){
  roomTab = t;
  document.querySelectorAll('#rTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  $('rSeatPane').hidden = t !== 'seats'; $('rItemPane').hidden = t !== 'items'; $('rLogPane').hidden = t !== 'log';
  if(t === 'items') renderItemsPane();
  if(t === 'log') renderLog();
}
$('rTabs').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if(b) showRoomTab(b.dataset.t); });

// ================= 탐험지 =================
// 바다 위 좌표(해안 바로 앞) · tier: 물건 등급 · legend: 깊이 탐험해 성공하면 얻는 전설 아이템
const SITES = [
  { id:'kibir', nm:'알카세르 키비르 옛 전장', lon:-6.5, lat:35.0, tier:2, legend:'sebastiao',
    intro:'모로코 해안. 모래 언덕 너머로 1578년 포르투갈 왕의 군대가 무너진 들판이 펼쳐져 있다.',
    hint:'아버지도 여기서 싸우셨지요… 왕의 검이 아직 어딘가 묻혀 있다는 소문이 있습니다.',
    hintB:'포르투갈 왕이 여기서 사라졌지요. 왕의 검이 아직 어딘가 묻혀 있다는 소문이 있습니다.',
    rumor:'모로코 해안, 알카세르 키비르 들판엔 아직도 그날의 칼과 갑옷이 묻혀 있다더군.' },
  { id:'canary', nm:'카나리아 화산 동굴', lon:-16.0, lat:28.0, tier:1, mapDrop:'tmap_kibir',
    intro:'검은 화산암 절벽에 커다란 동굴 입구가 뚫려 있다. 옛 섬 원주민이 살던 곳이라 한다.',
    rumor:'카나리아 섬 화산 아래 옛 원주민 동굴이 있다네. 들어갔다 나온 사람은 별로 없지.' },
  { id:'guinea', nm:'기니 해안 난파선', lon:-14.2, lat:9.5, tier:1, mapDrop:'tmap_socotra',
    intro:'맹그로브 숲 사이에 반쯤 썩은 배 한 척이 비스듬히 박혀 있다.',
    rumor:'기니 해안 맹그로브 숲에 오래된 난파선이 박혀 있다더군.' },
  { id:'skeleton', nm:'해골 해안', lon:12.9, lat:-20.0, tier:2,
    intro:'안개 낀 사막 해안. 모래 위에 고래 뼈와 부서진 배의 갈비뼈가 하얗게 널려 있다.',
    rumor:'앙골라 남쪽 사막 해안엔 배들이 수없이 부서졌지. 해골 해안이라 부른다네.' },
  { id:'madag', nm:'마다가스카르 옛 교역소', lon:43.9, lat:-17.0, tier:2, mapDrop:'tmap_makran',
    intro:'덩굴에 덮인 돌담. 오래전 아랍 상인들이 세운 교역소의 폐허다.',
    rumor:'마다가스카르 서쪽 해안에 아랍 상인들이 버리고 간 교역소가 있다더군.' },
  { id:'socotra', nm:'소코트라 용혈수 숲', lon:54.0, lat:12.0, tier:2, legend:'thomas',
    intro:'우산처럼 생긴 기묘한 나무들이 언덕을 덮고 있다. 줄기에서 피처럼 붉은 진이 흐른다.',
    hint:'사도 토마스가 인도로 가다 이 섬에 십자가를 남겼다는 전설이 있습니다.',
    rumor:'아덴 앞바다 소코트라 섬엔 피를 흘리는 나무가 자란다네. 옛 기독교인 마을도 있었다지.' },
  { id:'makran', nm:'마크란 해안 옛 성채', lon:60.5, lat:24.8, tier:3, legend:'immortal',
    intro:'메마른 해안 절벽 위, 무너진 페르시아 성채가 바다를 내려다본다.',
    hint:'옛 페르시아 왕을 지키던 \'불사 부대\'의 갑옷이 이 성채 지하에 있다는 이야기가 있습니다.',
    rumor:'호르무즈 동쪽 마크란 해안에 아주 오래된 페르시아 성채가 있다더군.' },
  { id:'trinco', nm:'트링코말리 바위 신전', lon:81.8, lat:8.6, tier:2, mapDrop:'tmap_pasai',
    intro:'실론 동쪽 해안. 바다로 튀어나온 바위 위에 오래된 신전의 돌기둥이 서 있다.',
    rumor:'실론 동쪽 트링코말리 바위 위에 천 년 된 신전이 있다네.' },
  { id:'pasai', nm:'수마트라 정화의 비석', lon:97.3, lat:5.6, tier:3, legend:'zhenghe',
    intro:'수마트라 북쪽 해안. 이끼 낀 비석에 한자가 새겨져 있다. 200년 전 명나라 대함대가 다녀간 흔적이다.',
    hint:'정화의 함대가 이곳에 무언가를 묻었다는 이야기가 전해집니다.',
    rumor:'아체 동쪽 해안에 명나라 대함대가 세운 비석이 있다더군. 정화라던가.' },
  { id:'borneo', nm:'보르네오 밀림의 강', lon:108.8, lat:1.5, tier:3, mapDrop:'tmap_mactan',
    intro:'흙탕물 강이 밀림 속으로 굽이쳐 들어간다. 강가에 해골이 걸린 긴 집이 보인다.',
    rumor:'보르네오 서쪽 강을 거슬러 가면 금과 보석이 나온다는데, 돌아온 사람이 드물지.' },
  { id:'taiwan', nm:'타이완 해적 소굴', lon:119.9, lat:22.8, tier:3, mapDrop:'tmap_kumano',
    intro:'모래톱 뒤로 숨겨진 작은 만. 버려진 해적선들과 무너진 목책이 보인다.',
    rumor:'월항 동쪽 큰 섬(타이완) 남쪽에 옛 해적 두목의 소굴이 있었다더군.' },
  { id:'mactan', nm:'막탄 섬', lon:124.2, lat:9.6, tier:3, legend:'magellan',
    intro:'야자수가 늘어선 작은 섬. 1521년 이곳에서 세계 일주를 하던 마젤란이 쓰러졌다.',
    hint:'마젤란의 항해 도구가 이 섬 어딘가에 남아 있다는 소문이 있습니다.',
    rumor:'마닐라 남쪽 막탄 섬은 마젤란이 죽은 곳이지. 그의 물건이 아직 남아 있다는 말이 있어.' },
  { id:'kumano', nm:'구마노 산속 폐사찰', lon:136.1, lat:33.3, tier:3, legend:'muramasa',
    intro:'기이반도 남쪽. 깊은 숲 계단 끝에 버려진 절이 있다. 바람에 풍경 소리만 들린다.',
    hint:'이 절에 저주받은 칼이 봉인되어 있다는 이야기가 있습니다. 함부로 손대지 말라고들 하지요.',
    rumor:'사카이 남쪽 구마노 산속 버려진 절에 저주받은 칼이 잠들어 있다더군.' },
  // ---- 신대륙 · 카리브해 ----
  { id:'margarita', nm:'마르가리타 진주 어장', lon:-63.9, lat:11.05, tier:1,
    intro:'맑은 바닷물 아래로 진주조개 밭이 펼쳐져 있다. 물가에는 버려진 잠수부 오두막이 늘어서 있다.',
    rumor:'베네수엘라 앞 마르가리타 섬 바다엔 진주조개가 가득하다더군. 너무 캐서 요즘은 뜸하다지만.' },
  { id:'tulum', nm:'툴룸 마야 성벽 도시', lon:-87.45, lat:20.2, tier:2,
    intro:'바다를 내려다보는 절벽 위에 돌담으로 둘러싼 옛 마야 도시가 서 있다. 신전 꼭대기에 아직 색이 남아 있다.',
    rumor:'유카탄 동쪽 바닷가 절벽 위에 마야 사람들이 버린 돌 도시가 있다네.' },
  { id:'keys', nm:'플로리다 산호 열도', lon:-81.0, lat:24.75, tier:2,
    intro:'끝없이 이어진 낮은 산호섬 사이로 부서진 배의 갈비뼈가 드러나 있다. 은 함대가 지나는 길목이다.',
    rumor:'플로리다 끝 산호섬들엔 폭풍에 부서진 은 함대의 배가 수두룩하다더군.' },
  { id:'darien', nm:'다리엔의 버려진 도시', lon:-77.15, lat:8.15, tier:2,
    intro:'밀림이 삼켜 버린 돌담과 성당 터. 70년 전 신대륙 본토에 처음 세운 스페인 도시가 버려진 곳이다.',
    rumor:'포르투벨류 동쪽 다리엔 밀림에 오래전 버려진 스페인 도시가 있다네. 발보아가 거기서 남쪽 바다를 보러 떠났지.' },
  { id:'silverbank', nm:'은의 여울', lon:-69.8, lat:20.55, tier:3,
    intro:'파도 아래로 산호초가 칼날처럼 솟아 있다. 바닥에 녹슨 대포와 깨진 상자가 흩어져 있다.',
    rumor:'에스파뇰라 북쪽 바다에 배를 잡아먹는 산호 여울이 있다네. 은을 싣고 가라앉은 배가 많다지.' },
  { id:'navidad', nm:'라 나비다드 옛터', lon:-72.3, lat:19.85, tier:3, legend:'smaria',
    intro:'에스파뇰라 북쪽 해안. 맹그로브 너머 모래톱에 불탄 목책 자국이 남아 있다. 콜럼버스가 처음 세운 마을 터다.',
    hint:'1492년 크리스마스 밤, 콜럼버스의 기함 산타 마리아호가 이 앞 여울에서 부서졌다고 합니다. 그 배의 종이 아직 모래 속에 있다는 이야기가 있습니다.',
    rumor:'에스파뇰라 북쪽 해안에 콜럼버스가 처음 세운 마을 터가 있다네. 다들 저주받은 곳이라고 피하지.' },
];
const SITE_FIND_R = 320, SITE_NEAR = 85, SITE_WAIT = 150, DEEP_DAYS = 3, SAFE_DAYS = 1, SITE_FRESH = 120; // SITE_NEAR: 탐험 버튼이 뜨는 거리 · 다시 탐험: 성공 4~6개월, 실패 3~4개월 (st.wait)
for(const s of SITES){
  const [x, y] = geo(s.lon, s.lat); s.x = x; s.y = y;
  const near = PORTS.slice().sort((a, b) => Math.hypot(a.lon - s.lon, a.lat - s.lat) - Math.hypot(b.lon - s.lon, b.lat - s.lat))[0];
  s.zone = ZONE[near.id]; // 같은 지역 항구 주점에서 소문을 들을 수 있음
}
// 이야기에서 들은 탐험지 (곁가지 이야기가 그곳을 말해 줌)
const STORY_SITES = { kibir:() => !!(save.side && save.side.sebastian) };

// ---------- 보물지도 자리 ----------
// 새 이야기를 시작할 때 정함: 보물지도 N장 중 round(N/2)장은 아무 항구 잡화점, 나머지는 아무 탐험지(그 지도가 가리키는 곳 말고)
// save.mapPlace = { tmap_x:{ port:'goa' } 또는 { site:'borneo' } } · 예전 저장은 원래 자리(ITEMS.port · SITES.mapDrop) 그대로
// 전설이 늘어도 ITEMS에 map이 붙은 지도를 모두 찾아 자리를 정함 (나중에 생긴 지도도 비어 있으면 채움)
const Maps = {
  ids: () => Object.keys(ITEMS).filter(id => ITEMS[id].map),
  pick: a => a[Math.floor(Math.random() * a.length)],
  // 예전 저장: 항구와 탐험지 두 곳 모두에서 나옴
  legacy(){ const P = {}; for(const id of this.ids()){ const s = SITES.find(x => x.mapDrop === id); if(ITEMS[id].port || s) P[id] = { port:ITEMS[id].port, site:s && s.id }; } return P; },
  // ids를 무작위로 다시 놓음 (되도록 서로 다른 항구·탐험지에)
  place(ids){
    const P = save.mapPlace || (save.mapPlace = {});
    const list = ids.slice().sort(() => Math.random() - 0.5), nPort = Math.round(list.length / 2);
    const others = Object.entries(P).filter(([id]) => !list.includes(id)).map(([, v]) => v);
    const usedP = new Set(others.map(v => v.port).filter(Boolean)), usedS = new Set(others.map(v => v.site).filter(Boolean));
    list.forEach((id, i) => {
      if(i < nPort){
        const free = PORTS.filter(p => !usedP.has(p.id)), p = this.pick(free.length ? free : PORTS);
        usedP.add(p.id); P[id] = { port:p.id };
      } else {
        const ok = SITES.filter(x => !x.legend), free = ok.filter(x => !usedS.has(x.id)), x = this.pick(free.length ? free : ok); // 전설이 있는 탐험지에는 어떤 지도도 숨기지 않음
        usedS.add(x.id); P[id] = { site:x.id };
      }
    });
    persist();
  },
  init(){
    if(!save.mapPlace) save.mapPlace = save.introSeen ? this.legacy() : {}; // 하던 게임은 원래 자리 · 새 게임은 아래에서 무작위
    // 전설 탐험지에 숨겨진 지도(예전 규칙)는 아직 못 찾았으면 다른 곳으로 옮김
    const onLegend = this.ids().filter(id => { const v = save.mapPlace[id]; const st = v && v.site && SITES.find(x => x.id === v.site); return st && st.legend && this.free(id); });
    const missing = this.ids().filter(id => !save.mapPlace[id]);
    if(missing.length || onLegend.length) this.place([...missing, ...onLegend]);
  },
  free(id){ return !(save.mapsGot || {})[id] && !(save.inv && save.inv[id]); }, // 아직 아무도 못 찾은 지도
  portOf(id){ return (save.mapPlace[id] || {}).port; },
  atSite(s){ return this.ids().filter(id => (save.mapPlace[id] || {}).site === s.id); },
  // 해전 패배로 잃은 지도는 다시 무작위로 놓음 (다시 살 수 있게)
  lost(ids){ if(!ids.length) return; for(const id of ids) if(save.mapsGot) delete save.mapsGot[id]; this.place(ids); },
};
Maps.init();

const Explore = {
  st(id){ return save.sites[id] || (save.sites[id] = {}); },
  wait(s){ const st = this.st(s.id), t = st.last; return t === undefined ? 0 : Math.max(0, (st.wait || SITE_WAIT) - (save.day - t)); },
  chance(deep){ return Math.min(0.95, (deep ? 0.55 : 0.8) + 0.05*seatVal('sur') + Items.fx('find')); },

  // 바다 위 표시
  draw(sea){
    if(!sea.siteG){ sea.siteG = sea.add.graphics().setDepth(2); sea.siteLabels = {}; }
    const g = sea.siteG; g.clear();
    for(const s of SITES){
      const f = !!this.st(s.id).found;
      if(!sea.siteLabels[s.id]) sea.siteLabels[s.id] = sea.add.text(s.x, s.y - 34, s.nm, { fontFamily:FONT, fontSize:'16px', fontStyle:'bold', color:'#e8c172', stroke:'#0b1e26', strokeThickness:4 }).setOrigin(0.5).setDepth(3);
      sea.siteLabels[s.id].setVisible(f);
      if(!f) continue;
      const done = s.legend && this.st(s.id).legend;
      g.lineStyle(2, 0xe8c172, .6).strokeCircle(s.x, s.y, 26);
      g.fillStyle(done ? 0x8a7a5a : 0xe8c172, 1).fillTriangle(s.x, s.y - 14, s.x + 10, s.y, s.x - 10, s.y).fillTriangle(s.x, s.y + 14, s.x + 10, s.y, s.x - 10, s.y);
      g.lineStyle(2, 0x2a1a0c, 1).strokeTriangle(s.x, s.y - 14, s.x + 10, s.y, s.x - 10, s.y).strokeTriangle(s.x, s.y + 14, s.x + 10, s.y, s.x - 10, s.y);
    }
  },
  discover(sea, s){
    this.st(s.id).found = true; persist(); this.draw(sea);
    toast(`탐험지 발견: ${s.nm}`);
  },
  // 바다에서 매 프레임: 발견, 탐험 버튼
  update(sea, pl, enemyD){
    // 발견: 이야기나 같은 지역 소문으로 들은 곳 + 측량사의 측량과 파수꾼의 관측을 합쳐 4 이상 + 찾는 거리 안
    const r = Admin.siteR() * (1 + 0.02*seatVal('look') + Items.fx('find')), eyes = seatVal('sur') + seatVal('look'); // 찾는 거리: 기본 160 (테스트 모드 '기본 시야')
    let near = null, nd = Infinity;
    for(const s of SITES){
      const d = Math.hypot(s.x - pl.img.x, s.y - pl.img.y);
      if(d < r && !this.st(s.id).found && this.heard(s) && sea.seaLine(pl.img.x, pl.img.y, s.x, s.y, 60)){ // 섬·반도 건너편이면 안 보임 (해안 60px는 땅이어도 됨)
        if(eyes > 3) this.discover(sea, s);
        else if(!(sea.siteMiss || (sea.siteMiss = {}))[s.id]){ sea.siteMiss[s.id] = true; toast(`이 근처에 ${s.nm}이 있다던데… 측량사와 파수꾼의 눈이 더 필요해요 (측량+관측 4 이상)`); }
      }
      if(d < SITE_NEAR && d < nd && this.st(s.id).found){ near = s; nd = d; }
    }
    const ok = pl.alive && near && enemyD > 600 ? near : null, key = ok ? ok.id : null;
    if(key !== sea.siteShown){
      sea.siteShown = key;
      const b = $('exploreBtn'); b.hidden = !ok;
      if(ok){ b.textContent = `🧭 ${ok.nm} 탐험`; b.classList.remove('off'); } // 언제든 탐험할 수 있음 (너무 일찍 오면 소득이 없음)
    }
    sea.nearSite = ok;
  },

  // 지난 탐험 뒤 며칠 지났는지로 짐작만 알려 줌 (정확한 날짜는 안 알려 줌)
  freshLine(s){
    const t = this.st(s.id).last; if(t === undefined) return null;
    return save.day - t <= SITE_FRESH ? '얼마 전에 뒤진 곳이다. 지금 가 봐야 별 소득이 없을 것 같다.' : '한동안 아무도 손대지 않은 것 같다. 탐험해 보는 게 좋겠다.';
  },
  start(sea, s){
    sea.gasId = null; held.L = held.R = false;
    const fresh = this.freshLine(s);
    const pct = d => Math.round(this.chance(d) * 100) + '%';
    const legendLeft = s.legend && !this.st(s.id).legend && this.hasMap(s); // 전설 이야기는 보물지도가 있을 때만
    Dialog.playLines([
      ['narr', s.intro],
      ...(fresh ? [['narr', fresh]] : []),
      ...(legendLeft ? [['manuel', save.hero === 'blom' && s.hintB ? s.hintB : s.hint], ['sys', `${ITEMS['tmap_' + s.id].nm}가 이곳을 가리키고 있다.`]] : []),
      ['sys', `깊이 탐험: ${DEEP_DAYS}일 · 성공 ${pct(true)} / 가볍게: ${SAFE_DAYS}일 · 성공 ${pct(false)}${legendLeft ? ' · 전설은 깊이 탐험해야 찾을 수 있어요' : ''}`],
      { choice:[
        { t:`깊이 들어간다 (${DEEP_DAYS}일 · 위험하지만 좋은 물건)`, reply:[{ run:() => this.result(sea, s, true) }] },
        { t:`가장자리만 살핀다 (${SAFE_DAYS}일 · 안전)`, reply:[{ run:() => this.result(sea, s, false) }] },
        { t:'그냥 지나간다', reply:[] },
      ]},
    ]);
  },
  result(sea, s, deep){
    const pl = sea.player, days = deep ? DEEP_DAYS : SAFE_DAYS, st = this.st(s.id);
    // 다시 탐험할 때가 안 됐는데 왔으면: 성공해도 금화 조금(상태 +1)뿐 · 실패면 실패 · 다시 기다리는 시간도 처음부터
    //  · 보물지도를 들고 깊이 들어가면 성공했을 때 전설(반쯤) 아니면 금화 조금
    //  · 금화 조금일 때, 이 탐험지에 숨은 보물지도가 남아 있으면 가끔(5%) 같이 나옴
    const early = this.wait(s) > 0;
    Supply.day(days); Calendar.add(days);
    const ok = Math.random() < this.chance(deep);
    if(early && ok){
      st.last = save.day; st.wait = 120 + Math.floor(Math.random() * 61); persist(); sea.siteShown = null;
      Cond.add(1);
      if(deep && s.legend && !st.legend && this.hasMap(s) && Math.random() < 0.5) return [...this.giveLegend(sea, s, st), ['sys', `${days}일이 지났다`]];
      const gold = Math.round((5 + Math.random() * 15) * s.tier * (deep ? 2 : 1)); addGold(gold);
      const out = [['narr', '이미 누가 다 뒤지고 간 자리다. 바닥에 흘린 동전 몇 닢만 주웠다.']], got = [];
      const mds = Maps.atSite(s).filter(id => this.mapForSale(id)), md = mds[Math.floor(Math.random() * mds.length)];
      if(md && Math.random() < 0.05){ Items.add(md); this.gotMap(md); got.push(ITEMS[md].nm); out.push(['narr', '돌아 나오는 길에, 바위틈에 끼워 둔 가죽 통에서 낡은 지도 한 장이 나왔다.']); }
      out.push(['sys', `${days}일이 지났다 · ${got.length ? got.join(', ') + ' · ' : ''}금화 +${gold}`]);
      return out;
    }
    // 다시 탐험: 성공하면 4~6개월, 실패하면 3~4개월 뒤
    st.last = save.day; st.wait = ok ? 120 + Math.floor(Math.random() * 61) : 90 + Math.floor(Math.random() * 31); persist(); sea.siteShown = null;
    Cond.add(ok ? 5 : -20); // 선원 컨디션 (실패하면 크게 지침)
    if(!ok){ // 실패 패널티 (예전의 2배): 컨디션 -20 · 깊이 탐험이면 선원 2~4명 부상, 선체 -20%
      if(!deep) return [['narr', '해안을 한참 뒤졌지만 쓸 만한 것은 나오지 않았다. 헛걸음에 다들 지쳤다.'], ['sys', `${days}일이 지났다 · 선원들이 많이 지쳤다`]];
      const lost = Math.min(Math.max(0, pl.crew - 3), 2 * (1 + Math.floor(Math.random() * 2)));
      pl.crew -= lost; Hurt.add(lost); pl.hull = Math.max(1, Math.round(pl.hull - pl.maxHull * 0.2));
      return [
        ['narr', Math.random() < 0.5 ? '깊이 들어간 탐험대가 길을 잃었다. 겨우 돌아왔지만 다친 사람이 많다.' : '어둠 속에서 누군가 탐험대를 덮쳤다! 허겁지겁 배로 도망쳐 왔다.'],
        ['sys', `${days}일이 지났다 · 선원 ${lost}명 부상 (약 상자로 치료) · 선체가 상했다`],
      ];
    }
    // 성공
    const out = [], got = [];
    if(deep && s.legend && !st.legend && this.hasMap(s) && Math.random() < 0.5){ // 보물지도가 있으면 깊이 탐험해서 반쯤 확률로
      out.push(...this.giveLegend(sea, s, st)); got.push(ITEMS[s.legend].nm);
    } else {
      const n = deep ? 2 : 1;
      for(let i = 0; i < n; i++){ const id = Items.rollItem(s.tier + (deep ? 1 : 0), true); Items.add(id); got.push(`${ITEMS[id].nm}(${GRADES[ITEMS[id].g].nm})`); }
      out.push(['narr', deep ? '탐험대가 짐을 잔뜩 지고 돌아왔다. 깊은 곳에 숨겨진 물건들이다.' : '해안 가까이에서 쓸 만한 물건을 찾아냈다.']);
    }
    const mds = Maps.atSite(s).filter(id => this.mapForSale(id)), md = mds[Math.floor(Math.random() * mds.length)];
    if(md && Math.random() < (deep ? 0.175 : 0.06)){ // 이 탐험지에 숨겨진 다른 탐험지의 보물지도
      Items.add(md); this.gotMap(md); got.push(`${ITEMS[md].nm}(영웅)`);
      out.push(['narr', '돌 틈에 끼워 둔 기름 먹인 가죽 통에서, 낡은 지도 한 장이 나왔다.']);
    }
    const gold = Math.round((20 + Math.random() * 40) * s.tier * (deep ? 2 : 1));
    addGold(gold);
    out.push(['sys', `${days}일이 지났다 · 얻은 것: ${got.join(', ')} · 금화 +${gold}`]);
    return out;
  },
  giveLegend(sea, s, st){
    st.legend = true; Items.take('tmap_' + s.id); persist(); Items.add(s.legend); this.draw(sea);
    const it = ITEMS[s.legend];
    return [['narr', '탐험대가 무너진 돌 틈에서 무언가를 들고 돌아왔다. 모두의 숨이 멎는다.'], ['title', `전설 · ${it.nm}`], ['narr', it.ds]];
  },
  // 주점 소문: 이 항구에서 가까운 아직 못 찾은 탐험지
  // 주점 소문: 이 항구와 같은 지역의 아직 못 찾은 탐험지 (들은 것으로 표시)
  rumor(p){
    const left = SITES.filter(s => s.zone === ZONE[p.id] && !this.st(s.id).found);
    if(!left.length) return null;
    const fresh = left.filter(s => !this.st(s.id).heard), s = (fresh.length ? fresh : left)[Math.floor(Math.random() * (fresh.length || left.length))];
    this.st(s.id).heard = true; persist();
    return s.rumor;
  },
  heard(s){ return !!this.st(s.id).heard || !!(STORY_SITES[s.id] && STORY_SITES[s.id]()) || this.hasMap(s); },
  hasMap(s){ return !!s.legend && Items.count('tmap_' + s.id) > 0; },
  // 보물지도를 아직 살 수 있나: 산 적 없고, 갖고 있지 않고, 그 전설을 아직 못 찾았으면
  mapForSale(id){ const m = ITEMS[id].map; return !(save.mapsGot || {})[id] && !Items.count(id) && !this.st(m).legend; },
  gotMap(id){ (save.mapsGot ||= {})[id] = true; this.st(ITEMS[id].map).heard = true; persist(); },
};
$('exploreBtn').addEventListener('click', () => { const sea = seaScene(); if(sea.nearSite && !Dialog.open()) Explore.start(sea, sea.nearSite); });
