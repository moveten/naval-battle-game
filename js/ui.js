// ================= 항구·정비소·지도·이야기 화면 =================
const $port = $('port'), $map = $('map'), $dock = $('dockBtn');
const seaScene = () => game.scene.getScene('sea');

// ---------- 항구 ----------
const repairCost = pl => Math.ceil((pl.maxHull - pl.hull)*0.4 + (100 - pl.sail)*0.2);

function portStatus(){
  const pl = seaScene().player;
  $('pStatus').innerHTML = `<b>${Calendar.fmt()}</b> · 선체 <b>${Math.ceil(pl.hull)}/${pl.maxHull}</b> · 돛 <b>${Math.ceil(pl.sail)}%</b> · 선원 <b>${pl.crew}/${pl.maxCrew}</b> · 금화 <b>${save.gold}</b>`;
  $('pStatus').innerHTML += ` · 짐 <b>${cargoUsed()}/${stat.hold()}</b>`;
  const p = seaScene().inPort, lat = p ? p.lat : 0, days = Supply.daysLeft(pl.crew, lat), sc = Supply.fullCost();
  $('pStatus').innerHTML += ` · 보급 <b>${days}일</b>`;
  Supply.hud(pl, lat);
  $('pSupply').textContent = sc <= 0 ? `🍞 보급 · 식량·물 가득 (${days}일치)` : save.gold >= sc ? `🍞 보급 · 식량·물 채우기 · ${sc} 금화 (지금 ${days}일치)` : `🍞 보급 · 가진 돈만큼 채우기 · ${save.gold} 금화`;
  $('pSupply').disabled = sc <= 0 || save.gold <= 0;
  $('pSupply').classList.toggle('hot', sc > 0 && days < SHIP().sup * 0.6);
  leaveArmed = false; $('pLeave').textContent = '⛵ 출항'; $('pLeave').classList.remove('armed');
  $('cargoN').textContent = `${cargoUsed()}/${stat.hold()}`;
  const rc = repairCost(pl);
  $('pRepair').textContent = rc > 0 ? `수리 · ${rc} 금화` : '수리 · 필요 없음';
  $('pRepair').disabled = rc === 0 || save.gold < rc;
  const need = pl.maxCrew - pl.crew, n = Math.min(need, Math.floor(save.gold / CREW_COST));
  $('pCrew').textContent = need === 0 ? '선원 모집 · 가득 참' : `선원 모집 · ${n}명 ${n*CREW_COST} 금화`;
  $('pCrew').disabled = n === 0;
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
  $pos.textContent = `${p.lat >= 0 ? '북위' : '남위'} ${Math.abs(p.lat).toFixed(1)}° · ${p.lon >= 0 ? '동경' : '서경'} ${Math.abs(p.lon).toFixed(1)}°`;
  $('date').textContent = Calendar.fmt();
  Story.refreshGoal();
  $('pRegion').textContent = p.region;
  $('pName').textContent = p.nm;
  $('pOrg').textContent = p.org;
  $('pDesc').textContent = p.desc;
  $('pRumor').hidden = true;
  $dock.hidden = true; sea.dockShown = null;
  portStatus();
  Story.onPortEnter(p, () => Side.onPort(p, () => { save.introSeen = true; persist(); portStatus(); $port.hidden = false; })); // 본편 → 곁가지 이야기 → 항구
}

$dock.addEventListener('click', () => { const sea = seaScene(); if(sea.nearPort){ Calendar.add(2); openPort(sea, sea.nearPort); } }); // 입항하면 이틀이 지남

$('pSupply').addEventListener('click', () => {
  const pay = Supply.refill(); if(!pay) return;
  toast(`식량과 물을 실었어요 · -${pay} 금화`); portStatus();
});
$('pRepair').addEventListener('click', () => {
  const pl = seaScene().player, c = repairCost(pl);
  if(c === 0 || save.gold < c) return;
  addGold(-c); pl.hull = pl.maxHull; pl.sail = 100;
  if(pl.torn){ pl.torn = false; pl.img.setTexture(pl.key); }
  portStatus();
});
$('pCrew').addEventListener('click', () => {
  const pl = seaScene().player, n = Math.min(pl.maxCrew - pl.crew, Math.floor(save.gold / CREW_COST));
  if(n <= 0) return;
  addGold(-n*CREW_COST); pl.crew += n; portStatus();
});
$('pTavern').addEventListener('click', () => {
  const p = seaScene().inPort; if(!p) return;
  const r = $('pRumor'), list = p.rumors;
  let pick = list[Math.floor(Math.random()*list.length)];
  if(list.length > 1) while(pick === r.dataset.last) pick = list[Math.floor(Math.random()*list.length)];
  if(Math.random() < 0.5){ const m = marketRumor(p.id); if(m && m !== r.dataset.last) pick = m; }
  if(Math.random() < 0.35){ const m = Explore.rumor(p); if(m && m !== r.dataset.last) pick = m; } // 가까운 탐험지 소문
  const past = Calendar.pastNews(); // 지난 역사 소식
  if(past.length && Math.random() < 0.25){ const h = past[Math.floor(Math.random()*past.length)]; if(h !== r.dataset.last) pick = h; }
  if(Calendar.inZone(p.lon, p.lat) && Math.random() < 0.25){ // 계절풍 이야기
    const s = Calendar.season();
    pick = s === 'sw' ? '지금은 남서 계절풍 철이오. 동쪽이나 북쪽으로 가는 배라면 지금 떠나게.' : s === 'ne' ? '북동 계절풍이 부는 철이라 서쪽으로 돌아가기 좋다네. 동쪽으로 가려면 5월까지 기다리게.' : '바람이 바뀌는 달이오. 한 달만 기다리면 계절풍이 제대로 불 거요.';
  }
  r.dataset.last = pick; r.textContent = `“${pick}”`; r.hidden = false;
});
$('pTrade').addEventListener('click', () => { $port.hidden = true; renderTrade(); $trade.hidden = false; });
$('tClose').addEventListener('click', () => { $trade.hidden = true; portStatus(); $port.hidden = false; });
$('pShip').addEventListener('click', () => { $port.hidden = true; shopOpen(); $shop.hidden = false; });
let leaveArmed = false;
$('pLeave').addEventListener('click', () => {
  const sea = seaScene(), p = sea.inPort;
  // 보급이 절반도 안 되면 한 번 더 물어봄
  const days = Supply.daysLeft(sea.player.crew, p ? p.lat : 0);
  if(!leaveArmed && days < SHIP().sup * 0.5){
    leaveArmed = true; $('pLeave').textContent = `⚠ 보급 ${days}일치 · 그래도 출항`; $('pLeave').classList.add('armed'); return;
  }
  $port.hidden = true; sea.inPort = null; sea.leftPort = p ? p.id : null;
  hintShown = true; $hint.style.opacity = 1;
});

// ---------- 조선소 (배 사고팔기 + 강화) ----------
let shopTab = 'ships', buyArmed = null;
const resale = () => Math.floor(SHIP().price / 2);
function shopOpen(){
  const p = seaScene().inPort;
  shopTab = Object.entries(SHIPS).some(([id, sh]) => id !== save.ship && p && sh.sold.includes(p.id)) ? 'ships' : 'up';
  buyArmed = null; renderShop();
}
function renderShop(){
  showGold();
  document.querySelectorAll('#shopTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === shopTab));
  $('shipPane').hidden = shopTab !== 'ships'; $('upPane').hidden = shopTab !== 'up';
  if(shopTab === 'ships') renderShips(); else renderUps();
}
$('shopTabs').addEventListener('click', e => { const b = e.target.closest('button[data-t]'); if(!b) return; shopTab = b.dataset.t; buyArmed = null; renderShop(); });

function renderShips(){
  const p = seaScene().inPort, cur = SHIP(), up = save.up;
  $('shipNow').innerHTML = `지금 배: <b>${cur.nm}</b> · 새 배를 사면 지금 배는 <b>${resale()}</b> 금화에 넘겨요`;
  const portName = id => (PORTS.find(q => q.id === id) || {}).nm || id;
  const cmp = (v, c, txt) => `<span class="${v > c ? 'better' : v < c ? 'worse' : ''}">${txt}</span>`;
  $('shipList').innerHTML = Object.entries(SHIPS).map(([id, sh]) => {
    const mine = id === save.ship, here = p && sh.sold.includes(p.id);
    const hull = shipHull(sh, up.hull), hold = shipHold(sh, up.hold), crew = shipCrew(sh, up.crew);
    const stats = [
      cmp(sh.speed, cur.speed, `속도 ${Math.round(sh.speed*100)}%`),
      cmp(sh.turn, cur.turn, `회전 ${Math.round(sh.turn*100)}%`),
      cmp(hull, stat.hull(), `선체 ${hull}`),
      cmp(hold, stat.hold(), `짐칸 ${hold}`),
      cmp(crew, stat.crew(), `선원 ${crew}`),
      cmp(sh.guns, cur.guns, `대포 ${sh.guns}문`),
      cmp(sh.sup, cur.sup, `보급 ${sh.sup}일`),
      cmp(sh.seats, cur.seats, `자리 ${sh.seats}`),
    ].join(' · ');
    const net = sh.price - resale(), over = cargoUsed() - hold;
    let btn;
    if(mine) btn = '<button disabled>타는 배</button>';
    else if(!here) btn = '<button disabled>여기선 못 사요</button>';
    else if(over > 0) btn = `<button disabled>짐 ${over}칸 초과</button>`;
    else if(save.gold < net) btn = `<button disabled>${net} 금화</button>`;
    else btn = `<button data-ship="${id}" class="${buyArmed === id ? 'armed' : ''}">${buyArmed === id ? '한 번 더 누르면 구입' : net + ' 금화'}</button>`;
    const tag = mine ? '<span class="tag">타는 배</span>' : here ? '<span class="tag">이 항구에서 판매</span>' : `<span class="tag off">판매: ${sh.sold.map(portName).join(', ')}</span>`;
    return `<div class="shipRow${mine ? ' mine' : ''}">
      <div class="sInfo"><div class="nm">${sh.nm} <small>${sh.org}</small> ${tag}</div>
      <div class="ds">${sh.desc}</div><div class="st">${stats}</div></div>${btn}</div>`;
  }).join('');
}
$('shipList').addEventListener('click', e => {
  const b = e.target.closest('button[data-ship]'); if(!b || b.disabled) return;
  const id = b.dataset.ship;
  if(buyArmed !== id){ buyArmed = id; renderShips(); return; } // 비싼 물건이라 두 번 눌러야 삼
  const sh = SHIPS[id], net = sh.price - resale();
  if(save.gold < net || cargoUsed() > shipHold(sh, save.up.hold)) return;
  addGold(-net); save.ship = id; persist(); buyArmed = null;
  seaScene().applyShip(); Supply.clamp();
  const off = Crew.fit(); persist();
  if(off.length) setTimeout(() => toast(`자리가 줄어 ${off.map(m => CHARS[m.ch].nm).join(', ')} 쉬는 중`), 1600);
  toast(`새 배 ${sh.nm}! 선체를 새로 손봤어요`);
  renderShop();
});

function renderUps(){
  $('upList').innerHTML = UPG.map(u => {
    const lv = save.up[u.k], max = lv >= MAX_LV, c = cost(lv);
    const dots = '●'.repeat(lv) + '○'.repeat(MAX_LV - lv);
    const desc = max ? u.ds(lv) : `${u.ds(lv)} → ${u.ds(lv + 1).replace(/^[^\d+]*/, '')}`;
    return `<div class="up"><div><span class="nm">${u.nm}</span><span class="lv">${dots}</span></div>
      <div class="ds">${desc}</div>
      <button data-k="${u.k}" ${max || save.gold < c ? 'disabled' : ''}>${max ? '최대' : c + ' 금화'}</button></div>`;
  }).join('');
}
$('upList').addEventListener('click', e => {
  const b = e.target.closest('button[data-k]'); if(!b) return;
  const k = b.dataset.k, lv = save.up[k], c = cost(lv);
  if(lv >= MAX_LV || save.gold < c) return;
  save.gold -= c; save.up[k]++; persist();
  seaScene().applyUpgrades();
  renderShop();
});
$('closeShop').addEventListener('click', () => { $shop.hidden = true; portStatus(); $port.hidden = false; });

// ---------- 세계 지도 ----------
function drawMap(){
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
  for(const st of SITES){
    if(!Explore.st(st.id).found) continue;
    const x = ox + st.x*s, y = oy + st.y*s, done = st.legend && Explore.st(st.id).legend;
    ctx.fillStyle = done ? '#8a7a5a' : '#e8c172'; ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.lineTo(x + 4, y); ctx.lineTo(x, y + 5); ctx.lineTo(x - 4, y); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  const n = PORTS.filter(p => save.found[p.id]).length, ns = SITES.filter(st => Explore.st(st.id).found).length;
  $('mapInfo').textContent = `${Calendar.fmt()} · 발견한 항구 ${n}/${PORTS.length} · 탐험지 ${ns}/${SITES.length} · ${save.hero === 'blom' ? '단서' : '해도 조각'} ${save.story.pieces.length}/6`;
  $('mapSeason').textContent = Calendar.seasonText();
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
$('mapClose').addEventListener('click', () => { $map.hidden = true; seaScene().mapOpen = false; resetArm(false); });

// ---------- 해도 조각 ----------
function renderPieces(){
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
$('piecesClose').addEventListener('click', () => { $('pieces').hidden = true; $map.hidden = false; drawMap(); });

// 처음부터 다시 (두 번 눌러야 지워짐)
let resetArmed = false;
function resetArm(on){ resetArmed = on; $('resetBtn').textContent = on ? '정말 지울까요? 한 번 더 누르면 처음부터' : '처음부터 다시'; $('resetBtn').classList.toggle('danger', on); }
$('resetBtn').addEventListener('click', () => {
  if(!resetArmed){ resetArm(true); return; }
  try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem('naval-save-v1'); } catch(e) {}
  location.reload();
});
window.addEventListener('resize', () => { if(!$map.hidden) drawMap(); });
