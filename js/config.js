// ================= 기본 설정 =================
const MAX_SPEED = 230;     // 최고 속도
const JOY_R = 60;          // 백병전·결투 조이스틱 반경
const BALL_SPEED = 520;    // 포탄 속도
const RANGE = 210;         // 기본 사거리 (배 주위 연한 원의 반지름)
const DMG = 8;             // 적 포탄 기본 피해
const RELOAD_P = 1.6;      // 내 장전 시간
const RELOAD_E = 2.4;      // 적 장전 시간
const FRONT_BLIND = 0.45;  // 정면·꼬리 못 쏘는 각도
const GRAPPLE_TIME = 1.5;  // 붙어 있어야 백병전
const GOLD_SINK = 55, GOLD_CAPTURE = 90, GOLD_DISCOVER = 20; // 해적선 격침·나포 기본 보상 (해적이 셀수록 더: sea.js killGold)
const PORT_DOCK_R = 100;   // 이 거리 안이면 입항 버튼이 뜸
const PORT_FIND_R = 400;   // 이 거리 안이면 항구 발견
const CREW_COST = 12;      // 선원 1명 모집 비용

// ================= 저장 =================
// 주인공마다 저장 칸이 따로 있어요 (주앙: naval-save-v2, 블롬: naval-save-blom)
// naval-active: 지금 하는 주인공
// 제목 화면(heropick.js)에서 고른 것은 주소 끝으로 넘어와요: #go=blom 이어하기 · #new=joao 새로 시작 · #reset=joao 지우고 제목 화면
// (저장소에 적고 바로 다시 불러오면 가끔 적은 것이 사라져서, 주소로 넘김)
const SLOT = { joao:'naval-save-v2', blom:'naval-save-blom', emilia:'naval-save-emilia', haegang:'naval-save-haegang' };
const store = {
  get:k => { try { return localStorage.getItem(k); } catch(e) { return null; } },
  set:(k, v) => { try { localStorage.setItem(k, v); } catch(e) {} },
  del:k => { try { localStorage.removeItem(k); } catch(e) {} },
};

// ---------- 테스트 모드 · 관리자 설정 (이 기기에 하나 · 주인공 저장과 따로) ----------
// 켜는 법: 모험 시작 다음날 + 처음 동료를 갑판장 자리에 + 장비를 모두 뺀 채로 조선소 '공간 나누기'를 하면 켜짐 (ui.js)
// 켜져 있으면 세계 지도 아래에 [관리자] 버튼 · 끄면 모든 값이 원래대로
// 받침이 있으면 a(을·이·은), 없으면 b(를·가·는)
const josa = (w, a, b) => { const c = String(w).charCodeAt(String(w).length - 1) - 0xAC00; return c >= 0 && c <= 11171 && c % 28 ? a : b; };
const KNOT_PX = 12; // 계기판 속도: 1노트 = 초당 12픽셀
const ADMIN_KEY = 'naval-admin';
const ADMIN_DEF = { view:80, daySec:4, knot:16, sailDmg:0.2, eatN:10 }; // eatN: 선원 N명이 하루에 식량 1 · 물 1 // 돛 피해 ×0.2는 고정 (관리자 창에서 뺌) · 밤낮은 모두에게 // 게임 기본값: 탐험지 찾는 거리 160px · 하루 4초 · 순풍 16노트 · 돛 피해 ×0.2
const ADMIN_RANGE = { view:[1, 320, 1], daySec:[1, 20, 1], knot:[10, 20, 1], sailDmg:[0.1, 2, 0.1], eatN:[5, 20, 5] };
const Admin = {
  s: (() => { try { return JSON.parse(store.get(ADMIN_KEY)) || {}; } catch(e) { return {}; } })(),
  on(){ return !!this.s.on; },
  get(k){ return this.s.on && this.s[k] != null ? this.s[k] : ADMIN_DEF[k]; },
  save(){ store.set(ADMIN_KEY, JSON.stringify(this.s)); if(typeof DAY_SEC !== 'undefined') DAY_SEC = this.get('daySec'); },
  set(k, v){ this.s[k] = v; this.save(); },
  turn(on){ this.s.on = on; this.save(); },
  // 실제로 쓰는 값
  siteR(){ return this.get('view'); },               // 탐험지 찾는 기본 거리 (기본 80)
  portR(){ return this.get('view') * 1.25; },        // 항구 찾는 거리 = 탐험지 거리 × 1.25 (기본 100)
  maxSpeed(){ return this.get('knot') * KNOT_PX / 1.25; }, // 배 속도 100%로 순풍(바람 +25%)일 때 knot노트가 되게 (기본 16노트)
  sailHit(){ return Math.max(1, Math.round(12 * ADMIN_DEF.sailDmg)); }, // 포탄이 돛에 맞으면 12 × 배율 (기본 ×0.2 = 2)
};
try { // 예전 저장: 주앙 칸에 블롬 저장이 들어 있으면 블롬 칸으로 옮김
  const o = JSON.parse(store.get(SLOT.joao));
  if(o && o.hero === 'blom' && !store.get(SLOT.blom)){ store.set(SLOT.blom, JSON.stringify(o)); store.del(SLOT.joao); if(!store.get('naval-active')) store.set('naval-active', 'blom'); }
} catch(e) {}
const PICK = (() => {
  const m = /^#(go|new|reset)=(joao|blom|emilia|haegang)$/.exec(location.hash || '');
  if(!m) return null;
  try { history.replaceState(null, '', location.pathname + location.search); } catch(e) {} // 주소 끝은 지움
  return { a:m[1], h:m[2] };
})();
let ACTIVE = PICK ? PICK.h : store.get('naval-active');
if(!SLOT[ACTIVE]) ACTIVE = store.get(SLOT.joao) ? 'joao' : store.get(SLOT.blom) ? 'blom' : store.get(SLOT.emilia) ? 'emilia' : store.get(SLOT.haegang) ? 'haegang' : 'joao';
const SAVE_KEY = SLOT[ACTIVE];
if(PICK){
  store.set('naval-active', ACTIVE);
  if(PICK.a !== 'go'){ store.del(SAVE_KEY); if(ACTIVE === 'joao') store.del('naval-save-v1'); } // 새로 시작 · 지우기
}
let save = { gold:0, best:0, up:{ cannon:0, reload:0, range:0, sail:0, hull:0 }, found:{ lisbon:true }, lastPort:'lisbon', introSeen:false, cargo:{}, market:{}, ship:'barca' }; // 새 게임은 작은 바르카로 시작
try {
  const s = JSON.parse(localStorage.getItem(SAVE_KEY));
  if(s && s.up){
    save = { ...save, ...s, up:{ ...save.up, ...s.up }, found: s.found ? { ...s.found } : save.found };
    if(!s.ship) save.ship = 'caravel'; // 배 종류가 생기기 전 저장은 카라벨이었음
  }
  else if(ACTIVE === 'joao'){ // 이전 버전의 금화·강화 이어받기
    const o = JSON.parse(localStorage.getItem('naval-save-v1'));
    if(o && o.up){ save.gold = o.gold || 0; save.best = o.best || 0; save.up = { ...save.up, ...o.up }; }
  }
} catch(e) {}
let saveLocked = false; // 공통 엔딩 뒤에는 저장하지 않음 (그 주인공 저장을 지움)
function persist(){
  if(saveLocked) return;
  try { const sea = seaScene(); if(sea && sea.player && sea.player.alive !== undefined) save.crewN = sea.player.crew; } catch(e) {} // 지금 선원 수도 저장
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch(e) {}
}

// ================= 주인공 =================
// 새 게임을 시작할 때 고름 (heropick.js). 이야기·시작 항구·배·동료·장비가 주인공마다 다름
const HEROES = {
  joao: { nm:'주앙', start:'lisbon',    step:'c1_intro', ship:'barca', mates:['manuel'],   seats:{ nav:'manuel' },   eq:{ wpn:'fdagger', arm:null, tool:null, chm:null }, story:['antonio'] },
  blom: { nm:'블롬', start:'amsterdam', step:'b1_intro', ship:'jacht', mates:['cornelis'], seats:{ nav:'cornelis' }, eq:{ wpn:'cutlass', arm:null, tool:'bcompass', chm:null }, story:['yasube'] },
  // 에밀리아나: 하바나에서 시작 · 이야기 동료 미겔(측량 4)은 2장 베라크루스에서 고용 (story_emilia.js)
  // 윤해강: 류큐에서 임씨 상단의 정크를 빌려 시작 (story_haegang.js) · 이야기 동료 마르그리트는 4장 아덴에서 고용
  haegang: { nm:'윤해강', start:'ryukyu', step:'h1_intro', ship:'junk', mates:['nabi'], seats:{ nav:'nabi' }, eq:{ wpn:'hwando', arm:null, tool:null, chm:null }, story:['marguerite'] },
  emilia: { nm:'에밀리아나', start:'havana', step:'e1_intro', ship:'barca', mates:['ramon'], seats:{ nav:'ramon' }, eq:{ wpn:'cutlass', arm:null, tool:'vquadrant', chm:null }, story:['miguel'] },
};
// 제목 화면에서 '새로 시작'을 골랐으면 그 주인공의 처음 상태로
if(PICK && PICK.a === 'new'){
  const H = HEROES[ACTIVE];
  save.hero = ACTIVE; save.lastPort = H.start; save.found = { [H.start]:true }; save.ship = H.ship; save.introSeen = false;
  persist();
}
if(!save.hero && save.introSeen) save.hero = 'joao'; // 주인공 고르기가 생기기 전 저장은 주앙
const HERO_ID = () => save.hero || 'joao';

// ================= 배 종류 =================
// speed·turn: 카라벨을 1로 본 비율 · guns: 한쪽 대포 수 · sold: 파는 항구 · price: 금화
// sup: 선원이 가득일 때 식량·물로 버티는 날 수 (supply.js) · seats: 동료를 앉힐 자리 수 (crew.js)
const SHIPS = {
  jacht:   { nm:'야흐트', org:'Jacht', speed:1.04, turn:1.18, hull:75, hold:22, crew:12, guns:2, price:350, sup:20, seats:2,
    sold:['amsterdam','london','cayenne'], look:{ len:64, beam:23, masts:[0.38, 0.62], sail:'square' },
    desc:'네덜란드의 작고 빠른 배. 연락과 정찰에 쓰지만, 짐칸이 작아 먼바다는 버겁다.' },
  barca:   { nm:'바르카', org:'Barca', speed:0.90, turn:1.22, hull:80, hold:24, crew:12, guns:2, price:300, sup:18, seats:2,
    sold:['lisbon','seville','madeira','santodomingo','sanjuan','jamaica'], look:{ len:62, beam:24, masts:[0.45], sail:'lateen' },
    desc:'돛대 하나짜리 작은 연안선. 싸고 다루기 쉽지만, 짐칸과 식량 창고가 작아 먼바다는 버겁다.' },
  caravel: { nm:'카라벨', org:'Caravela', speed:1.02, turn:1.05, hull:100, hold:40,  crew:20, guns:3, price:960, sup:30, seats:3,
    sold:['lisbon','seville','madeira','elmina','luanda','goa','havana','pernambuco'], look:{ len:80, beam:30, masts:[0.36, 0.64], sail:'lateen' },
    desc:'대항해시대를 연 작고 날렵한 배. 삼각돛이라 바람을 잘 탄다.' },
  xebec:   { nm:'지벡', org:'Xebec (Jabeque)', speed:1.10, turn:1.16, hull:110, hold:34, crew:24, guns:4, price:2600, sup:24, seats:3,
    sold:['algiers','venice','seville','aden','hormuz'], look:{ len:86, beam:26, masts:[0.24, 0.5, 0.76], sail:'lateen', narrow:true },
    desc:'지중해 바르바리 해적들이 즐겨 타는 날렵한 배. 삼각돛 세 개로 빠르고 잘 돌며, 작은 몸집에 대포를 많이 싣는다. 짐칸은 작다.' },
  dhow:    { nm:'다우', org:'Dhow', speed:1.14, turn:1.10, hull:85, hold:55, crew:16, guns:2, price:1680, sup:24, seats:3,
    sold:['aden','muscat','hormuz','mogadishu','mombasa'], look:{ len:76, beam:26, masts:[0.5], sail:'lateen' },
    desc:'인도양 아랍 상인의 배. 커다란 삼각돛 하나로 가장 빠르다. 대신 약하다.' },
  carrack: { nm:'나우', org:'Nau (Carrack)', speed:0.80, turn:0.76, hull:170, hold:95, crew:32, guns:3, price:4500, sup:45, seats:4,
    sold:['lisbon','seville','goa','malacca','pernambuco'], look:{ len:96, beam:40, masts:[0.26, 0.5, 0.74], sail:'square', castle:true },
    desc:'포르투갈 인도 항로의 큰 상선. 높은 선루와 넓은 짐칸. 느리고 둔하다.' },
  junk:    { nm:'정크선', org:'Junk', speed:0.86, turn:0.80, hull:150, hold:115, crew:26, guns:2, price:4800, sup:40, seats:4,
    sold:['macau','yuegang','ryukyu','ayutthaya'], look:{ len:92, beam:40, masts:[0.3, 0.55, 0.78], sail:'junk', flat:true },
    desc:'명나라 바다의 튼튼한 배. 대나무 살을 댄 돛과 칸막이 선창으로 짐을 많이 싣는다.' },
  fluyt:   { nm:'플류트', org:'Fluyt', speed:0.94, turn:0.86, hull:120, hold:135, crew:18, guns:2, price:5700, sup:50, seats:3,
    sold:['amsterdam'], look:{ len:100, beam:34, masts:[0.3, 0.56, 0.8], sail:'square', narrow:true },
    desc:'몇 해 전 네덜란드에서 새로 나온 화물선. 적은 선원으로 가장 많이 싣는다. 싸움엔 약하다.' },
  galleon: { nm:'갤리온', org:'Galeón', speed:0.74, turn:0.64, hull:230, hold:75, crew:42, guns:5, price:9880, sup:40, seats:5,
    sold:['seville','lisbon','banten','havana'], look:{ len:110, beam:38, masts:[0.22, 0.42, 0.62, 0.82], sail:'square', castle:true },
    desc:'스페인 은 함대의 군함 겸 상선. 대포가 가장 많고 가장 튼튼하다.' },
};
if(!SHIPS[save.ship]) save.ship = 'caravel';
const SHIP = () => SHIPS[save.ship];

// ================= 강화 =================
// 강화 단계는 배를 바꿔도 그대로 옮겨 가요.
const MAX_LV = 5, COSTS = [120, 300, 650, 1200, 2000], cost = lv => COSTS[lv] || COSTS[COSTS.length - 1];
const shipHull = (sh, lv) => Math.round(sh.hull * (1 + 0.2*lv));
// 강화 규칙
//  · 대포·장전·사거리·돛: 값 2배 · 주인공이 시작한 도시의 조선소에서만 주문 · 만드는 데 ORDER_DAYS일 → 그 뒤 다시 들르면 달아 줌
//                       배를 바꿔도 그대로. 장전·사거리는 그 배의 대포 수(문)만큼의 단계까지만 효과가 남
//  · 선체: 아무 조선소 · 5일 걸림 · 그 배에만 남음 · 단계마다 최고 속도 -2%
//  · 선창 확장: 큰 배만 · 10일 걸림 · 그 배에만 남음 · 단계마다 속도 -5% · 두 단계 모두면 동료 자리 +1 (Space)
//  · 대포·장전·사거리는 '포' 강화 5칸을 나눠 씀 (셋을 합쳐 5단계). 값도 합친 단계로 오름. 한 번에 하나만 주문
//    돛은 따로 (동시에 주문 가능)
const SHOP_UP = ['cannon', 'reload', 'range', 'sail'], GUN_K = ['cannon', 'reload', 'range'], ORDER_DAYS = [5, 12, 25, 40, 60], HULL_DAYS = 5, ROOM_DAYS = 10;
const GUN_COLOR = { cannon:'#c95b4a', reload:'#7ab84d', range:'#5188c7' }; // 놋쇠색(c9a24a)과 비슷한 밝기·채도
const gunOrder = () => GUN_K.find(k => (save.orders || {})[k]);                       // 주문 중인 포 강화
const gunUsed = () => GUN_K.reduce((a, k) => a + save.up[k], 0) + (gunOrder() ? 1 : 0); // 쓴 칸 (주문 중 포함)
const upLv = k => GUN_K.includes(k) ? gunUsed() : save.up[k];                          // 값·기간을 정하는 단계
const upCost = (k, lv) => cost(lv) * (SHOP_UP.includes(k) ? 2 : 1);
const gunLv = k => Math.min(save.up[k], SHIP().guns);

// ================= 배 안 공간: 선원 · 보급 · 짐 =================
// 배마다 안쪽 공간(칸)이 정해져 있고, 선원 자리 · 식량과 물 · 교역 짐이 그 공간을 나눠 써요.
// 하나를 늘리면 다른 것이 줄어요. 조선소의 '공간 나누기'에서 바꿈 (항구에서만)
// · 선원 1명 = 1칸 (해먹과 보따리)
// · 보급 1칸 = 식량 2 + 물 2 = 선원 10명이 이틀 먹고 마실 양
// · 남는 칸이 교역 짐칸 (0칸도 됨)
// 배마다 최소 선원(이보다 적으면 배를 못 몲)과 최소 보급 칸이 정해져 있어요.
// 선창 확장은 큰 배만, 두 단계까지 (작은 배는 넓힐 곳이 없음). 확장은 그 배에만 남아요. 단계마다 속도 -5%, 두 단계 모두 하면 동료 자리 +1
const SUP_PER = 2, ROOM_COSTS = [1500, 3000];
const ROOM = { //   칸  최소선원 최대선원 최소보급 개조단계
  jacht:   [ 36,  6, 16,  3, 0 ],
  barca:   [ 38,  6, 16,  3, 0 ],
  caravel: [ 74, 12, 28,  5, 0 ],
  xebec:   [ 80, 14, 30,  5, 0 ],
  dhow:    [ 68, 10, 22,  4, 0 ],
  carrack: [160, 22, 44,  8, 2 ],
  junk:    [146, 18, 36,  7, 2 ],
  fluyt:   [144, 12, 24,  5, 2 ],
  galleon: [170, 32, 60, 11, 2 ],
};
for(const [id, r] of Object.entries(ROOM)) Object.assign(SHIPS[id], { room:r[0], minCrew:r[1], maxCrew:r[2], minSup:r[3], roomMax:r[4] });
const roomOf = (sh, lv) => Math.round(sh.room * (1 + 0.05 * (lv || 0)));
const Space = {
  room: () => roomOf(SHIP(), save.roomLv),
  hold: () => Math.max(0, Space.room() - save.lay.crew - save.lay.sup),
  used: () => Object.values(save.cargo || {}).reduce((a, c) => a + c.q, 0),
  // 새 배의 처음 나누기: 배가 만들어진 대로 + 실은 짐이 들어가게 (보급, 그다음 선원 자리를 줄임)
  fitLay(sh, lv, used){
    let crew = sh.crew, sup = Math.ceil(sh.crew * sh.sup / 20), over = crew + sup + used - roomOf(sh, lv);
    if(over > 0){ const k = Math.min(over, sup - sh.minSup); sup -= k; over -= k; }
    if(over > 0){ const k = Math.min(over, crew - sh.minCrew); crew -= k; over -= k; }
    return { crew, sup };
  },
  // 이 배에 지금 짐을 실은 채로 탈 수 있나
  fits: (sh, used) => used <= roomOf(sh, 0) - sh.minCrew - sh.minSup,
};
if(!save.lay){
  // 예전에는 선원·짐칸을 조선소에서 강화했어요. 이제는 공간을 나눠 쓰니, 쓴 금화를 돌려줌
  const back = ['crew', 'hold'].reduce((a, k) => a + COSTS.slice(0, save.up[k] || 0).reduce((x, y) => x + y, 0), 0);
  if(back) save.gold += back;
  if(save.introSeen) save.spaceNote = back; // 하던 게임이면 항구에서 한 번 알려 줌 (ui.js)
  save.roomLv = 0;
  save.lay = Space.fitLay(SHIP(), 0, Space.used());
}
delete save.up.crew; delete save.up.hold;
{ // 대포·장전·사거리를 합쳐 5단계까지: 예전 저장에서 넘는 단계는 낸 값을 돌려줌
  let back = 0; const o = save.orders || {};
  GUN_K.filter(k => o[k]).slice(1).forEach(k => { back += upCost(k, o[k].lv - 1); delete o[k]; });
  const over = () => GUN_K.reduce((a, k) => a + save.up[k], 0) + (gunOrder() ? 1 : 0) - MAX_LV;
  while(over() > 0){ const k = GUN_K.slice().sort((a, b) => save.up[b] - save.up[a])[0]; back += cost(save.up[k] - 1); save.up[k]--; }
  if(back){ save.gold += back; persist(); }
}
{ // 최소 선원이 늘었을 때: 선원 자리를 최소까지 올리고, 모자란 칸은 보급에서
  const sh = SHIP(), L = save.lay;
  if(L.crew < sh.minCrew){ L.crew = sh.minCrew; const over = L.crew + L.sup + Space.used() - Space.room(); if(over > 0) L.sup = Math.max(sh.minSup, L.sup - over); }
}
// 자리에 앉은 동료의 능력치 (crew.js)
const seatVal = id => (typeof Crew !== 'undefined' ? Crew.val(id) : 0);
// 장착한 장비의 효과 (items.js)
const itemFx = k => (typeof Items !== 'undefined' ? Items.fx(k) : 0);
const stat = {
  dmg:     () => Math.round((8 + 2*save.up.cannon) * (1 + 0.05*seatVal('gun'))),
  reload:  () => RELOAD_P * (1 - 0.1*gunLv('reload')) * (1 - 0.04*seatVal('gun')),
  range:   () => RANGE + 30*gunLv('range'),
  // 속도: 돛 강화 +8% · 항해사 +3% · 항해 도구 + · 선체 강화 −2% · 선창 확장 −5% 를 모두 더한 뒤 배 속도에 곱함
  speedMul:() => SHIP().speed * (1 + 0.08*save.up.sail + 0.03*seatVal('nav') + itemFx('speed') - 0.02*save.up.hull - 0.05*(save.roomLv || 0)),
  turn:    () => SHIP().turn * (1 + 0.03*seatVal('nav')),
  guns:    () => SHIP().guns,
  hull:    () => shipHull(SHIP(), save.up.hull),
  crew:    () => save.lay.crew,   // 선원 자리 (공간 나누기)
  hold:    () => Space.hold(),    // 남는 칸 = 교역 짐칸
};
const UPG = [
  { k:'cannon', nm:'대포',   ds:lv => `포탄 피해 ${8 + 2*lv}` },
  { k:'reload', nm:'장전',   ds:lv => `장전 ${(RELOAD_P*(1 - 0.1*lv)).toFixed(2)}초` },
  { k:'range',  nm:'사거리', ds:lv => `사거리 ${RANGE + 30*lv}` },
  { k:'sail',   nm:'돛',     ds:lv => `최고 속도 +${lv*8}%` },
  { k:'hull',   nm:'선체',   ds:lv => `내구도 ${shipHull(SHIP(), lv)}${lv ? ` · 포탄 피해 −${lv} · 속도 −${2*lv}%` : ''}` },
];

// ================= 화면 도우미 =================
const $ = id => document.getElementById(id);
const $spd=$('spd'), $state=$('state'), $needle=$('needle'), $hint=$('hint'), $hull=$('hullF'), $sail=$('sailF'),
      $crew=$('crew'), $kills=$('kills'), $toast=$('toast'), $over=$('over'), $shop=$('shop'), $pos=$('pos');
let hintShown = true, kills = 0, toastTimer = null;
function hideHint(){ if(hintShown){ hintShown = false; $hint.style.opacity = 0; } }
// 항해일지: 토스트 · 탐험지 소문 · 탐험 결과를 종류마다 최근 30건씩 (save.log)
const LOG_MAX = 30;
const Log = {
  add(t, k = 'toast'){
    if(typeof save === 'undefined' || !save || !t) return;
    const L = save.log || (save.log = []), last = L[L.length - 1];
    if(last && last.t === t && last.d === save.day) return; // 같은 날 같은 말은 한 번만
    L.push({ d:save.day, t, k });
    const same = L.filter(e => e.k === k); // 종류마다 30건까지 (알림이 많아도 소문·탐험 결과가 밀려나지 않게)
    if(same.length > LOG_MAX) L.splice(L.indexOf(same[0]), 1);
  },
};
function toast(t, k){ Log.add(t, k); $toast.textContent = t; $toast.style.opacity = 1; clearTimeout(toastTimer); toastTimer = setTimeout(()=>$toast.style.opacity = 0, 1900); }
// 선원이 최소 선원보다 모자라면 배를 제대로 못 몲: 최소 m명, 지금 p명 → 속도 ×(m+p)/2m, 회전 ×p/m
function crewShort(p){
  const m = SHIP().minCrew;
  return p >= m ? { sp:1, tn:1 } : { sp:(m + p) / (2 * m), tn:Math.max(0.1, p / m) };
}
// 배 위치: 측량사의 측량 능력만큼만 정확함. 측량 n → (9-n)/2도 단위로 반올림 (8 이상은 0.5도). 측량사가 없으면 ???
function fmtPos(lat, lon){
  const n = Math.min(8, seatVal('sur'));
  if(n <= 0) return '위도 ??? · 경도 ???';
  const w = 9 - n, r = c => Math.floor(2 * c / w + 0.5) * w / 2, f = v => String(Math.round(Math.abs(v) * 10) / 10);
  const a = r(lat), o = r(lon);
  return `${a >= 0 ? '북위' : '남위'} ${f(a)}° · ${o >= 0 ? '동경' : '서경'} ${f(o)}°`;
}
// 확인 팝업: askConfirm({ title, text, yes }, 확인했을 때 할 일)
let confirmYes = null;
function askConfirm(o, fn){
  $('cTitle').textContent = o.title; $('cText').innerHTML = o.text; $('cYes').textContent = o.yes || '지우기';
  confirmYes = fn; $('confirm').hidden = false;
}
$('cNo').addEventListener('click', () => { $('confirm').hidden = true; confirmYes = null; });
$('cYes').addEventListener('click', () => { $('confirm').hidden = true; const f = confirmYes; confirmYes = null; if(f) f(); });
// 왼쪽 위 계기판: 모두 막대 + 숫자 (보급은 supply.js의 Supply.hud)
function hudBars(pl){
  if(!pl) return;
  const w = (el, v) => { $(el).style.width = Math.max(0, Math.min(100, v * 100)) + '%'; };
  const hold = stat.hold(), used = cargoUsed();
  w('hullF', pl.hull / pl.maxHull); $('hullN').textContent = `${Math.max(0, Math.ceil(pl.hull))}/${pl.maxHull}`;
  w('sailF', pl.sail / 100);         $('sailN').textContent = `${Math.max(0, Math.ceil(pl.sail))}%`;
  w('crewF', pl.crew / pl.maxCrew);  $crew.textContent = `${pl.crew}/${pl.maxCrew}`;
  $('crewF').classList.toggle('low', pl.crew < SHIP().minCrew); // 최소 선원보다 적으면 빨갛게
  w('cargoF', hold ? used / hold : 0); $('cargoN').textContent = `${used}/${hold}`;
  $('cargoF').classList.toggle('full', used >= hold);
  // 선원 상태(컨디션): 항해사와 갑판장이 둘 다 앉아 있을 때만 보임 · 25 이하 빨강, 75 이상 하늘색
  const cv = Math.round(Cond.v()), show = Cond.shown();
  $('condRow').hidden = !show;
  if(show){ w('condF', cv / 100); $('condN').textContent = cv;
    for(const el of [$('condF'), $('condN')]){ el.classList.toggle('cLow', cv <= 25); el.classList.toggle('cGood', cv >= 75); } }
}
function showGold(){ $('goldShop').textContent = save.gold; }
function addGold(n){ save.gold += n; persist(); showGold(); }

// 누르고 있는 버튼 (손가락이 밖으로 끌려도 떼기 전까진 유지)
const held = { L:false, R:false, blk:false };
function bindHold(id, k){
  const b = $(id);
  const on = e => {
    e.preventDefault(); held[k] = true; b.classList.add('on'); hideHint();
    if(e.pointerId !== undefined){ try { b.setPointerCapture(e.pointerId); } catch(_) {} }
  };
  const off = () => { held[k] = false; b.classList.remove('on'); };
  b.addEventListener('pointerdown', on);
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev => b.addEventListener(ev, off));
  b.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' ') on(e); });
  b.addEventListener('keyup', off);
}
bindHold('turnL', 'L'); bindHold('turnR', 'R'); bindHold('blkBtn', 'blk');
let atkTap = false;
$('atkBtn').addEventListener('pointerdown', e => { e.preventDefault(); atkTap = true; $('atkBtn').classList.add('on'); });
['pointerup','pointercancel','pointerleave'].forEach(ev => $('atkBtn').addEventListener(ev, () => $('atkBtn').classList.remove('on')));

const W = Phaser.Math.Angle.Wrap, PI = Math.PI;
const FONT = '"Gowun Batang", serif';
