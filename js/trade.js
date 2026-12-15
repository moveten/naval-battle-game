// ================= 교역 =================
// 특산품: from = 싸게 살 수 있는 항구, base = 산지 가격
const GOODS = [
  // 유럽
  { id:'wine',      nm:'포도주', base:12, from:['lisbon','madeira','seville','bordeaux'] },
  { id:'cloth',     nm:'모직물', base:15, from:['lisbon','london','amsterdam'] },
  { id:'olive',     nm:'올리브유', base:9, from:['seville','algiers'] },
  { id:'arms',      nm:'화승총', base:35, from:['amsterdam','london','lisbon'] },
  { id:'herring',   nm:'절인 청어', base:6, from:['amsterdam'] },
  { id:'glass',     nm:'유리 공예품', base:20, from:['venice'] },
  { id:'tin',       nm:'주석', base:10, from:['london'] },
  { id:'coral',     nm:'산호', base:30, from:['algiers','venice'] },
  // 아프리카
  { id:'sugar',     nm:'설탕',   base:10, from:['madeira','saotome','pernambuco','santodomingo'] },
  { id:'salt',      nm:'소금',   base:5,  from:['capeverde'] },
  { id:'gold',      nm:'금',     base:60, from:['elmina','sofala'] },
  { id:'ivory',     nm:'상아',   base:30, from:['luanda','mozambique','mombasa','sofala','mogadishu'] },
  // 아라비아·페르시아
  { id:'pearl',     nm:'진주',   base:50, from:['hormuz'] },
  { id:'horse',     nm:'아라비아 말', base:45, from:['hormuz','muscat'] },
  { id:'coffee',    nm:'커피',   base:18, from:['aden'] },
  { id:'incense',   nm:'유향',   base:22, from:['aden','muscat'] },
  // 인도
  { id:'cotton',    nm:'면직물', base:14, from:['goa','diu','masulipatnam','bengal'] },
  { id:'indigo',    nm:'쪽 염료', base:18, from:['diu'] },
  { id:'pepper',    nm:'후추',   base:10, from:['cochin','goa','aceh','banten'] },
  { id:'ginger',    nm:'생강',   base:12, from:['cochin','santodomingo','sanjuan'] },
  { id:'cinnamon',  nm:'계피',   base:16, from:['colombo'] },
  { id:'rice',      nm:'쌀',     base:4,  from:['bengal','pegu','ayutthaya'] },
  // 동남아시아
  { id:'ruby',      nm:'루비',   base:70, from:['pegu'] },
  { id:'deerskin',  nm:'사슴가죽', base:14, from:['ayutthaya'] },
  { id:'sappan',    nm:'소목',   base:10, from:['ayutthaya'] },
  { id:'camphor',   nm:'장뇌',   base:30, from:['brunei'] },
  { id:'clove',     nm:'정향',   base:22, from:['ternate','malacca'] },
  { id:'nutmeg',    nm:'육두구', base:26, from:['banda','malacca'] },
  // 동아시아
  { id:'silk',      nm:'비단',   base:30, from:['macau','yuegang','hormuz'] },
  { id:'porcelain', nm:'도자기', base:24, from:['macau','yuegang'] },
  { id:'tea',       nm:'차',     base:16, from:['yuegang'] },
  { id:'musk',      nm:'사향',   base:55, from:['yuegang'] },
  { id:'sulfur',    nm:'유황',   base:8,  from:['ryukyu'] },
  { id:'silver',    nm:'은',     base:40, from:['nagasaki','sakai','manila','veracruz','portobelo'] },
  { id:'copper',    nm:'구리',   base:12, from:['sakai','nagasaki'] },
  { id:'katana',    nm:'일본도', base:40, from:['sakai'] },
  { id:'lacquer',   nm:'칠기',   base:28, from:['nagasaki','sakai'] },
  // 신대륙
  { id:'tobacco',   nm:'담배',   base:14, from:['havana','maracaibo','cayenne'] },
  { id:'cacao',     nm:'카카오', base:16, from:['veracruz','maracaibo'] },
  { id:'cochineal', nm:'코치닐', base:45, from:['veracruz'] },
  { id:'emerald',   nm:'에메랄드', base:75, from:['portobelo'] },
  { id:'hides',     nm:'소가죽', base:7,  from:['santodomingo','havana','jamaica','sanjuan'] },
  { id:'allspice',  nm:'올스파이스', base:12, from:['jamaica'] },
  { id:'brazilwood',nm:'브라질나무', base:9, from:['pernambuco'] },
  { id:'annatto',   nm:'아나토 염료', base:11, from:['cayenne'] },
  // 조선 인삼: 어느 항구에서도 살 수 없음 (5장 이야기 보상) · fixedFar: 산지 거리 대신 쓰는 값
  { id:'ginseng',   nm:'조선 인삼', base:60, from:[], fixedFar:0.6 },
];
const GOOD = Object.fromEntries(GOODS.map(g => [g.id, g]));

// 교역품 분류: 식품 · 기호품 · 귀중품 · 소재 · 기타. 많이 사고팔면 같은 분류의 물건 값도 조금 같이 움직임 (다른 분류는 그대로)
//  식품: 먹는 것과 향신료 · 기호품: 즐기려고 마시고 피우고 태우는 것 · 귀중품: 보석·금은·고급 공예품
//  소재: 무언가를 만드는 원료 (금속·염료·가죽·나무) · 기타: 만든 물건과 그 밖의 것 (천·무기·말)
const CAT_NM = { food:'식품', lux:'기호품', val:'귀중품', mat:'소재', etc:'기타' };
const CAT = {
  food:['olive', 'herring', 'sugar', 'salt', 'rice', 'pepper', 'ginger', 'cinnamon', 'clove', 'nutmeg', 'allspice'],
  lux: ['wine', 'coffee', 'tea', 'incense', 'tobacco', 'cacao'],
  val: ['coral', 'glass', 'gold', 'ivory', 'pearl', 'ruby', 'emerald', 'silk', 'porcelain', 'musk', 'silver', 'lacquer', 'ginseng'],
  mat: ['tin', 'copper', 'sulfur', 'indigo', 'sappan', 'cochineal', 'brazilwood', 'annatto', 'camphor', 'deerskin', 'hides'],
}; // 나머지는 기타 (모직물·화승총·면직물·아라비아 말·일본도)
for(const g of GOODS) g.cat = Object.keys(CAT).find(k => CAT[k].includes(g.id)) || 'etc';
const SPILL = 0.35; // 같은 분류의 다른 물건에 번지는 정도

// 지역: 유럽 7 · 아프리카 8 · 서아시아(인도까지) 9 · 동남아시아 9 · 동북아시아 5 · 신대륙 9
const ZONE = {
  veracruz:'am', havana:'am', santodomingo:'am', sanjuan:'am', jamaica:'am', portobelo:'am', maracaibo:'am', cayenne:'am', pernambuco:'am',
  lisbon:'eu', madeira:'eu', seville:'eu', bordeaux:'eu', algiers:'eu', venice:'eu', london:'eu', amsterdam:'eu',
  capeverde:'af', elmina:'af', saotome:'af', luanda:'af', sofala:'af', mozambique:'af', mombasa:'af', mogadishu:'af',
  aden:'wa', muscat:'wa', hormuz:'wa', diu:'wa', goa:'wa', cochin:'wa', colombo:'wa', masulipatnam:'wa', bengal:'wa',
  pegu:'sea', ayutthaya:'sea', aceh:'sea', malacca:'sea', banten:'sea', brunei:'sea', ternate:'sea', banda:'sea', manila:'sea',
  macau:'nea', yuegang:'nea', ryukyu:'nea', nagasaki:'nea', sakai:'nea',
};
// 짐 요약: 많이 실은 교역품 2가지 + 외 n가지 (배 상태 · 교역소)
function cargoSummary(){
  const top = Object.entries(save.cargo).filter(([, c]) => c.q > 0).sort((a, b) => b[1].q - a[1].q);
  return top.slice(0, 2).map(([g, c]) => `${GOOD[g].nm} ${c.q}`).join(' · ') + (top.length > 2 ? ` 외 ${top.length - 2}가지` : '');
}
// 주점 한 번 이용하는 값 (해역마다 다름)
const TAVERN_FEE = { eu:5, am:4, nea:3, wa:3, sea:2, af:1 };
const tavernFee = portId => TAVERN_FEE[ZONE[portId]] || 3;
// 교역 배율 (기본 1): 사는 값 = 원래 값 × 전세계.buy × 지역.buy, 파는 값 = 원래 값 × 전세계.sell × 지역.sell
const MARKET = {
  world:{ nm:'전세계',     buy:1, sell:0.91 },
  eu:   { nm:'유럽',       buy:1, sell:1 },
  af:   { nm:'아프리카',   buy:1, sell:1 },
  wa:   { nm:'서아시아',   buy:1, sell:1 },
  sea:  { nm:'동남아시아', buy:1, sell:1 },
  nea:  { nm:'동북아시아', buy:1, sell:1 },
  am:   { nm:'신대륙',     buy:1, sell:1 },
};
const mktMul = (portId, k) => MARKET.world[k] * ((MARKET[ZONE[portId]] || {})[k] ?? 1);

// 특별히 비싸게 사 주는 곳 (실제 역사의 교역 흐름)
const DEMAND = {
  lisbon:    { pepper:1.5, cinnamon:1.4, clove:1.5, nutmeg:1.5, silk:1.2, porcelain:1.3, pearl:1.2, ginger:1.3, brazilwood:1.4, emerald:1.3 },
  seville:   { pepper:1.3, cinnamon:1.3, silk:1.2, cloth:1.2, cochineal:1.5, tobacco:1.4, cacao:1.4, hides:1.3, emerald:1.4 },
  algiers:   { arms:1.6, cloth:1.3, sugar:1.3, tobacco:1.3 },
  venice:    { pepper:1.3, silk:1.3, cotton:1.3, coffee:1.3, indigo:1.4, cochineal:1.5, emerald:1.3 },
  london:    { pepper:1.5, silk:1.3, wine:1.4, olive:1.3, indigo:1.4, sugar:1.3, tobacco:1.7, allspice:1.3 },
  amsterdam: { pepper:1.6, nutmeg:1.6, clove:1.5, sugar:1.4, porcelain:1.4, wine:1.3, salt:1.4, tobacco:1.5, brazilwood:1.5, cochineal:1.4, hides:1.3, annatto:1.3 },
  elmina:    { cloth:1.3, cotton:1.3, arms:1.3 },
  saotome:   { cloth:1.3, wine:1.3, rice:1.3 },
  luanda:    { cloth:1.3, wine:1.3 },
  sofala:    { cloth:1.4, cotton:1.5, glass:1.3 },
  mozambique:{ cloth:1.3, cotton:1.3 },
  mogadishu: { cotton:1.4, rice:1.3 },
  aden:      { cotton:1.4, rice:1.5, pepper:1.3, indigo:1.2 },
  muscat:    { rice:1.4, cotton:1.3, pepper:1.2 },
  hormuz:    { pepper:1.3, cotton:1.3, ginger:1.3, sugar:1.3 },
  diu:       { silver:1.3, ivory:1.4, coral:1.3 },
  goa:       { gold:1.2, ivory:1.3, wine:1.4, cloth:1.3, horse:1.8, coral:1.6, copper:1.3 },
  cochin:    { horse:1.6, coral:1.5, copper:1.4, gold:1.3 },
  masulipatnam: { silver:1.3, camphor:1.3, horse:1.4 },
  bengal:    { silver:1.4, coral:1.3, tin:1.3 },
  pegu:      { cotton:1.5, porcelain:1.3 },
  ayutthaya: { katana:1.4, porcelain:1.3, silver:1.3, cotton:1.3 },
  aceh:      { cotton:1.4, arms:1.6 },
  malacca:   { cotton:1.4, cloth:1.2, rice:1.3 },
  banten:    { cotton:1.5, porcelain:1.3, silver:1.3 },
  brunei:    { porcelain:1.4, cotton:1.3 },
  ternate:   { rice:1.8, cotton:1.6, cloth:1.4 },
  banda:     { rice:1.8, cotton:1.6, cloth:1.4 },
  macau:     { ginseng:1.6, silver:1.6, pepper:1.3, clove:1.2, sulfur:1.3 },
  yuegang:   { ginseng:1.7, silver:1.7, pepper:1.4, sappan:1.5, sulfur:1.6, camphor:1.4 },
  manila:    { silk:1.5, porcelain:1.4, tea:1.2 },
  ryukyu:    { silk:1.3, sappan:1.3 },
  nagasaki:  { ginseng:1.8, silk:1.7, porcelain:1.3, wine:1.3, deerskin:1.8, sappan:1.5, arms:1.5 },
  sakai:     { ginseng:1.8, silk:1.6, deerskin:1.7, arms:1.6, porcelain:1.3, sappan:1.3 },
  // 신대륙: 유럽의 포도주·올리브유·천·무기를 비싸게 사 줌 · 베라크루스와 포르투벨류는 동방의 비단도
  veracruz:  { wine:1.6, olive:1.5, cloth:1.5, arms:1.3, glass:1.4, silk:1.7, porcelain:1.5, pepper:1.3, cinnamon:1.4 },
  havana:    { wine:1.5, olive:1.4, cloth:1.4, arms:1.4, salt:1.3, herring:1.4 },
  santodomingo: { wine:1.5, olive:1.4, cloth:1.4, arms:1.2, glass:1.3 },
  sanjuan:   { wine:1.5, olive:1.4, cloth:1.4, herring:1.3 },
  jamaica:   { wine:1.4, cloth:1.4, olive:1.3, salt:1.3 },
  portobelo: { wine:1.7, olive:1.5, cloth:1.6, arms:1.4, glass:1.5, silk:1.6, coral:1.3 },
  maracaibo: { cloth:1.5, wine:1.4, arms:1.4, salt:1.4 },
  cayenne:   { arms:1.7, glass:1.6, cloth:1.5, coral:1.4, copper:1.3 },
  pernambuco:{ wine:1.6, olive:1.5, cloth:1.5, salt:1.4, herring:1.3, arms:1.2 },
};

// 멀리 가져갈수록 비싸게: 산지에서 가장 가까운 바닷길 거리 기준 (routes.js)
const FAR_REF = seaDist('lisbon', 'nagasaki');
function farFrom(g, portId){
  if(!g.from.length) return g.fixedFar || 0.5;
  const d = Math.min(...g.from.map(o => seaDist(portId, o)));
  return Math.min(1.2, d / FAR_REF);
}

if(!save.cargo) save.cargo = {};
if(!save.market) save.market = {};
// 교역 이전부터 하던 저장에도 시작 자금 한 번 지급
if(!save.startFunds){ save.startFunds = true; if(save.introSeen) save.gold += 150; persist(); }

// 시장 상태: 많이 팔면 값이 떨어지고(glut), 많이 사면 오름(scar). 3분마다 절반씩 회복
function mkt(portId, gid){
  const m = (save.market[portId] ||= {});
  const e = (m[gid] ||= { glut:0, scar:0, t:Date.now() });
  const k = Math.pow(0.5, (Date.now() - e.t) / 1000 / 180);
  e.glut *= k; e.scar *= k; e.t = Date.now();
  return e;
}
const isLocal = (g, portId) => g.from.includes(portId);
// 시세 변동: 거래한 물건은 그대로, 같은 분류의 다른 물건은 SPILL만큼만 (다른 분류는 안 움직임)
function moveMarket(portId, gid, key, amt, cap){
  const cat = GOOD[gid].cat;
  for(const g of GOODS) if(g.cat === cat){
    const e = mkt(portId, g.id); e[key] = Math.min(cap, e[key] + amt * (g.id === gid ? 1 : SPILL));
  }
}
function buyPrice(g, portId){
  if(!isLocal(g, portId)) return null;
  return Math.max(1, Math.round(g.base * (1 + mkt(portId, g.id).scar) * newsMul(portId, g.id) * (1 - 0.02*seatVal('pur') - itemFx('trade')) * mktMul(portId, 'buy')));
}
function sellPrice(g, portId){
  const e = mkt(portId, g.id);
  // 산지에 되팔면 그곳에서 사는 값(값이 오르기 전)의 85%까지만: 주계장·장비 효과가 커도 사고팔기만으로 돈이 불지 않게
  if(isLocal(g, portId)) return Math.max(1, Math.floor(g.base * newsMul(portId, g.id) * (1 - 0.02*seatVal('pur') - itemFx('trade')) * Math.min(mktMul(portId, 'buy'), 1) * 0.85 * Math.min(1, mktMul(portId, 'sell')) * (1 - e.glut)));
  const far = farFrom(g, portId);
  let p = g.base * (1.15 + 2.6 * far);
  p *= (DEMAND[portId] && DEMAND[portId][g.id]) || 1;
  return Math.max(1, Math.round(p * (1 - e.glut) * newsMul(portId, g.id) * (1 + 0.02*seatVal('pur') + itemFx('trade')) * mktMul(portId, 'sell')));
}

// 이야기에서 교역품을 가져오라고 할 때: 그 물건을 파는 항구 (아직 부족할 때만 알려 줌)
const whereSold = gid => GOOD[gid].from.map(id => (PORTS.find(p => p.id === id) || {}).nm || id).join('·');
const need = (gid, n) => `${GOOD[gid].nm} ${cargoQ(gid)}/${n}${cargoQ(gid) < n ? ` · 파는 곳: ${whereSold(gid)}` : ''}`;
const cargoUsed = () => Object.values(save.cargo).reduce((a, c) => a + c.q, 0);
const cargoSpace = () => stat.hold() - cargoUsed();
function addCargo(gid, q, totalCost){
  const c = (save.cargo[gid] ||= { q:0, c:0 });
  c.q += q; c.c += totalCost;
}
function clearCargo(){ save.cargo = {}; persist(); }
const cargoQ = gid => (save.cargo[gid] ? save.cargo[gid].q : 0);
function removeCargo(gid, q){
  const c = save.cargo[gid]; if(!c) return;
  const avg = c.c / c.q, n = Math.min(q, c.q);
  c.q -= n; c.c -= avg*n;
  if(c.q <= 0) delete save.cargo[gid];
  persist();
}

// 받침에 따라 을/를
const eul = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c % 28 ? '을' : '를'; };

// ---------- 교역소 화면 ----------
// 물건의 '사기'/'팔기'를 누르면 몇 개를 거래할지 정하는 창이 열려요 (−/+ 버튼, 끌기 막대, 숫자 직접 입력)
const $trade = $('trade');

function renderTrade(){
  const p = seaScene().inPort; if(!p) return;
  hudBars(seaScene().player);
  Story.refreshGoal(); // 짐이 바뀌면 목표 숫자도 바로 바뀌게
  const goods = cargoSummary();
  $('tInfo').innerHTML = `짐칸 <b>${cargoUsed()}/${stat.hold()}</b>${goods ? ` · ${goods}` : ' · 비어 있음'} · 금화 <b>${save.gold}</b>`; // 배 상태와 같은 짐 정보
  const local = GOODS.filter(g => isLocal(g, p.id));
  const held = GOODS.filter(g => !isLocal(g, p.id) && ((save.cargo[g.id] && save.cargo[g.id].q > 0) || newsMul(p.id, g.id) !== 1));
  const row = g => {
    const bp = buyPrice(g, p.id), sp = sellPrice(g, p.id), c = save.cargo[g.id], q = c ? c.q : 0;
    const avg = q ? Math.round(c.c / q) : 0;
    const cls = q ? (sp > avg ? 'up' : sp < avg ? 'down' : '') : '';
    const st = bp !== null ? Econ.stock(p.id, g.id) : 0;
    const canBuy = bp !== null && cargoSpace() > 0 && save.gold >= bp && st > 0;
    return `<div class="good">
      <div class="gInfo">
        <div class="gName">${g.nm}<span class="tag cat ${g.cat}">${CAT_NM[g.cat]}</span>${newsMul(p.id, g.id) !== 1 ? `<span class="tag news">📰 ${newsMul(p.id, g.id) > 1 ? '값 2배' : '값 절반'}</span>` : ''}</div>
        <div class="gPrice">${bp !== null ? `살 때 <b>${bp}</b> · ` : ''}팔 때 <b class="${cls}">${sp}</b>${bp !== null ? ` · <span class="gStock${st < 10 ? ' low' : ''}">재고 ${st}/${Econ.max(p.id, g.id)}</span>` : ''}</div>
        ${q ? `<div class="gHold">보유 ${q} · 평균 ${avg}</div>` : ''}
        ${bp !== null && Econ.canInvest(p.id, g.id) ? `<button class="invest${investArm === g.id ? ' armed' : ''}" data-inv="${g.id}" ${save.gold >= Econ.investCost(p.id, g.id) ? '' : 'disabled'}>${investArm === g.id ? `정말 투자? 금화 ${Econ.investCost(p.id, g.id)} · ${INVEST_DAYS}일` : `📈 재고 최대 +${STOCK_STEP} · 금화 ${Econ.investCost(p.id, g.id)} · ${INVEST_DAYS}일`}</button>` : ''}
      </div>
      ${bp !== null ? `<button class="buy" data-g="${g.id}" ${canBuy ? '' : 'disabled'}>사기</button>` : '<span></span>'}
      <button class="sell" data-g="${g.id}" ${q ? '' : 'disabled'}>팔기</button>
    </div>`;
  };
  $('tList').innerHTML =
    `<p class="tSec">이 항구의 특산품</p>` + (local.map(row).join('') || '<p class="tNone">없음</p>') +
    (held.length ? `<p class="tSec">내 짐 팔기 · 소식</p>` + held.map(row).join('') : '');
}

// 거래는 화면에 보이는 값 그대로 한 번에 하고, 시세는 거래가 끝난 뒤에 바뀜
function doBuy(gid, want){
  const p = seaScene().inPort, g = GOOD[gid];
  const price = buyPrice(g, p.id);                       // 이번 거래 내내 이 값
  const n = Math.min(want, cargoSpace(), Math.floor(save.gold / price), Econ.stock(p.id, gid));
  if(n > 0){
    const spent = price * n;
    save.gold -= spent; addCargo(gid, n, spent); Econ.setStock(p.id, gid, Econ.stock(p.id, gid) - n); // 산 만큼 재고가 줆
    moveMarket(p.id, gid, 'scar', 0.008 * n, 1); // 거래 뒤 값이 오름 (같은 분류도 조금)
    persist(); showGold(); toast(`${g.nm} ${n}개 구입 · 개당 ${price} · -${spent} 금화`);
  }
  renderTrade();
}
function doSell(gid, want){
  const p = seaScene().inPort, g = GOOD[gid], c = save.cargo[gid];
  if(!c || !c.q) return;
  const price = sellPrice(g, p.id);                      // 이번 거래 내내 이 값
  const n = Math.min(want, c.q);
  const earned = price * n, cost = c.c / c.q * n;
  save.gold += earned; c.q -= n; c.c -= cost;
  if(c.q <= 0) delete save.cargo[gid];
  if(isLocal(g, p.id)) Econ.setStock(p.id, gid, Econ.stock(p.id, gid) + n); // 산지에 되팔면 재고로 돌아감
  moveMarket(p.id, gid, 'glut', 0.01 * n, 0.6); // 거래 뒤 값이 떨어짐 (같은 분류도 조금)
  persist(); showGold();
  const profit = Math.round(earned - cost);
  toast(`${g.nm} ${n}개 판매 · 개당 ${price} · +${earned} 금화 (이익 ${profit >= 0 ? '+' : ''}${profit})`);
  renderTrade();
}

// 재고 최대치 투자 (economy.js) · 두 번 눌러야 투자
let investArm = null;
$('tList').addEventListener('click', e => {
  const iv = e.target.closest('button[data-inv]');
  if(iv){
    if(iv.disabled) return;
    const gid = iv.dataset.inv, p = seaScene().inPort;
    if(investArm !== gid){ investArm = gid; renderTrade(); return; }
    investArm = null;
    if(Econ.invest(p.id, gid)) toast(`${GOOD[gid].nm} 재고 최대치가 ${Econ.max(p.id, gid)}이 되었어요 · ${INVEST_DAYS}일이 지났어요`);
    renderTrade(); showGold(); return;
  }
  investArm = null;
  const b = e.target.closest('button[data-g]'); if(!b || b.disabled) return;
  Qty.open(b.classList.contains('buy') ? 'buy' : 'sell', b.dataset.g);
});

// ---------- 몇 개 거래할지 ----------
const Qty = {
  open(kind, gid){
    const p = seaScene().inPort, g = GOOD[gid], c = save.cargo[gid];
    const price = kind === 'buy' ? buyPrice(g, p.id) : sellPrice(g, p.id);
    const max = kind === 'buy' ? Math.min(cargoSpace(), Math.floor(save.gold / price), Econ.stock(p.id, gid)) : (c ? c.q : 0);
    if(max <= 0) return;
    this.s = { kind, gid, g, price, max, n:max, avg:c && c.q ? c.c / c.q : 0 };
    $('qHead').innerHTML = `${g.nm} <b>${kind === 'buy' ? '사기' : '팔기'}</b> · 개당 <b>${price}</b> 금화`;
    $('qOk').textContent = kind === 'buy' ? '사기' : '팔기';
    $('qRange').max = max; $('qNum').max = max;
    this.set(max); $('qty').hidden = false;
  },
  set(n){
    const s = this.s; s.n = Math.max(1, Math.min(s.max, Math.round(Number(n) || 0)));
    $('qNum').value = s.n; $('qRange').value = s.n;
    const total = s.price * s.n;
    if(s.kind === 'buy'){
      $('qSum').innerHTML = `<b>${s.n}개</b> · 금화 <b>${total}</b> 내기 · 남는 금화 ${save.gold - total} · 남는 짐칸 ${cargoSpace() - s.n} · 남는 재고 ${Econ.stock(seaScene().inPort.id, s.gid) - s.n}`;
    } else {
      const profit = Math.round(total - s.avg * s.n);
      $('qSum').innerHTML = `<b>${s.n}개</b> · 금화 <b>+${total}</b> · 이익 <b class="${profit >= 0 ? 'gain' : 'loss'}">${profit >= 0 ? '+' : ''}${profit}</b> · 남는 짐 ${(save.cargo[s.gid] ? save.cargo[s.gid].q : 0) - s.n}개`;
    }
  },
  close(){ $('qty').hidden = true; },
  ok(){ const s = this.s; this.close(); s.kind === 'buy' ? doBuy(s.gid, s.n) : doSell(s.gid, s.n); },
};
$('qty').querySelectorAll('button[data-n]').forEach(b => b.addEventListener('click', () => {
  const v = b.dataset.n, s = Qty.s;
  Qty.set(v === 'max' ? s.max : v === 'min' ? 1 : s.n + Number(v));
}));
$('qRange').addEventListener('input', e => Qty.set(e.target.value));
$('qNum').addEventListener('change', e => Qty.set(e.target.value));
$('qNum').addEventListener('focus', e => e.target.select());
$('qCancel').addEventListener('click', () => Qty.close());
$('qOk').addEventListener('click', () => { Qty.set($('qNum').value); Qty.ok(); });

// 주점 소문: 어디서 무엇이 비싸게 팔리는지
function marketRumor(here){
  const ports = PORTS.filter(p => save.found[p.id] && p.id !== here);
  if(!ports.length) return null;
  let best = null;
  for(let i = 0; i < 30; i++){
    const p = ports[Math.floor(Math.random() * ports.length)], g = GOODS[Math.floor(Math.random() * GOODS.length)];
    if(isLocal(g, p.id) || !g.from.length) continue; // 살 곳이 없는 물건(인삼)은 소문으로 안 냄
    const ratio = sellPrice(g, p.id) / g.base;
    if(!best || ratio > best.ratio) best = { p, g, ratio };
  }
  if(!best || best.ratio < 1.5) return null; // 쓸모없는 소문은 안 함
  return `${best.p.nm}에서는 ${best.g.nm}${eul(best.g.nm)} 산지 값의 ${best.ratio.toFixed(1)}배로 사 준다더군.`;
}
