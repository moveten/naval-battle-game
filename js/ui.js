// ================= 항구·정비소·지도·이야기 화면 =================
const $port = $('port'), $map = $('map'), $dock = $('dockBtn');
const seaScene = () => game.scene.getScene('sea');

// ---------- 항구 ----------
const repairCost = pl => Math.ceil((pl.maxHull - pl.hull)*0.8 + (100 - pl.sail)*0.4);
// 항구에서 하는 일에도 시간이 걸려요 (수리·선원 모집·소문 하루, 선체 강화 5일, 선창 확장 10일, 공간 나누기 하루)
function passDays(n){ Calendar.add(n); $('date').textContent = Calendar.fmt(); }
const homeId = () => HEROES[HERO_ID()].start;
const portNm = id => (PORTS.find(p => p.id === id) || {}).nm || id;

function portStatus(){
  const pl = seaScene().player;
  $('pStatus').innerHTML = `<b>${Calendar.fmt()}</b> · 선체 <b>${Math.ceil(pl.hull)}/${pl.maxHull}</b> · 돛 <b>${Math.ceil(pl.sail)}%</b> · 선원 <b>${pl.crew}/${pl.maxCrew}</b> · 금화 <b>${save.gold}</b>`;
  $('pStatus').innerHTML += ` · 짐 <b>${cargoUsed()}/${stat.hold()}</b>`;
  const p = seaScene().inPort, lat = p ? p.lat : 0, days = Supply.daysLeft(pl.crew, lat), sc = Supply.fullCost();
  if(p) $('pTavern').textContent = `주점 · 소문 듣기 · 하루 · 금화 ${tavernFee(p.id)}`;
  renderWageBtn();
  $('pStatus').innerHTML += ` · 보급 <b>${days}일</b>`;
  Supply.hud(pl, lat);
  $('pSupply').textContent = sc <= 0 ? '🍞 보급 · 식량·물 가득' : save.gold >= sc ? `🍞 보급 · 식량·물 채우기 · ${sc} 금화` : `🍞 보급 · 가진 돈만큼 채우기 · ${save.gold} 금화`;
  $('pSupply').disabled = sc <= 0 || save.gold <= 0;
  $('pSupply').classList.toggle('hot', sc > 0 && Math.min(save.sup.food, save.sup.water) < Supply.cap() * 0.6);
  leaveArmed = false; $('pLeave').textContent = '⛵ 출항'; $('pLeave').classList.remove('armed');
  hudBars(pl);
  const rc = repairCost(pl);
  $('pRepair').textContent = rc > 0 ? `수리 · ${rc} 금화 · 하루` : '수리 · 필요 없음';
  $('pRepair').disabled = rc === 0 || save.gold < rc;
  const need = pl.maxCrew - pl.crew, n = Math.min(need, Math.floor(save.gold / CREW_COST));
  $('pCrew').textContent = need === 0 ? '선원 모집 · 가득 참' : `선원 모집 · ${n}명 ${n*CREW_COST} 금화 · 하루`;
  // 시작 도시에 주문한 강화가 다 만들어졌으면 조선소 버튼에 표시
  const ready = seaScene().inPort && seaScene().inPort.id === homeId() && Object.values(save.orders || {}).some(o => o.ready <= save.day);
  $('pShip').textContent = ready ? '조선소 · 주문한 강화가 다 됐어요!' : '조선소 · 배와 강화'; $('pShip').classList.toggle('hot', ready);
  $('pCrew').disabled = n === 0;
  $('pCrew').classList.toggle('hot', pl.crew < SHIP().minCrew); // 최소 선원보다 적으면 느리고 둔해짐
  renderStoryBtn();
  renderMeetBtn();
  renderSideBtn();
}

// 이야기 단계에 따라 항구에 생기는 특별 버튼
function renderStoryBtn(){
  const p = seaScene().inPort, a = Story.portAction(p), b = $('pStory');
  b.hidden = !a; if(!a) return;
  const ok = !a.when || a.when();
  b.textContent = ok ? a.label : `${a.label} · 금화가 모자라요`;
  b.disabled = !ok;
}
$('pStory').addEventListener('click', () => {
  const p = seaScene().inPort, a = Story.portAction(p);
  if(!a || (a.when && !a.when())) return;
  $port.hidden = true;
  Story.fire(a, () => Story.onPortEnter(p, () => { portStatus(); $port.hidden = false; }));
});

function openPort(sea, p){
  sea.inPort = p; sea.gasId = null; held.L = held.R = false; sea.voyageT = 0; // 입항하면 신선한 식량 보급
  const pl = sea.player;
  pl.img.x = p.x; pl.img.y = p.y; pl.st.vx = pl.st.vy = pl.st.speed = 0;
  pl.st.heading = p.out; pl.img.rotation = p.out;
  sea.cameras.main.centerOn(p.x, p.y);
  save.lastPort = p.id; persist();
  // 왼쪽 계기판도 항구 기준으로 바로 맞춤
  $pos.textContent = fmtPos(p.lat, p.lon);
  $('date').textContent = Calendar.fmt();
  Story.refreshGoal();
  $('pRegion').textContent = p.region;
  $('pName').textContent = p.nm;
  $('pOrg').textContent = p.org;
  $('pDesc').textContent = p.desc;
  $('pRumor').hidden = true; Tavern.hide();
  $dock.hidden = true; sea.dockShown = null;
  portStatus();
  Story.onPortEnter(p, () => Side.onPort(p, () => { save.introSeen = true; persist(); portStatus(); $port.hidden = false; spaceNote(); Fate.retireAsk(p); Fate.checkTime(); })); // 본편 → 곁가지 이야기 → 항구 (은퇴·1625년)
}
// 예전 저장으로 처음 들어왔을 때 한 번: 배 공간이 바뀐 것을 알려 줌
function spaceNote(){
  const back = save.spaceNote, ration = save.rationBack, lines = [];
  if(back !== undefined) lines.push(
    ['sys', '배 안 공간이 바뀌었어요. 이제 선원 자리, 식량·물 창고, 교역 짐칸이 같은 공간을 나눠 써요. 하나를 늘리면 다른 것이 줄어요.'],
    ['sys', `조선소의 '🛏 공간 나누기'에서 비율을 정해요.${back ? ` 선원·짐칸 강화는 없어져서, 쓴 금화 ${back}을 돌려받았어요.` : ''}`]);
  if(ration) lines.push(['sys', `비상 식량은 없어졌어요. 선원 수십 명의 며칠치 식량은 주머니에 들어가지 않으니까요. 산 값 ${ration} 금화를 돌려받았어요.`]);
  if(!lines.length) return;
  delete save.spaceNote; delete save.rationBack; persist();
  Dialog.playLines(lines);
}

$dock.addEventListener('click', () => { const sea = seaScene(); if(sea.nearPort){ Calendar.add(2); openPort(sea, sea.nearPort); Cond.dock(); } }); // 입항하면 이틀이 지남 · 선원이 쉬어 컨디션 회복

$('pSupply').addEventListener('click', () => {
  const pay = Supply.refill(); if(!pay) return;
  toast(`식량과 물을 실었어요 · -${pay} 금화`); portStatus();
});
$('pRepair').addEventListener('click', () => {
  const pl = seaScene().player, c = repairCost(pl);
  if(c === 0 || save.gold < c) return;
  addGold(-c); pl.hull = pl.maxHull; pl.sail = 100;
  if(pl.torn){ pl.torn = false; pl.img.setTexture(pl.key); }
  passDays(1); portStatus(); toast(`배를 고쳤어요 · 하루가 지났어요 (${Calendar.fmt()})`);
});
$('pCrew').addEventListener('click', () => {
  const pl = seaScene().player, n = Math.min(pl.maxCrew - pl.crew, Math.floor(save.gold / CREW_COST));
  if(n <= 0) return;
  addGold(-n*CREW_COST); Cond.hire(pl.crew, n); pl.crew += n; passDays(1); portStatus(); toast(`선원 ${n}명을 모았어요 · 하루가 지났어요 (${Calendar.fmt()})`);
});
$('pTavern').addEventListener('click', () => {
  const p = seaScene().inPort; if(!p) return;
  const fee = tavernFee(p.id); // 해역마다 정해진 술값 (금화 1~5)
  if(save.gold < fee){ toast(`술 한 잔 값 금화 ${fee}닢이 없어요`); return; }
  addGold(-fee);
  passDays(1); portStatus(); // 소문을 듣는 데 하루
  // J:로 시작하는 소문은 주앙에게만, B:는 블롬에게만
  const me = ({ blom:'B', emilia:'E', haegang:'H' })[save.hero] || 'J'; // E: 에밀리아나 · H: 윤해강
  const r = $('pRumor'), list = p.rumors.filter(t => !/^[JBEH]:/.test(t) || t[0] === me).map(t => t.replace(/^[JBEH]:/, ''));
  let pick = list[Math.floor(Math.random()*list.length)];
  if(list.length > 1) while(pick === r.dataset.last) pick = list[Math.floor(Math.random()*list.length)];
  if(Math.random() < 0.5){ const m = marketRumor(p.id); if(m && m !== r.dataset.last) pick = m; }
  if(Math.random() < 0.35){ const m = Explore.rumor(p); if(m && m !== r.dataset.last){ pick = m; Log.add(`${p.nm} 주점 · ${m}`, 'rumor'); } } // 가까운 탐험지 소문 (탐험일지에 남김)
  const past = Calendar.pastNews(); // 지난 역사 소식
  if(past.length && Math.random() < 0.25){ const h = past[Math.floor(Math.random()*past.length)]; if(h !== r.dataset.last) pick = h; }
  if(Calendar.inZone(p.lon, p.lat) && Math.random() < 0.25){ // 계절풍 이야기
    const s = Calendar.season();
    pick = s === 'sw' ? '지금은 남서 계절풍 철이오. 동쪽이나 북쪽으로 가는 배라면 지금 떠나게.' : s === 'ne' ? '북동 계절풍이 부는 철이라 서쪽으로 돌아가기 좋다네. 동쪽으로 가려면 5월까지 기다리게.' : '바람이 바뀌는 달이오. 한 달만 기다리면 계절풍이 제대로 불 거요.';
  }
  // 이 주점에 동료가 될 사람이 있으면, 주인이 먼저 그 사람을 아느냐고 물어봄 → 그 뒤에 이야기할 수 있음
  const mid = Crew.here(p.id);
  if(mid && !tvHeard(mid) && MATE_TV[mid]){ pick = MATE_TV[mid]; (save.tvHeard || (save.tvHeard = {}))[mid] = true; persist(); renderMeetBtn(); }
  r.dataset.last = pick; Tavern.show(p, pick); // 주점 장면: 주인이 말풍선으로 들려줌 (tavern.js)
});
// 다른 메뉴를 누르면 원래 항구 화면으로
$port.querySelector('.menu').addEventListener('click', e => { const b = e.target.closest('button'); if(b && b.id !== 'pTavern') Tavern.hide(); }, true);
$('pTrade').addEventListener('click', () => { $port.hidden = true; renderTrade(); $trade.hidden = false; });
$('tClose').addEventListener('click', () => { $trade.hidden = true; portStatus(); $port.hidden = false; });
$('pShip').addEventListener('click', () => { $port.hidden = true; shopOpen(); $shop.hidden = false; });
let leaveArmed = false;
// 밀린 급료 정산 버튼 (economy.js) · 정산하기 전에는 출항 못 함
function renderWageBtn(){ const b = $('pWage'), due = save.wageDue || 0; b.hidden = !due; if(due) b.textContent = `💰 급료 정산 · 금화 ${due}`; }
$('pWage').addEventListener('click', () => { Econ.settle(); renderWageBtn(); showGold(); });
$('pLeave').addEventListener('click', () => {
  const sea = seaScene(), p = sea.inPort;
  if(save.wageDue){ toast(`밀린 급료 금화 ${save.wageDue}을 정산해야 출항할 수 있어요`); renderWageBtn(); return; }
  if(save.noShip){ toast('배가 없어요. 조선소에서 배를 사세요'); return; }
  if(sea.player.crew <= 0){ toast('선원이 없어요. 선원을 모으세요'); return; }
  // 보급이 절반도 안 되면 한 번 더 물어봄
  const days = Supply.daysLeft(sea.player.crew, p ? p.lat : 0);
  if(!leaveArmed && Math.min(save.sup.food, save.sup.water) < Supply.cap() * 0.5){
    leaveArmed = true; $('pLeave').textContent = `⚠ 보급 ${days}일치 · 그래도 출항`; $('pLeave').classList.add('armed'); return;
  }
  $port.hidden = true; sea.inPort = null; sea.leftPort = p ? p.id : null; sea.leftDay = save.day; // 하루가 지나면 같은 항구에 다시 들어갈 수 있음
  sea.moored = false; sea.anchorKey = null; sea.setSails(false); // 출항하면 돛은 접힌 채로
  hintShown = true; $hint.style.opacity = 1;
});

// ---------- 조선소 (배 사고팔기 + 강화) ----------
let shopTab = 'ships', buyArmed = null;
const resale = () => save.noShip ? 0 : Math.floor(SHIP().price / 2); // 배를 잃었으면 되팔 배가 없음
function shopOpen(){
  const p = seaScene().inPort;
  const ready = p && p.id === homeId() && Object.values(save.orders || {}).some(o => o.ready <= save.day);
  // 배를 파는 조선소만 '함선 바꾸기' 탭이 있음 · 주문한 강화가 다 됐으면 강화 탭부터 · 배를 안 팔면 공간 나누기부터
  shopTab = save.noShip ? 'ships' : ready ? 'up' : shipsHere() ? 'ships' : 'lay';
  buyArmed = null; layDraft = null; collectOrders(); renderShop();
}
// 시작 도시 조선소에 다시 오면, 다 만들어진 강화를 달아 줌
function collectOrders(){
  const p = seaScene().inPort; if(!p || p.id !== homeId() || !save.orders) return;
  const done = [];
  for(const [k, o] of Object.entries(save.orders)) if(o.ready <= save.day){
    save.up[k] = Math.max(save.up[k], o.lv); delete save.orders[k]; done.push(`${UPG.find(u => u.k === k).nm} ${o.lv}단계`);
  }
  if(done.length){ persist(); seaScene().applyUpgrades(); toast(`주문한 강화를 달았어요 · ${done.join(', ')}`); }
}
// 이 조선소에서 지금 배 말고 다른 배를 파는지 (지금 배만 팔면 '함선 바꾸기' 탭 없음)
const shipsHere = () => { const p = seaScene().inPort; return !!p && Object.entries(SHIPS).some(([id, sh]) => sh.sold.includes(p.id) && (save.noShip || id !== save.ship)); };
function renderShop(){
  showGold();
  if(save.rental){ // 윤해강: 빌린 정크는 배 바꾸기 · 공간 나누기 · 강화를 못 함
    document.querySelectorAll('#shopTabs button').forEach(b => { b.hidden = true; });
    $('shipPane').hidden = true; $('layPane').hidden = true; $('upPane').hidden = false;
    $('upInfo').innerHTML = '임씨 상단에서 빌린 정크예요.<br>배 바꾸기 · 공간 나누기 · 강화는 독립한 뒤에 할 수 있어요.';
    $('upList').innerHTML = ''; return;
  }
  document.querySelectorAll('#shopTabs button').forEach(b => { b.hidden = false; });
  const showShips = save.noShip || shipsHere();
  document.querySelector('#shopTabs button[data-t="ships"]').hidden = !showShips;
  if(!showShips && shopTab === 'ships') shopTab = 'lay';
  document.querySelectorAll('#shopTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === shopTab));
  $('shipPane').hidden = shopTab !== 'ships'; $('upPane').hidden = shopTab !== 'up'; $('layPane').hidden = shopTab !== 'lay';
  if(shopTab === 'ships') renderShips(); else if(shopTab === 'lay') renderLay(); else renderUps();
}

// ---------- 공간 나누기: 선원 자리 · 보급 · 짐칸 ----------
// 바꾸고 싶은 만큼 −/+ 로 정한 뒤 '이대로 바꾸기' (짐은 실은 만큼은 남겨 둬야 함)
let layDraft = null;
const layFee = d => 10 + 2 * (Math.abs(d.crew - save.lay.crew) + Math.abs(d.sup - save.lay.sup)); // 옮긴 칸만큼 목수 품삯
function layLimits(d){
  const sh = SHIP(), room = Space.room(), used = cargoUsed();
  return { crew:[sh.minCrew, Math.min(sh.maxCrew, room - d.sup - used)], sup:[sh.minSup, room - d.crew - used] };
}
function layDays(crew, sup){ // 선원이 가득일 때 버티는 날 (서늘한 바다 / 더운 바다)
  const cap = sup * SUP_PER, u = lat => Supply.use(Math.max(crew, 1), lat);
  return [40, 0].map(lat => Math.floor(cap / Math.max(u(lat).food, u(lat).water)));
}
function renderLay(){
  const sh = SHIP(), room = Space.room(), used = cargoUsed(), pl = seaScene().player;
  if(!layDraft) layDraft = { ...save.lay };
  const d = layDraft, hold = room - d.crew - d.sup, lim = layLimits(d), [cool, hot] = layDays(d.crew, d.sup);
  const pct = n => (n / room * 100).toFixed(1) + '%';
  const step = (f, v) => [-5, -1, 1, 5].map(k => `<button data-f="${f}" data-d="${k}" ${v + k < lim[f][0] || v + k > lim[f][1] ? 'disabled' : ''}>${k > 0 ? '+' : '−'}${Math.abs(k)}</button>`);
  const row = (f, nm, v, note) => { const b = step(f, v);
    return `<div class="layRow"><div class="lName"><b class="dot ${f}"></b>${nm}</div>
      <div class="lCtl">${b[0]}${b[1]}<span class="lNum">${v}칸</span>${b[2]}${b[3]}</div><div class="lNote">${note}</div></div>`; };
  const s = save.sup, leave = Math.max(0, pl.crew - d.crew), c = d.sup * SUP_PER;
  const sell = Math.floor(Math.max(0, s.food - c) * FOOD_PRICE + Math.max(0, s.water - c) * WATER_PRICE);
  const changed = d.crew !== save.lay.crew || d.sup !== save.lay.sup, fee = layFee(d);
  const warn = [leave ? `선원 ${leave}명이 배에서 내려요` : '', sell ? `넘치는 식량·물은 항구에 팔아요 (+${sell} 금화)` : ''].filter(Boolean).join(' · ');
  $('layInfo').innerHTML = `배 안 공간 <b>${room}칸</b> = 선원 + 식량·물 + 짐칸`;
  $('layBar').innerHTML = `<i class="crew" style="width:${pct(d.crew)}"></i><i class="sup" style="width:${pct(d.sup)}"></i><i class="hold" style="width:${pct(hold)}"><em style="width:${hold ? (used / hold * 100).toFixed(1) : 0}%"></em></i>`;
  $('layRows').innerHTML =
    row('crew', '선원 자리', d.crew, `최소 ${sh.minCrew} · 최대 ${sh.maxCrew}명 · 지금 탄 선원 ${pl.crew}명`) +
    row('sup', '식량·물 창고', d.sup, `최소 ${sh.minSup}칸 · 선원 ${d.crew}명이면 약 ${cool}일 (더운 바다 ${hot}일)`) +
    `<div class="layRow"><div class="lName"><b class="dot hold"></b>교역 짐칸</div><div class="lCtl"><span class="lNum">${hold}칸</span></div>
      <div class="lNote">남는 칸이 짐칸이 돼요 · 지금 실은 짐 ${used}칸${used ? ' (실은 짐보다 줄일 수 없어요)' : ' · 0칸도 돼요'}</div></div>`;
  $('layWarn').textContent = changed ? `${warn ? warn + ' · ' : ''}목수 품삯 ${fee} 금화 · 하루가 걸려요` : '';
  $('layApply').textContent = changed ? `이대로 바꾸기 · ${fee} 금화` : '이대로 바꾸기';
  $('layApply').disabled = !changed || save.gold < fee;
  $('layReset').disabled = (() => { const f = Space.fitLay(sh, save.roomLv, used); return f.crew === d.crew && f.sup === d.sup; })();
}
$('layRows').addEventListener('click', e => {
  const b = e.target.closest('button[data-f]'); if(!b || b.disabled) return;
  const f = b.dataset.f, lim = layLimits(layDraft);
  layDraft[f] = Math.max(lim[f][0], Math.min(lim[f][1], layDraft[f] + Number(b.dataset.d)));
  renderLay();
});
$('layReset').addEventListener('click', () => { layDraft = Space.fitLay(SHIP(), save.roomLv, cargoUsed()); renderLay(); });
$('layApply').addEventListener('click', () => {
  const fee = layFee(layDraft); if(save.gold < fee) return;
  // 테스트 모드 켜는 조건: 모험 시작 다음날 + 처음 동료가 갑판장 + 장비를 모두 뺌
  const testKey = save.day === dayOf(1600, 3, 1) + 1 && save.seats.bos === HEROES[HERO_ID()].mates[0] && !Object.values(save.eq || {}).some(Boolean);
  save.gold -= fee;
  const r = Supply.relay(layDraft.crew, layDraft.sup); layDraft = null; passDays(1); showGold(); hudBars(seaScene().player);
  toast(`공간을 다시 나눴어요 · 하루가 지났어요${r.left ? ` · 선원 ${r.left}명 내림` : ''}${r.back ? ` · 식량·물 +${r.back} 금화` : ''}`);
  renderShop();
  if(testKey && !Admin.on()){ Admin.turn(true); setTimeout(() => toast('🛠 테스트 모드 ON · 세계 지도 아래에 [관리자] 버튼이 생겼어요'), 1800); }
});
$('shopTabs').addEventListener('click', e => { const b = e.target.closest('button[data-t]'); if(!b) return; shopTab = b.dataset.t; buyArmed = null; renderShop(); });

function renderShips(){
  const p = seaScene().inPort, cur = SHIP(), up = save.up;
  $('shipNow').innerHTML = save.noShip ? '타고 있는 배가 없어요 · 새로운 배를 구입' : `금화 <b>${resale()}</b>에 ${cur.nm}${josa(cur.nm, '을', '를')} 팔고 새로운 배를 구입`;
  const portName = id => (PORTS.find(q => q.id === id) || {}).nm || id;
  const cmp = (v, c, txt) => `<span class="${v > c ? 'better' : v < c ? 'worse' : ''}">${txt}</span>`;
  // 지금 타는 배와 이 항구에서 파는 배만 보여 줌
  $('shipList').innerHTML = Object.entries(SHIPS).filter(([id, sh]) => (!save.noShip && id === save.ship) || (p && sh.sold.includes(p.id))).map(([id, sh]) => {
    const mine = !save.noShip && id === save.ship, here = p && sh.sold.includes(p.id);
    const hull = shipHull(sh, 0), room = roomOf(sh, 0);
    const stats = [
      cmp(sh.speed, cur.speed, `속도 ${Math.round(sh.speed*100)}%`),
      cmp(sh.turn, cur.turn, `회전 ${Math.round(sh.turn*100)}%`),
      cmp(hull, stat.hull(), `선체 ${hull}`),
      cmp(room, Space.room(), `공간 ${room}칸`),
      cmp(sh.maxCrew, cur.maxCrew, `선원 ${sh.minCrew}~${sh.maxCrew}명`),
      cmp(sh.guns, cur.guns, `대포 ${sh.guns}문`),
      cmp(sh.seats, cur.seats, `자리 ${sh.seats}`),
      sh.roomMax ? '선창 확장 가능' : '',
    ].filter(Boolean).join(' · ');
    const net = sh.price - resale(), over = cargoUsed() - (room - sh.minCrew - sh.minSup);
    let btn;
    if(mine) btn = '<button disabled>현재 함선</button>';
    else if(!here) btn = '<button disabled>여기선 못 사요</button>';
    else if(over > 0) btn = `<button disabled>짐 ${over}칸 초과</button>`;
    else if(save.gold < net) btn = `<button disabled>${net} 금화</button>`;
    else btn = `<button data-ship="${id}" class="${buyArmed === id ? 'armed' : ''}">${buyArmed === id ? '한 번 더 누르면 구입' : net < 0 ? `${-net} 금화 받기` : net + ' 금화'}</button>`; // 지금 배가 더 비싸면 차액을 받음
    return `<div class="shipRow${mine ? ' mine' : ''}">
      <div class="sInfo"><div class="nm">${sh.nm} <small>${sh.org}</small></div>
      <div class="ds">${sh.desc}</div><div class="st">${stats}</div></div>${btn}</div>`;
  }).join('');
}
$('shipList').addEventListener('click', e => {
  const b = e.target.closest('button[data-ship]'); if(!b || b.disabled) return;
  const id = b.dataset.ship;
  if(buyArmed !== id){ buyArmed = id; renderShips(); return; } // 비싼 물건이라 두 번 눌러야 삼
  const sh = SHIPS[id], net = sh.price - resale();
  if(save.gold < net || !Space.fits(sh, cargoUsed())) return;
  addGold(-net); save.ship = id; save.roomLv = 0; save.up.hull = 0; buyArmed = null; layDraft = null; // 선체 강화·선창 확장은 그 배에만
  if(save.noShip){ save.noShip = false; seaScene().player.img.setVisible(true); } // 다시 배를 가짐
  const L = Space.fitLay(sh, 0, cargoUsed());
  seaScene().applyShip(); Supply.relay(L.crew, L.sup); // 새 배가 만들어진 대로 나눔 (짐이 들어가게)
  const pc = seaScene().player.crew; if(pc < sh.minCrew) setTimeout(() => toast(`선원이 ${sh.nm}의 최소 선원 ${sh.minCrew}명보다 적어요. 느리고 둔하니 선원을 모으세요`), 1200);
  const off = Crew.fit(); persist();
  if(off.length) setTimeout(() => toast(`자리가 줄어 ${off.map(m => CHARS[m.ch].nm).join(', ')} 쉬는 중`), 1600);
  toast(`새 배 ${sh.nm}! 선체를 새로 손봤어요`);
  renderShop();
});

function renderUps(){
  const p = seaScene().inPort, home = p && p.id === homeId(), hn = portNm(homeId()), sh = SHIP(), orders = save.orders || {};
  $('upInfo').textContent = `대포·장전·사거리·돛: ${hn}에서 주문 · 배를 바꿔도 남음 / 선체·선창: 그 배에만`;
  const used = gunUsed(), go = gunOrder();
  // 포 강화 5칸: 대포 빨강 · 장전 연두 · 사거리 파랑 (강화한 순서가 아니라 색깔 순서), 주문 중인 칸은 반만 채움
  const gunDots = GUN_K.map(k => `<i style="color:${GUN_COLOR[k]}">${'●'.repeat(save.up[k])}</i>`).join('')
    + (go ? `<i style="color:${GUN_COLOR[go]}">◐</i>` : '') + '○'.repeat(Math.max(0, MAX_LV - used));
  $('upList').innerHTML = UPG.map(u => {
    const gun = GUN_K.includes(u.k), lv = save.up[u.k], o = orders[u.k], ulv = upLv(u.k);
    const max = gun ? used >= MAX_LV : lv >= MAX_LV, c = upCost(u.k, ulv), shop = SHOP_UP.includes(u.k);
    const dots = gun ? (u.k === 'cannon' ? gunDots : `<i class="gunLv" style="color:${GUN_COLOR[u.k]}">${lv}단계</i>`)
      : '●'.repeat(lv) + (o ? '◐' : '') + '○'.repeat(Math.max(0, MAX_LV - lv - (o ? 1 : 0)));
    let desc = lv >= MAX_LV || max ? u.ds(lv) : `${u.ds(lv)} → ${u.ds(lv + 1).replace(/^[^\d+−]*/, '')}`, note = '', btn, off;
    if(u.k === 'cannon') note = '대포·장전·사거리는 합쳐서 5단계까지 · 한 번에 하나만 주문';
    if((u.k === 'reload' || u.k === 'range') && sh.guns < MAX_LV) note = `${sh.nm}은 대포 ${sh.guns}문이라 ${sh.guns}단계까지만 효과가 있어요`;
    if(shop){
      if(o){ const left = o.ready - save.day; btn = '주문함'; off = true;
        note = left > 0 ? `${o.lv}단계 만드는 중 · ${left}일 뒤 ${hn} 조선소에서 받아요` : `${o.lv}단계가 다 됐어요 · ${hn} 조선소에서 받아요`; }
      else if(max){ btn = '최대'; off = true; }
      else if(gun && go){ btn = '하나만 주문'; off = true; }
      else if(!home){ btn = `${hn}에서만`; off = true; }
      else { btn = `${c} 금화 · ${ORDER_DAYS[ulv]}일`; off = save.gold < c; }
    } else { btn = max ? '최대' : `${c} 금화 · ${HULL_DAYS}일`; off = max || save.gold < c; note = `이 배에만 남아요 · 보강하는 동안 ${HULL_DAYS}일이 지나요`; }
    return `<div class="up${gun ? ' gun' : ''}"><div><span class="nm">${u.nm}</span><span class="lv">${dots}</span></div>
      <div class="ds">${desc}${note ? `<br><small>${note}</small>` : ''}</div>
      <button data-k="${u.k}" ${off ? 'disabled' : ''}>${btn}</button></div>`;
  }).join('') + roomUpRow();
}
// 선창 확장: 큰 배만 두 단계. 늘어난 칸은 짐칸으로 · 단계마다 속도 -5% · 두 단계 모두면 동료 자리 +1
function roomUpRow(){
  const sh = SHIP(), lv = save.roomLv || 0, mx = sh.roomMax, c = ROOM_COSTS[lv];
  if(!mx) return `<div class="up"><div><span class="nm">선창 확장</span></div>
    <div class="ds">${sh.nm}처럼 작은 배는 넓힐 곳이 없어요. 큰 배(나우·정크선·플류트·갤리온)만 조금 넓힐 수 있어요</div>
    <button disabled>못 해요</button></div>`;
  const max = lv >= mx;
  return `<div class="up"><div><span class="nm">선창 확장</span><span class="lv">${'●'.repeat(lv) + '○'.repeat(mx - lv)}</span></div>
    <div class="ds">배 안 공간 ${roomOf(sh, lv)}칸${max ? '' : ` → ${roomOf(sh, lv + 1)}칸`} · 속도 -5%${lv + 1 === mx ? ' · 동료 자리 +1' : ''} · 이 배에만 남아요</div>
    <button data-room="1" ${max || save.gold < c ? 'disabled' : ''}>${max ? '최대' : `${c} 금화 · ${ROOM_DAYS}일`}</button></div>`;
}
$('upList').addEventListener('click', e => {
  if(e.target.closest('button[data-room]')){
    const lv = save.roomLv || 0, c = ROOM_COSTS[lv];
    if(lv >= SHIP().roomMax || save.gold < c) return;
    save.gold -= c; save.roomLv = lv + 1; passDays(ROOM_DAYS); layDraft = null;
    Crew.fit(); seaScene().applyShip && seaScene().applyShip();
    toast(`선창을 넓혔어요 · 배 안 공간 ${Space.room()}칸 · 속도 -5%${save.roomLv >= SHIP().roomMax ? ' · 동료 자리 +1' : ''} · ${ROOM_DAYS}일이 지났어요`); renderShop(); return;
  }
  const b = e.target.closest('button[data-k]'); if(!b) return;
  const k = b.dataset.k, lv = save.up[k], gun = GUN_K.includes(k), ulv = upLv(k), c = upCost(k, ulv), nm = UPG.find(u => u.k === k).nm;
  if((gun ? gunUsed() : lv) >= MAX_LV || save.gold < c) return;
  if(SHOP_UP.includes(k)){ // 주문: 며칠 뒤 시작 도시에서 받음 (포 강화는 한 번에 하나)
    const p = seaScene().inPort; if(!p || p.id !== homeId() || (save.orders || {})[k] || (gun && gunOrder())) return;
    save.gold -= c; (save.orders ||= {})[k] = { lv:lv + 1, ready:save.day + ORDER_DAYS[ulv] }; persist();
    toast(`${nm} ${lv + 1}단계를 주문했어요 · ${ORDER_DAYS[ulv]}일 뒤에 받으러 오세요`);
  } else { // 선체: 바로 보강, 5일이 지남
    save.gold -= c; save.up[k]++; passDays(HULL_DAYS); seaScene().applyUpgrades();
    toast(`선체를 보강했어요 · ${HULL_DAYS}일이 지났어요`);
  }
  renderShop();
});
$('closeShop').addEventListener('click', () => { $shop.hidden = true; portStatus(); $port.hidden = false; });

// ---------- 세계 지도 ----------
function drawMap(){
  $('adminBtn').hidden = !Admin.on(); // 테스트 모드면 [관리자] 버튼
  const sea = seaScene(), c = $('mapCanvas');
  const Wd = c.clientWidth, Ht = c.clientHeight, dpr = window.devicePixelRatio || 1;
  c.width = Wd*dpr; c.height = Ht*dpr;
  const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const s = Math.min(Wd/WORLD_W, Ht/WORLD_H), ox = (Wd - WORLD_W*s)/2, oy = (Ht - WORLD_H*s)/2;
  const path = P => { ctx.beginPath(); P.p.forEach(([x, y], i) => i ? ctx.lineTo(ox + x*s, oy + y*s) : ctx.moveTo(ox + x*s, oy + y*s)); ctx.closePath(); };
  ctx.save();
  ctx.beginPath(); ctx.rect(ox, oy, WORLD_W*s, WORLD_H*s); ctx.clip();
  ctx.fillStyle = '#1d5a73'; ctx.fillRect(ox, oy, WORLD_W*s, WORLD_H*s);
  ctx.lineWidth = 1.2; ctx.strokeStyle = '#d9c48f';
  ctx.fillStyle = '#8f9e6b'; path(MAINLAND); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1d5a73'; for(const C of CARVES){ path(C); ctx.fill(); ctx.stroke(); }
  const goldKnown = save.story.pieces.length >= 6; // 조각 6개를 모으면 황금의 섬이 지도에 나타남
  ctx.fillStyle = '#8f9e6b'; for(const I of ISLANDS){ if(I === GOLD_ISLE && !goldKnown) continue; path(I); ctx.fill(); ctx.stroke(); }
  if(goldKnown){ ctx.fillStyle = '#e8c172'; path(GOLD_ISLE); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 1;
  for(let lon = LON0; lon <= LON1; lon += 10){ const [x] = geo(lon, 0); ctx.beginPath(); ctx.moveTo(ox + x*s, oy); ctx.lineTo(ox + x*s, oy + WORLD_H*s); ctx.stroke(); }
  for(let lat = -40; lat <= LAT1; lat += 10){ const [, y] = geo(0, lat); ctx.beginPath(); ctx.moveTo(ox, oy + y*s); ctx.lineTo(ox + WORLD_W*s, oy + y*s); ctx.stroke(); }
  ctx.restore();
  ctx.font = 'bold 11px "Gowun Batang", serif';
  ctx.lineJoin = 'round';
  // 항구 점은 모두 찍고, 이름은 겹치지 않는 자리에만 (자리가 없으면 생략)
  const found = sea.ports.filter(p => save.found[p.id]);
  const boxes = [], goalPort = (Story.step().target || {}).port, lastPort = save.lastPort;
  for(const p of found){
    const x = ox + p.x*s, y = oy + p.y*s;
    ctx.fillStyle = '#c9533b'; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, PI*2); ctx.fill();
    boxes.push({ x0:x - 4, y0:y - 4, x1:x + 4, y1:y + 4 });
  }
  const order = [...found].sort((a, b) => (b.id === goalPort) - (a.id === goalPort) || (b.id === lastPort) - (a.id === lastPort));
  const hit = r => boxes.some(q => r.x0 < q.x1 && r.x1 > q.x0 && r.y0 < q.y1 && r.y1 > q.y0);
  for(const p of order){
    const x = ox + p.x*s, y = oy + p.y*s, tw = ctx.measureText(p.nm).width, th = 11;
    const spots = [[x + 5, y - 5], [x + 5, y + 13], [x - 5 - tw, y - 5], [x - 5 - tw, y + 13], [x - tw/2, y - 9], [x - tw/2, y + 18]];
    for(const [lx, ly] of spots){
      const r = { x0:lx - 1, y0:ly - th, x1:lx + tw + 1, y1:ly + 2 };
      if(r.x0 < 0 || r.x1 > Wd || r.y0 < 0 || r.y1 > Ht || hit(r)) continue;
      boxes.push(r);
      ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.lineWidth = 3; ctx.strokeText(p.nm, lx, ly);
      ctx.fillStyle = '#f3ecd9'; ctx.fillText(p.nm, lx, ly);
      break;
    }
  }
  const pl = sea.player, px = ox + pl.img.x*s, py = oy + pl.img.y*s;
  ctx.save(); ctx.translate(px, py); ctx.rotate(pl.st.heading);
  ctx.fillStyle = '#c9a24a'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -6); ctx.lineTo(-3, 0); ctx.lineTo(-6, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(201,162,74,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, 13, 0, PI*2); ctx.stroke();
  const goal = Story.target(sea);
  if(goal){
    const gx = ox + goal.x*s, gy = oy + goal.y*s;
    ctx.strokeStyle = '#f3c95a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(gx, gy, 9, 0, PI*2); ctx.stroke();
    ctx.font = 'bold 12px "Gowun Batang", serif'; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 3;
    const t = '목표: ' + goal.nm, tw = ctx.measureText(t).width, tx = gx + 12 + tw > Wd - 4 ? gx - 12 - tw : gx + 12; // 오른쪽 끝이면 왼쪽에 씀
    ctx.strokeText(t, tx, gy + 16); ctx.fillStyle = '#f3dfa0'; ctx.fillText(t, tx, gy + 16);
  }
  // 황금의 섬: 조각 6개를 모은 뒤엔 목표가 아니어도 표시
  if(goldKnown && !(goal && goal.nm.includes('황금의 섬'))){
    const [ix, iy] = geo(146.4, 35.0), gx = ox + ix*s, gy = oy + iy*s;
    ctx.strokeStyle = 'rgba(232,193,114,.9)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(gx, gy, 7, 0, PI*2); ctx.stroke();
    ctx.font = 'bold 11px "Gowun Batang", serif'; const tw = ctx.measureText('황금의 섬').width;
    // 항구 이름과 겹치지 않는 자리 고르기 (아래 → 더 아래 → 위 → 왼쪽)
    const spots = [[gx - tw/2, gy + 20], [gx - tw/2, gy + 34], [gx - tw/2, gy - 12], [gx - tw - 10, gy + 4]];
    const hit = ([x, y]) => boxes.some(b => x < b.x1 && x + tw > b.x0 && y - 11 < b.y1 && y + 2 > b.y0);
    const [lx, ly] = spots.find(p => !hit(p)) || spots[0];
    ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 3; ctx.strokeText('황금의 섬', lx, ly);
    ctx.fillStyle = '#e8c172'; ctx.fillText('황금의 섬', lx, ly);
  }
  // 곁가지 이야기 목표: 하늘색 고리
  for(const m of Side.marks()){
    const [mx, my] = geo(m.lon, m.lat), x = ox + mx*s, y = oy + my*s;
    ctx.strokeStyle = '#7ec8e3'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 7, 0, PI*2); ctx.stroke();
  }
  // 찾은 탐험지: 금빛 마름모 (전설을 찾은 곳은 흐리게)
  for(const st of SiteSet.list()){
    if(!Explore.st(st.id).found) continue;
    const x = ox + st.x*s, y = oy + st.y*s, done = st.legend && Explore.st(st.id).legend;
    ctx.fillStyle = done ? '#8a7a5a' : '#e8c172'; ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.lineTo(x + 4, y); ctx.lineTo(x, y + 5); ctx.lineTo(x - 4, y); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  const n = PORTS.filter(p => save.found[p.id]).length, ns = SiteSet.list().filter(st => Explore.st(st.id).found).length;
  $('mapInfo').textContent = `${Calendar.fmt()} · 발견한 항구 ${n}/${PORTS.length} · 탐험지 ${ns}/${SiteSet.list().length} · ${save.hero === 'haegang' ? (save.rental ? '빌린 정크 · 상단의 바다 안' : '독립한 정크') : save.hero === 'emilia' ? `전설 ${EmMaps.legends().length}/5 · 지도 소식 ${save.story.infoN || 0}/3` : `${save.hero === 'blom' ? '단서' : '해도 조각'} ${save.story.pieces.length}/6`}`;
  $('mapSeason').textContent = Calendar.seasonText();
  // 대서양 바람 화살표 (일 년 내내): 무역풍은 서쪽으로, 편서풍은 동쪽으로
  const arrow = (lo, la, a, col) => {
    const [mx, my] = geo(lo, la), x = ox + mx*s, y = oy + my*s, L2 = 12, c = Math.cos(a), sn = Math.sin(a);
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x - c*L2, y - sn*L2); ctx.lineTo(x + c*L2, y + sn*L2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + c*(L2 + 5), y + sn*(L2 + 5)); ctx.lineTo(x + c*L2 - sn*4, y + sn*L2 + c*4); ctx.lineTo(x + c*L2 + sn*4, y + sn*L2 - c*4); ctx.closePath(); ctx.fill();
  };
  for(const [lo, la] of [[-36, 18], [-50, 16], [-64, 21]]) arrow(lo, la, Calendar.TRADE.a, 'rgba(232,210,150,.75)');
  for(const [lo, la] of [[-62, 40], [-45, 42], [-30, 38]]) arrow(lo, la, Calendar.WEST.a, 'rgba(232,210,150,.75)');
  // 계절풍 화살표
  const season = Calendar.season();
  if(season){
    const a = season === 'sw' ? -PI/4 : PI*0.75;
    ctx.strokeStyle = 'rgba(143,196,207,.85)'; ctx.fillStyle = 'rgba(143,196,207,.85)'; ctx.lineWidth = 1.6;
    const spots = [[55, 15], [65, 8], [75, 0], [88, 12], [62, -4], [113, 12], [118, 20], [125, 28], [108, 6]];
    for(const [lo, la] of spots){
      const [mx, my] = geo(lo, la), x = ox + mx*s, y = oy + my*s, L2 = 14, c = Math.cos(a), sn = Math.sin(a);
      ctx.beginPath(); ctx.moveTo(x - c*L2, y - sn*L2); ctx.lineTo(x + c*L2, y + sn*L2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + c*(L2 + 5), y + sn*(L2 + 5)); ctx.lineTo(x + c*L2 - sn*4, y + sn*L2 + c*4); ctx.lineTo(x + c*L2 + sn*4, y + sn*L2 - c*4); ctx.closePath(); ctx.fill();
    }
  }
}
$('mapBtn').addEventListener('click', () => {
  const sea = seaScene(); if(sea.inPort || sea.boarding) return;
  sea.mapOpen = true; sea.gasId = null; $map.hidden = false; drawMap();
});
// 항구 안에서도 지도를 봄 (닫으면 항구로)
let mapFromPort = false;
$('pMap').addEventListener('click', () => { mapFromPort = true; $port.hidden = true; $map.hidden = false; drawMap(); });
$('mapClose').addEventListener('click', () => {
  $map.hidden = true; resetArm(false); titleArm(false);
  if(mapFromPort){ mapFromPort = false; portStatus(); $port.hidden = false; } else seaScene().mapOpen = false;
});
// 처음 화면으로 (주인공 바꾸기): 저장하고 다시 불러오면 제목 화면이 나옴. 바다 한가운데면 마지막 항구에서 이어져서 두 번 눌러야 함
let titleArmed = false;
function titleArm(on){ titleArmed = on; $('titleBtn').textContent = on ? '항구에서 이어져요 · 한 번 더' : '🏠 주인공 바꾸기'; $('titleBtn').classList.toggle('danger', on); }
$('titleBtn').addEventListener('click', () => {
  if(!seaScene().inPort && !titleArmed){ titleArm(true); return; }
  persist(); location.hash = ''; location.reload();
});

// ---------- 해도 조각 ----------
function renderPieces(){
  if(save.hero === 'haegang'){ // 윤해강: 해도 조각 대신 상단 장부 (독립 · 7장 조건)
    const card = (t, a, b, ok) => `<div class="piece ${ok ? 'got p2' : 'missing'}"><b>${t}</b><span class="where">${a}</span><span class="clue">${b}</span></div>`;
    $('pieces').querySelector('h2').textContent = '상단 장부';
    $('piecesInfo').textContent = save.rental ? '임씨 상단의 정크를 빌려 모는 중 · 독립하면 어느 바다로든 갈 수 있어요' : '독립한 정크 선장 · 세상 모든 바다를 알고 금화를 모아 보르도로';
    $('pieceGrid').innerHTML =
      card('배', save.rental ? '빌린 정크' : '내 배', save.rental ? `독립 값 금화 ${FREE_GOLD.toLocaleString()} + 쌀 ${FREE_RICE}` : '임씨 상단에서 독립했어요', !save.rental) +
      card('상납금', save.rental ? `매달 1일 금화 ${RENT_TRIBUTE}` : '없음', save.rental ? '북위 0° 북쪽 · 동경 100° 동쪽만' : '어느 바다로든', !save.rental) +
      card('항구', `${H7.ports()}/${PORTS.length}`, '모든 항구를 발견', H7.ports() >= PORTS.length) +
      card('탐험지', `${H7.sites()}/${SiteSet.list().length}`, '이번 이야기의 모든 탐험지', H7.sites() >= SiteSet.list().length) +
      card('금화', `${save.gold.toLocaleString()}/${H7_GOLD.toLocaleString()}`, '보르도 대상단의 총수가 되려면', save.gold >= H7_GOLD);
    return;
  }
  if(save.hero === 'emilia'){ // 에밀리아나: 해도 조각 대신 아버지의 지도책 (지도 소식 · 전설)
    const L = EmMaps.legends(), list = EmMaps.list();
    $('pieces').querySelector('h2').textContent = '놀라운 바다의 책';
    $('piecesInfo').textContent = `지도 소식 ${save.story.infoN || 0}/3 · 모은 전설 ${L.length}/5 · 전설 다섯 가지를 모아 마요르카로`;
    $('pieceGrid').innerHTML = list.map((m, i) => `<div class="piece got p${i + 1}"><b>${m.t}</b><span class="where">${m.nm}</span><span class="clue">${m.where}</span></div>`).join('')
      + `<div class="piece ${L.length ? 'got p6' : 'missing'}"><b>전설 ${L.length}/5</b><span class="where">${L.length ? L.map(id => ITEMS[id].nm).join(' · ') : '아직 찾지 못했어요'}</span></div>`;
    return;
  }
  const have = save.story.pieces, B = save.hero === 'blom', w = B ? '단서' : '조각'; // 블롬은 해도 조각 대신 단서
  $('pieces').querySelector('h2').textContent = B ? '황금의 섬 단서' : '아버지의 해도';
  $('piecesInfo').textContent = have.length === 6 ? (B ? '여섯 단서가 모두 모였다. 섬의 위치가 드러난다.' : '여섯 조각이 모두 모였다. 섬의 위치가 드러난다.') : `모은 ${w} ${have.length}/6 · 모두 모으면 황금의 섬이 지도에 나타나요`;
  $('pieceGrid').innerHTML = [1, 2, 3, 4, 5, 6].map(n => {
    const p = (B ? BLOM_PIECES : PIECES)[n];
    return have.includes(n)
      ? `<div class="piece got p${n}"><b>${w} ${n}</b><span class="where">${p.place}</span><span class="clue">${p.clue}</span></div>`
      : `<div class="piece missing"><b>?</b><span class="where">아직 찾지 못했어요</span></div>`;
  }).join('');
}
$('piecesBtn').addEventListener('click', () => { $map.hidden = true; renderPieces(); $('pieces').hidden = false; });
// 항해일지: 최근 30건 (새 것이 위)
const LOG_ICON = { toast:'💬', rumor:'🍺', explore:'🧭' };
let logKind = 'all';
function renderJournal(){
  document.querySelectorAll('#logTabs button').forEach(b => b.classList.toggle('on', b.dataset.k === logKind));
  const L = (save.log || []).filter(e => logKind === 'all' || e.k === logKind).slice().reverse();
  const fmt = day => { const t = new Date(DAY0 + day * 864e5); return `${t.getUTCFullYear()}.${t.getUTCMonth() + 1}.${t.getUTCDate()}`; };
  $('logList').innerHTML = L.length ? L.map(e => `<div class="logRow k-${e.k}"><span class="lDate">${fmt(e.d)}</span><span class="lText">${LOG_ICON[e.k] || '💬'} ${e.t}</span></div>`).join('')
    : '<p class="tNone">아직 기록이 없어요.</p>';
}
// 어디서 열었는지 기억해 두었다가 닫으면 그리로 돌아감 (지도 버튼 · 바다 · 항구)
let logBack = 'map';
function openJournal(){
  const sea = seaScene(); if(!sea) return;
  logBack = !$map.hidden ? 'map' : $port.hidden ? 'sea' : 'port';
  if(logBack === 'map') $map.hidden = true; else if(logBack === 'sea'){ sea.mapOpen = true; sea.gasId = null; held.L = held.R = false; } // 보는 동안 바다를 멈춤
  renderJournal(); $('logBox').hidden = false;
}
$('logBtn').addEventListener('click', openJournal);
$('logTabs').addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if(!b) return; logKind = b.dataset.k; renderJournal(); });
$('logClose').addEventListener('click', () => {
  $('logBox').hidden = true;
  if(logBack === 'map'){ $map.hidden = false; drawMap(); } else if(logBack === 'sea') seaScene().mapOpen = false;
});
$('piecesClose').addEventListener('click', () => { $('pieces').hidden = true; $map.hidden = false; drawMap(); });

// 처음부터 다시 (팝업으로 한 번 더 물어봄)
let resetArmed = false;
function resetArm(on){ resetArmed = on; $('resetBtn').textContent = on ? '정말 지울까요? 한 번 더 누르면 처음부터' : '처음부터 다시'; $('resetBtn').classList.toggle('danger', on); }
$('resetBtn').addEventListener('click', () => {
  askConfirm({
    title:'처음부터 다시 할까요?',
    text:`${HEROES[HERO_ID()].nm}의 진행이 모두 지워지고 처음 화면으로 돌아가요.<br>지우면 되돌릴 수 없어요. 다른 주인공의 저장과 엔딩 모음은 그대로 남아요.`,
    yes:'지우고 처음부터',
  }, () => { location.hash = 'reset=' + HERO_ID(); location.reload(); }); // 이 주인공 저장만 지우고 제목 화면으로
});
window.addEventListener('resize', () => { if(!$map.hidden) drawMap(); });

// ---------- 관리자 창 (테스트 모드에서만 · 세계 지도 아래 [관리자]) ----------
const ADMIN_ROWS = [
  { k:'view',    nm:'기본 시야', ds:'탐험지를 찾는 거리 (항구는 × 1.25)', fmt:v => `${v}px` },
  { k:'daySec',  nm:'바다의 하루', ds:'바다에서 하루가 지나는 시간', fmt:v => `${v}초` },
  { k:'knot',    nm:'순풍 속도', ds:'배 속도 100%로 바람을 등지고 갈 때', fmt:v => `${v}노트` },
  { k:'eatN',    nm:'하루 보급', ds:'선원 몇 명이 하루에 식량 1 · 물 1을 먹는지', fmt:v => `${v}명당 1` },
];
function renderAdmin(){
  $('admBuild').textContent = `v.${BUILD}`;
  $('admRows').innerHTML = ADMIN_ROWS.map(r => {
    if(r.toggle){ const on = !!(Admin.s[r.k] ?? ADMIN_DEF[r.k]);
      return `<div class="admRow"><div class="admTop"><b>${r.nm}</b><button class="admTog${on ? ' on' : ''}" data-tog="${r.k}">${on ? '켜짐' : '꺼짐'}</button></div><div class="admDs">${r.ds}</div></div>`; }
    const [lo, hi, st] = ADMIN_RANGE[r.k], v = Admin.s[r.k] ?? ADMIN_DEF[r.k];
    return `<div class="admRow"><div class="admTop"><b>${r.nm}</b><span class="admVal" id="admV_${r.k}">${r.fmt(Admin.s[r.k] ?? ADMIN_DEF[r.k])}</span></div>
      <div class="admDs">${r.ds}</div>
      <div class="admCtl"><input type="range" data-k="${r.k}" min="${lo}" max="${hi}" step="${st}" value="${v ?? hi}"><button class="reset" data-def="${r.k}">기본</button></div></div>`;
  }).join('');
}
$('adminBtn').addEventListener('click', () => { $map.hidden = true; renderAdmin(); $('admin').hidden = false; });
$('admRows').addEventListener('input', e => {
  const el = e.target.closest('input[data-k]'); if(!el) return;
  const k = el.dataset.k, v = k === 'sailDmg' ? Math.round(Number(el.value) * 10) / 10 : Number(el.value);
  Admin.set(k, v); $('admV_' + k).textContent = ADMIN_ROWS.find(r => r.k === k).fmt(v);
});
$('admRows').addEventListener('click', e => {
  const t = e.target.closest('button[data-tog]');
  if(t){ const k = t.dataset.tog; Admin.set(k, !(Admin.s[k] ?? ADMIN_DEF[k])); renderAdmin(); return; }
  const b = e.target.closest('button[data-def]'); if(!b) return;
  delete Admin.s[b.dataset.def]; Admin.save(); renderAdmin();
});
$('admClose').addEventListener('click', () => { $('admin').hidden = true; $map.hidden = false; drawMap(); });
$('admOff').addEventListener('click', () => {
  askConfirm({ title:'테스트 모드를 끌까요?', text:'관리자 설정이 모두 원래대로 돌아가요. 다시 켜려면 처음 켤 때와 같은 방법을 써야 해요.', yes:'끄기' }, () => {
    Admin.turn(false); $('admin').hidden = true; $map.hidden = false; drawMap(); toast('테스트 모드를 껐어요');
  });
});

// 세로 화면: 왼쪽 위 계기판 바로 아래에 목표 글자를 둠 (계기판 줄 수가 바뀌어도)
if(window.ResizeObserver){
  const placeGoal = () => { const r = $('left').getBoundingClientRect(); document.body.style.setProperty('--goalTop', Math.round(r.bottom + 8) + 'px'); };
  new ResizeObserver(placeGoal).observe($('left')); window.addEventListener('resize', placeGoal); placeGoal();
}

// ⚓ 정박 / ⛵ 출항 (연안에서만)
$('sailBtn').addEventListener('click', () => { const sea = seaScene(); if(!sea || sea.inPort || sea.boarding || !sea.player.alive) return; sea.setSails(!sea.sailsOpen); });
$('anchorBtn').addEventListener('click', () => {
  const sea = seaScene(); if(!sea || sea.inPort || sea.boarding) return;
  if(sea.moored) sea.setMoored(false); else if(sea.coastal()) sea.setMoored(true);
});
