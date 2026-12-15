// 밤의 어둡기: f = 하루 중 지난 몫 (0~1)
const NIGHT_A = 0.55;
const GOAL_RING = 56; // 이야기 목표(바다의 한 곳) 노란 고리 반지름 · 이 안에 들어가면 일어남
function nightAlpha(f){
  const t = Math.max(0, Math.min(20, f * 20));
  if(t < 3) return NIGHT_A;                          // 밤
  if(t < 5) return NIGHT_A * (1 - (t - 3) / 2);      // 새벽: 점점 밝아짐
  if(t < 15) return 0;                               // 낮
  if(t < 17) return NIGHT_A * (t - 15) / 2;          // 저녁: 점점 어두워짐
  return NIGHT_A;                                    // 밤 (끝나면 날짜가 바뀜)
}
// ================= 바다 (세계 지도) =================
class Sea extends Phaser.Scene {
  constructor(){ super('sea'); }

  drawShip(key, hull, deck, sail, accent, torn){
    const s = this.make.graphics({ add:false });
    s.fillStyle(hull, 1).fillPoints([{x:2,y:22},{x:16,y:6},{x:62,y:7},{x:86,y:22},{x:62,y:37},{x:16,y:38}], true);
    s.fillStyle(deck, 1).fillPoints([{x:8,y:22},{x:19,y:11},{x:60,y:12},{x:78,y:22},{x:60,y:32},{x:19,y:33}], true);
    s.lineStyle(1, hull, .6); for(let x = 26; x < 66; x += 8) s.lineBetween(x, 13, x, 31);
    s.fillStyle(0x222222, 1); [24,44,64].forEach(x => { s.fillRect(x-3, 3, 6, 5); s.fillRect(x-3, 36, 6, 5); });
    s.fillStyle(sail, 1);
    if(torn) s.fillRoundedRect(30, 4, 6, 11, 3).fillRoundedRect(30, 25, 6, 15, 3).fillRoundedRect(52, 16, 5, 13, 3);
    else s.fillRoundedRect(30, 4, 6, 36, 3).fillRoundedRect(52, 7, 5, 30, 3);
    s.fillStyle(accent, 1).fillCircle(33, 22, 2.5).fillCircle(54.5, 22, 2.2);
    s.generateTexture(key, 88, 44); s.destroy();
  }

  // 배 종류별 모습 (위에서 내려다본 모습, 뱃머리가 오른쪽)
  drawShipType(key, look, torn){
    const L = look.len, B = look.beam, Wd = L + 10, H = B + 14, cy = H/2, x0 = 5;
    const hullC = look.sail === 'junk' ? 0x5a2e1a : 0x4a2a14, deckC = look.sail === 'junk' ? 0x9a6a3a : 0x8a5a32;
    const g = this.make.graphics({ add:false });
    const hull = look.flat
      ? [{x:x0,y:cy-B*0.42},{x:x0+L*0.78,y:cy-B/2},{x:x0+L,y:cy},{x:x0+L*0.78,y:cy+B/2},{x:x0,y:cy+B*0.42}]
      : [{x:x0,y:cy},{x:x0+L*(look.narrow?0.2:0.12),y:cy-B/2},{x:x0+L*0.7,y:cy-B/2+1},{x:x0+L,y:cy},{x:x0+L*0.7,y:cy+B/2-1},{x:x0+L*(look.narrow?0.2:0.12),y:cy+B/2}];
    g.fillStyle(hullC, 1).fillPoints(hull, true);
    const cx = x0 + L*0.52, inset = hull.map(p => ({ x:cx + (p.x - cx)*0.86, y:cy + (p.y - cy)*0.7 })); // 갑판은 선체를 조금 줄인 모양
    g.fillStyle(deckC, 1).fillPoints(inset, true);
    g.lineStyle(1, hullC, .55); for(let x = x0 + L*0.2; x < x0 + L*0.75; x += 8) g.lineBetween(x, cy - B*0.33, x, cy + B*0.33);
    if(look.castle){ g.fillStyle(0x6b4423, 1).fillRect(x0 + L*0.05, cy - B*0.3, L*0.17, B*0.6); g.fillStyle(0x6b4423, 1).fillRect(x0 + L*0.8, cy - B*0.22, L*0.1, B*0.44); }
    // 대포 (한쪽 대포 수만큼)
    const guns = Object.values(SHIPS).find(sh => sh.look === look).guns;
    g.fillStyle(0x222222, 1);
    for(let i = 0; i < guns; i++){ const x = x0 + L*(0.28 + 0.44*(guns === 1 ? 0.5 : i/(guns - 1))); g.fillRect(x - 3, cy - B/2 - 2, 6, 5); g.fillRect(x - 3, cy + B/2 - 3, 6, 5); }
    // 돛
    look.masts.forEach((m, i) => {
      const mx = x0 + L*m;
      if(torn && i % 2 === 1) return; // 찢어진 돛
      if(look.sail === 'square'){
        const span = B*(look.narrow ? 0.85 : 1.0) * (i === 0 || i === look.masts.length - 1 ? 0.85 : 1);
        g.fillStyle(0xf3ecd9, 1).fillRoundedRect(mx - 3, cy - span/2, 6, torn ? span*0.45 : span, 3);
      } else if(look.sail === 'junk'){
        const span = B*0.95;
        g.fillStyle(0xa0522d, 1).fillRoundedRect(mx - 4, cy - span/2, 8, torn ? span*0.5 : span, 2);
        g.lineStyle(1, 0x5a2e1a, 1); for(let k = 1; k < 5; k++) g.lineBetween(mx - 4, cy - span/2 + span*k/5, mx + 4, cy - span/2 + span*k/5);
      } else { // 삼각돛: 비스듬한 긴 돛
        const len = (look.masts.length === 1 ? L*0.62 : L*0.4) * (torn ? 0.5 : 1);
        const yard = [mx + len*0.55, cy - B*0.28, mx - len*0.45, cy + B*0.12]; // 비스듬한 활대
        g.fillStyle(0xf3ecd9, 1).fillTriangle(yard[0], yard[1], yard[2], yard[3], mx - len*0.02, cy + B*(torn ? 0.3 : 0.5));
        g.lineStyle(1, 0xc9bfa5, 1).lineBetween(mx + len*0.25, cy - B*0.12, mx - len*0.02, cy + B*(torn ? 0.3 : 0.5));
        g.lineStyle(2.5, 0x6b4423, 1).lineBetween(yard[0], yard[1], yard[2], yard[3]);
      }
      g.fillStyle(0xc9a24a, 1).fillCircle(mx, cy, 2.4);
    });
    g.generateTexture(key, Wd, H); g.destroy();
  }

  makeTextures(){
    if(this.textures.exists('waves')) return;
    const w = this.make.graphics({ add:false });
    w.fillStyle(0x1d5a73, 1).fillRect(0, 0, 256, 256);
    const rnd = new Phaser.Math.RandomDataGenerator(['sea']);
    for(let i = 0; i < 46; i++){
      const x = rnd.between(0,256), y = rnd.between(0,256), len = rnd.between(8,22);
      w.lineStyle(2, 0x8fc4cf, rnd.realInRange(.15,.4)); w.beginPath(); w.arc(x, y, len, PI*1.15, PI*1.85); w.strokePath();
    }
    w.generateTexture('waves', 256, 256); w.destroy();
    this.drawShip('ship', 0x4a2a14, 0x8a5a32, 0xf3ecd9, 0xc9a24a, false);
    this.drawShip('ship_torn', 0x4a2a14, 0x8a5a32, 0xf3ecd9, 0xc9a24a, true);
    this.drawShip('enemy', 0x2b1e18, 0x5a4030, 0x3b3633, 0xc9533b, false);
    this.drawShip('enemy_torn', 0x2b1e18, 0x5a4030, 0x3b3633, 0xc9533b, true);
    this.drawShip('dutch', 0x3a2a1a, 0x7a5a3a, 0xf6f1e4, 0xe07b1f, false);
    this.drawShip('dutch_torn', 0x3a2a1a, 0x7a5a3a, 0xf6f1e4, 0xe07b1f, true);
    for(const [id, sh] of Object.entries(SHIPS)){ this.drawShipType('ship_' + id, sh.look, false); this.drawShipType('ship_' + id + '_torn', sh.look, true); }
  }

  create(){
    this.makeTextures();
    kills = 0; Story.refreshGoal();
    $over.hidden = true; $('overTitle').textContent = '침몰했습니다';
    showGold();
    this.grapple = 0; this.boarding = false; this.inPort = null; this.mapOpen = false;
    this.moored = false; this.anchorKey = null; this.mooredHintT = 0; // 정박 (anchorBtn)
    this.sailsOpen = false; this.sailKey = null; // 돛: 접기(멈춤) / 전개(전속) (sailBtn)
    this.leftPort = null; this.dockShown = null; this.nearestDist = Infinity; this.posT = 0;

    this.water = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, 'waves').setOrigin(0).setScrollFactor(0);
    this.drawWorld();

    // 항구
    this.ports = PORTS.map(p => { const [x, y] = geo(p.lon, p.lat); return { ...p, x, y }; });
    this.ports.forEach(p => p.out = this.findOpenSea(p.x, p.y));
    this.portG = this.add.graphics();
    this.portLabels = {};
    for(const p of this.ports){
      this.portLabels[p.id] = this.add.text(p.x, p.y - 54, p.nm, { fontFamily:FONT, fontSize:'22px', fontStyle:'bold', color:'#f3ecd9', stroke:'#0b1e26', strokeThickness:4 }).setOrigin(0.5).setDepth(3);
    }
    this.drawPorts();
    this.siteG = null; this.siteShown = null; Explore.draw(this); // 탐험지

    // 바람·날씨·보급품
    this.wind = { a: Math.random()*PI*2, target:0, t:0 }; this.wind.target = this.wind.a;
    this.weather = { storm:false, t:70, bolt:3 };
    this.barrels = []; this.barrelT = 3;
    this.barrelG = this.add.graphics();

    this.fxLow = this.add.graphics();
    this.aimG = this.add.graphics();
    this.fx = [];
    const start = this.ports.find(p => p.id === save.lastPort) || this.ports[0];
    this.player = this.makeShip(start.x, start.y, 'ship_' + save.ship, true, 0);
    if(save.crewN !== undefined) this.player.crew = Math.max(0, Math.min(save.crewN, this.player.maxCrew)); // 저장된 선원 수
    this.player.img.setVisible(!save.noShip); // 배를 잃었으면 배가 없음
    this.player.st.heading = start.out; this.player.img.rotation = start.out;
    this.enemies = []; this.enemyT = 45;
    this.neutrals = []; this.forceStorm = false; Story.stormLon = null;
    this.fxHigh = this.add.graphics().setDepth(5);
    this.ballG = this.add.graphics().setDepth(5); this.balls = [];
    this.hpG = this.add.graphics().setDepth(6);
    this.uiG = this.add.graphics().setScrollFactor(0).setDepth(20);
    this.goalLabel = this.add.text(0, 0, '', { fontFamily:FONT, fontSize:'14px', fontStyle:'bold', color:'#f3dfa0', stroke:'#0b1e26', strokeThickness:4 }).setScrollFactor(0).setDepth(21).setOrigin(0.5);
    this.dark = this.add.rectangle(0, 0, 4000, 4000, 0x061018, 1).setOrigin(0).setScrollFactor(0).setDepth(15).setAlpha(0);
    this.nightRect = this.add.rectangle(0, 0, 4000, 4000, 0x040b22, 1).setOrigin(0).setScrollFactor(0).setDepth(14.5).setAlpha(0); // 밤 (테스트 모드 '밤낮')
    this.stormG = this.add.graphics().setScrollFactor(0).setDepth(16);
    this.rain = Array.from({ length:260 }, () => ({ x:Math.random()*2000, y:Math.random()*1200, s:500 + Math.random()*300 })); // 폭풍 빗금
    this.shakeCool = 0;

    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD_W, WORLD_H);
    cam.startFollow(this.player.img, true, 0.08, 0.08);
    cam.centerOn(start.x, start.y);

    this.keys = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys('W,A,S,D');

    // 왼쪽 화면 어디든 누르면 가속
    this.input.addPointer(2);
    this.joy = { id:null, bx:0, by:0, dx:0, dy:0 };
    this.gasId = null; this.gasPos = { x:0, y:0 };
    this.input.on('pointerdown', p => {
      // 가속은 왼쪽 아래 ⛵ 돛 버튼으로 (화면을 누르고 있지 않아도 됨)
    });
    this.input.on('pointermove', p => { if(p.id === this.gasId) this.gasPos = { x:p.x, y:p.y }; });
    const gasOff = p => { if(p.id === this.gasId) this.gasId = null; };
    this.input.on('pointerup', gasOff); this.input.on('pointerupoutside', gasOff);

    this.onResize = size => this.water.setSize(size.width, size.height);
    this.scale.on('resize', this.onResize);
    this.events.once('shutdown', () => this.scale.off('resize', this.onResize));

    // 항구에 정박한 채로 시작 (제주 마을 이야기 중이면 마을 화면으로)
    // 켤 때마다 제목 화면(주인공 고르기)부터 · 주인공을 바꿔 다시 불러온 직후와 자동 시험 때는 건너뜀
    this.time.delayedCall(10, () => {
      const go = () => { const st = Story.step(); st.village ? Village.open() : st.ending ? Ending.show() : openPort(this, start); };
      const skip = PICK && PICK.a !== 'reset';
      if(!save.hero || (!skip && !navigator.webdriver)) showTitle(this, go); else go();
    });
  }

  // 항구에서 가장 탁 트인 바다 방향
  findOpenSea(x, y){
    const free = [];
    for(let i = 0; i < 36; i++){
      const a = i/36*PI*2; let d = 0;
      while(d < 2400 && !isLand(x + Math.cos(a)*(d + 50), y + Math.sin(a)*(d + 50))) d += 50;
      free.push(d);
    }
    // 이웃 방향까지 함께 탁 트인 쪽을 고름
    let best = -1, bestI = 0;
    for(let i = 0; i < 36; i++){
      const sc = free[(i + 35) % 36] + free[i]*2 + free[(i + 1) % 36];
      if(sc > best){ best = sc; bestI = i; }
    }
    return bestI/36*PI*2;
  }

  drawWorld(){
    const g = this.add.graphics();
    const pts = P => P.p.map(([x, y]) => ({ x, y }));
    const lands = [MAINLAND, ...ISLANDS];
    g.lineStyle(44, 0x3f8fa3, 0.45); for(const L of lands) g.strokePoints(pts(L), true);  // 얕은 바다
    g.lineStyle(8, 0xd9c48f, 1);     for(const L of lands) g.strokePoints(pts(L), true);  // 해변
    g.fillStyle(0x8f9e6b, 1).fillPoints(pts(MAINLAND), true);                              // 대륙
    g.fillStyle(0x1d5a73, 1); for(const C of CARVES) g.fillPoints(pts(C), true);           // 지중해 등
    g.lineStyle(6, 0xd9c48f, 1); for(const C of CARVES) g.strokePoints(pts(C), true);
    g.fillStyle(0x8f9e6b, 1); for(const I of ISLANDS) g.fillPoints(pts(I), true);          // 섬
    const [gx, gy] = geo(146.45, 35.05);                                                     // 황금의 섬: 산과 금빛 산허리
    g.fillStyle(0x6f7f4e, 1).fillEllipse(gx, gy, 60, 34);
    g.fillStyle(0xe8c172, 0.85).fillEllipse(gx + 6, gy - 4, 26, 12);
    // 경선·위선
    g.lineStyle(1, 0xffffff, 0.07);
    for(let lon = LON0; lon <= LON1; lon += 10){ const [x] = geo(lon, 0); g.lineBetween(x, 0, x, WORLD_H); }
    for(let lat = -40; lat <= LAT1; lat += 10){ const [, y] = geo(0, lat); g.lineBetween(0, y, WORLD_W, y); }
    const [, ey] = geo(0, 0); g.lineStyle(2, 0xc9a24a, 0.2).lineBetween(0, ey, WORLD_W, ey); // 적도
    for(const [t, lon, lat, size, kind] of LABELS){
      const [x, y] = geo(lon, lat);
      this.add.text(x, y, t, { fontFamily:FONT, fontSize:size + 'px', fontStyle: kind === 'sea' ? 'italic' : 'bold', color: kind === 'sea' ? '#cfe6ec' : '#2f3a22' })
        .setOrigin(0.5).setAlpha(kind === 'sea' ? 0.3 : 0.45);
    }
  }

  drawPorts(){
    const g = this.portG; g.clear();
    for(const p of this.ports){
      const f = !!save.found[p.id];
      this.portLabels[p.id].setVisible(f);
      if(!f) continue;
      const x = p.x, y = p.y;
      g.lineStyle(3, 0xc9a24a, .55).strokeCircle(x, y, 36);
      g.fillStyle(0x3a2414, 1).fillRect(x - 16, y + 6, 32, 7);
      g.fillStyle(0xf3ecd9, 1).fillRect(x - 1.5, y - 28, 3, 34);
      g.fillStyle(0xc9533b, 1).fillTriangle(x + 1.5, y - 28, x + 22, y - 21, x + 1.5, y - 14);
    }
  }

  discover(p){
    if(save.found[p.id]) return;
    save.found[p.id] = true; persist();
    this.drawPorts();
    const g = Math.round(GOLD_DISCOVER * (1 + 0.25*seatVal('look'))); // 파수꾼이 있으면 보상이 커짐
    addGold(g);
    toast(`새 항구 발견: ${p.nm} +${g} 금화`, 'explore'); // 항해일지 '탐험'에 기록
  }

  makeShip(x, y, key, isPlayer, lvl){
    const maxHull = isPlayer ? stat.hull() : 100 + 10*lvl;
    const maxCrew = isPlayer ? stat.crew() : 14 + lvl;
    return { img: this.add.image(x, y, key).setDepth(4), key, isPlayer, alive:true, lvl,
      hull:maxHull, maxHull, sail:100, crew:maxCrew, maxCrew, torn:false, dmgT:0,
      reload:{ '-1':0, '1':0 }, st:{ vx:0, vy:0, speed:0, heading:-PI/2, wakeT:0, bumpCool:0 },
      len: isPlayer ? SHIP().look.len : 88, beam: isPlayer ? SHIP().look.beam : 34 };
  }

  // 배를 바꿈 (조선소에서 새 배를 샀을 때)
  applyShip(){
    const pl = this.player, sh = SHIP();
    pl.key = 'ship_' + save.ship; pl.torn = false; pl.img.setTexture(pl.key);
    pl.len = sh.look.len; pl.beam = sh.look.beam;
    pl.maxHull = stat.hull(); pl.hull = pl.maxHull; pl.sail = 100;
    pl.maxCrew = stat.crew(); pl.crew = Math.min(pl.crew, pl.maxCrew);
  }

  applyUpgrades(){
    const pl = this.player, old = pl.maxHull;
    pl.maxHull = stat.hull(); pl.hull += pl.maxHull - old; pl.maxCrew = stat.crew();
  }

  // 리스본에서 멀수록, 많이 이길수록 적이 강해짐
  enemyLevel(x, y){
    const lis = this.ports[0];
    const [lon, lat] = toLonLat(x, y), z = PIRATE_ZONES.find(z => z.lv && Math.hypot(lon - z.lon, lat - z.lat) < z.r); // 카리브해 해적은 더 셈
    return Math.min(10, Math.floor(kills/2) + Math.floor(Math.hypot(x - lis.x, y - lis.y)/3500) + (z ? z.lv : 0));
  }

  // 해적이 자주 나오는 바다: 그 안에서는 해적이 두 배 넘게 자주 나옴
  pirateZone(){
    const [lon, lat] = toLonLat(this.player.img.x, this.player.img.y);
    return PIRATE_ZONES.find(z => Math.hypot(lon - z.lon, lat - z.lat) < z.r) || null;
  }
  pirateMul(){ return this.pirateZone() ? 0.4 : 1; }
  // 해적이 안 나오는 '항구 근처' 거리: 금화 15000 이상이면 없음 · 카리브해·서아시아·동남아·동북아와 해적 출몰 바다는 300 · 그 밖은 1000
  quietR(){
    if(save.gold >= 15000) return 0;
    const pl = this.player.img, [lon, lat] = toLonLat(pl.x, pl.y);
    if(crowdedSea(lon, lat) || this.pirateZone()) return 300;
    let near = null, nd = Infinity;
    for(const p of this.ports){ const d = Math.hypot(p.x - pl.x, p.y - pl.y); if(d < nd){ nd = d; near = p; } }
    return near && ['wa', 'sea', 'nea', 'am'].includes(ZONE[near.id]) ? 300 : 1000;
  }
  // 두 점 사이가 모두 바다인지 (해적·보스가 땅 건너편에서 나오지 않게)
  // skipEnd: 끝에서 이만큼은 땅이어도 됨 (해안의 탐험지·항구)
  seaLine(x1, y1, x2, y2, skipEnd = 0){
    const L = Math.hypot(x2 - x1, y2 - y1), n = Math.ceil(L / 40);
    for(let i = 1; i < n; i++){ const t = i / n; if(L * (1 - t) < skipEnd) break; if(isLand(x1 + (x2 - x1)*t, y1 + (y2 - y1)*t)) return false; }
    return true;
  }
  checkPirateZone(){
    const z = this.pirateZone(), id = z ? z.nm : null;
    if(id === this.zoneNow) return;
    this.zoneNow = id;
    if(z){ toast(`⚠ ${z.nm} · 해적이 자주 나오는 바다예요`); this.enemyT = Math.min(this.enemyT, 15 + Math.random()*10); }
  }

  // 항구·탐험 등으로 날이 지나면 날씨도 그만큼 흘러감 (calendar.js Calendar.add)
  skipWeather(n){
    const wt = this.weather, e = Events.fx(this);
    // 항구에서 지내는 동안 끝난 날씨는 화면 효과도 바로 지움 (빗금·어둠·안개)
    if(wt.storm && !this.forceStorm){ wt.t -= n; if(wt.t <= 0){ wt.storm = false; wt.t = 80 + Math.random()*40; this.tweens.killTweensOf(this.dark); this.dark.setAlpha(0); this.stormG.clear(); if(this.inPort) toast('폭풍이 지나갔어요'); } }
    for(const k of ['calm', 'whale']) e[k] = Math.max(0, e[k] - n);
    if(e.fog > 0){ e.fog = Math.max(0, e.fog - n); if(e.fog === 0){ Events.fogOff(this, true); if(this.inPort) toast('안개가 걷혔어요'); } }
  }
  // 폭풍 속에 육지 가까이 붙어 멈춰 있음 (정박): 돛이 덜 찢기고 선원도 덜 지침
  anchored(){ return !!this.moored && !this.sailsOpen; } // ⚓ 정박 + 돛 접기를 해야 폭풍 피해가 줄어듦
  // 연안: 배 둘레 90픽셀 안에 땅이 있음 (여기서만 정박할 수 있음)
  coastal(){
    const pl = this.player; if(!pl || !pl.img) return false;
    const x = pl.img.x, y = pl.img.y, r = 90;
    return [[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]].some(([dx, dy]) => isLand(x + dx*r, y + dy*r));
  }
  // 정박 ↔ 출항
  setMoored(on){
    const pl = this.player; this.moored = on;
    if(on){ pl.st.speed = 0; pl.st.vx = pl.st.vy = 0; toast('⚓ 닻을 내렸어요 · 폭풍이 와도 덜 상하고 덜 지쳐요'); }
    else toast('⛵ 닻을 올렸어요');
    this.anchorKey = null;
  }
  setSails(open){ this.sailsOpen = open; this.sailKey = null; if(open) hideHint(); }
  sailUI(){
    const key = this.sailsOpen ? 'o' : 'c'; if(key === this.sailKey) return; this.sailKey = key;
    const b = $('sailBtn'); b.innerHTML = this.sailsOpen ? '<b>⛵</b><span>접기</span>' : '<b>⛵</b><span>전개</span>'; b.classList.toggle('on', this.sailsOpen);
  }
  anchorUI(){
    const pl = this.player, key = !pl.alive ? 'x' : this.moored ? 'm' : this.coastal() ? 'c' : 'x';
    if(key === this.anchorKey) return; this.anchorKey = key;
    const b = $('anchorBtn');
    b.innerHTML = key === 'm' ? '<b>⚓</b><span>출항</span>' : '<b>⚓</b><span>정박</span>';
    b.classList.toggle('moored', key === 'm');
    b.disabled = key === 'x';
  }
  // 폭풍 속을 항해하면 하루마다 돛이 5~15 찢김. 부적의 행운만큼 멀쩡한 날도 있음
  stormDays(n){
    const pl = this.player; if(!pl || !pl.alive || !this.weather.storm) return;
    if(!pl.alive){ this.stormEnemies(n); return; }
    let dmg = 0;
    const stuck = this.anchored();
    for(let i = 0; i < n; i++) if(Math.random() >= itemFx('luck')) dmg += stuck ? 5 : 5 + Math.floor(Math.random() * 11); // 정박(⚓) 중이면 5
    if(!dmg){ this.floatText(pl.img.x, pl.img.y - 30, '돛이 버텼다!', '#bfe3ff'); return; }
    pl.sail = Math.max(0, pl.sail - dmg); this.floatText(pl.img.x, pl.img.y - 30, `폭풍 · 돛 -${dmg}`, '#f3ecd9');
    if(!pl.torn && pl.sail < 50){ pl.torn = true; pl.img.setTexture(pl.key + '_torn'); }
    this.stormEnemies(n);
  }
  // 해적선도 폭풍에 돛이 찢김 (하루 5~15)
  stormEnemies(n){
    for(const e of this.enemies){
      if(!e.alive) continue;
      let d = 0; for(let i = 0; i < n; i++) d += 5 + Math.floor(Math.random() * 11);
      e.sail = Math.max(0, e.sail - d); this.floatText(e.img.x, e.img.y - 30, `돛 -${d}`, '#f3ecd9');
      if(!e.torn && e.sail < 50){ e.torn = true; e.img.setTexture(e.key + '_torn'); }
    }
  }

  spawnEnemy(){
    const p = this.player.img;
    for(let t = 0; t < 40; t++){
      const a = Math.random()*PI*2, d = 700 + Math.random()*400;
      const x = p.x + Math.cos(a)*d, y = p.y + Math.sin(a)*d;
      if(x < 100 || y < 100 || x > WORLD_W - 100 || y > WORLD_H - 100) continue;
      if(isLand(x, y) || [0,1,2,3].some(i => isLand(x + Math.cos(i*PI/2)*90, y + Math.sin(i*PI/2)*90))) continue;
      if(!this.seaLine(x, y, p.x, p.y)) continue; // 내 배까지 바다로 이어진 곳만 (흑해 같은 막힌 바다에서 안 나오게)
      const e = this.makeShip(x, y, 'enemy', false, this.enemyLevel(x, y));
      e.st.heading = Math.atan2(p.y - y, p.x - x);
      this.enemies.push(e);
      toast('⚠ 해적선이 나타났다!');
      return true;
    }
    return false;
  }

  stepShip(sh, throttle, steer, dt, time, spin = 0){
    const s = sh.st, img = sh.img;
    const storm = this.weather.storm;
    const windFx = 1 + (storm ? 0.35 : (this.windK || 0.25)) * Math.cos(s.heading - this.wind.a);
    const cs = sh.isPlayer ? crewShort(sh.crew) : null; // 선원이 최소보다 모자라면 느리고 둔해짐
    const sailPower = (0.45 + 0.55 * sh.sail/100) * (sh.isPlayer ? stat.speedMul() * cs.sp : 1) * windFx * Events.speedMul(this, sh.isPlayer) * (sh.isPlayer ? Supply.speedMul() : 1);
    const target = throttle * Admin.maxSpeed() * sailPower; // 원래 MAX_SPEED · 테스트 모드에서 순풍 노트로 바꿈
    let accel;
    if(target > s.speed) accel = s.speed < 100 ? 220 : 70;
    else accel = throttle === 0 ? 150 : 60;
    s.speed = s.speed < target ? Math.min(target, s.speed + accel*dt) : Math.max(target, s.speed - accel*dt);

    const turnFactor = Phaser.Math.Clamp(Math.abs(s.speed)/60, 0.6, 1);
    const tm = sh.isPlayer ? stat.turn() * cs.tn : 1; // 배 종류마다 도는 빠르기가 다름
    s.heading = W(s.heading + (steer * 2.0 * turnFactor + spin * 1.8) * tm * dt);

    const f = 1 - Math.exp(-3*dt);
    s.vx += (Math.cos(s.heading)*s.speed - s.vx) * f;
    s.vy += (Math.sin(s.heading)*s.speed - s.vy) * f;
    if(throttle === 0){ const k = Math.exp(-1.2*dt); s.vx *= k; s.vy *= k; }

    // 이동 + 육지에 막힘 (해안선을 따라 미끄러짐)
    const drift = storm ? 45 : 6;
    const vx = s.vx + Math.cos(this.wind.a)*drift, vy = s.vy + Math.sin(this.wind.a)*drift;
    const ox = img.x, oy = img.y, nx = ox + vx*dt, ny = oy + vy*dt, sp = Math.hypot(vx, vy) || 1;
    // 빠를 때만 뱃머리 앞쪽까지 검사 (느릴 땐 바람에 밀려도 갇히지 않게)
    // 윤해강의 빌린 정크: 상단의 바다 밖(북위 0° 남쪽 · 동경 100° 서쪽)도 막힘 (story_haegang.js)
    const fence = sh.isPlayer && save.rental, blocked = (x, y) => isLand(x, y) || (fence && fenced(x, y)) || (sp > 40 && isLand(x + vx/sp*24, y + vy/sp*24));
    let bump = false;
    s.bumpCool = Math.max(0, s.bumpCool - dt);
    if(isLand(ox, oy) || !blocked(nx, ny)){ img.x = nx; img.y = ny; }
    else {
      if(!blocked(nx, oy)){ img.x = nx; s.vy *= -0.2; }
      else if(!blocked(ox, ny)){ img.y = ny; s.vx *= -0.2; }
      else { s.vx *= -0.3; s.vy *= -0.3; }
      if(fence && fenced(nx, ny) && !(this.fenceT > time)){ this.fenceT = time + 4000; toast('임씨 상단과 약속한 바다 밖으로는 갈 수 없어요 (북위 0° · 동경 100°)'); }
      if(sp > 110 && s.bumpCool === 0 && !(fence && fenced(nx, ny))){ bump = true; s.bumpCool = 1; }
      if(sp > 60) s.speed *= 0.6;
    }
    img.x = Phaser.Math.Clamp(img.x, 40, WORLD_W - 40);
    img.y = Phaser.Math.Clamp(img.y, 40, WORLD_H - 40);

    img.rotation = s.heading;
    const wobble = 0.035 + (1 - sh.hull/sh.maxHull) * 0.05 + (storm ? 0.05 : 0);
    img.setScale(1, 1 + Math.sin(time/420 + (sh.isPlayer ? 0 : 2)) * wobble);

    const real = Math.hypot(s.vx, s.vy);
    s.wakeT += dt;
    if(real > 15 && s.wakeT > 0.05){
      s.wakeT = 0;
      const c = Math.cos(s.heading), sn = Math.sin(s.heading), bx = img.x - c*38, by = img.y - sn*38, p = Math.min(1, real/140);
      this.fx.push({ t:'wake', x:bx - sn*9, y:by + c*9, age:0, life:1.8, p });
      this.fx.push({ t:'wake', x:bx + sn*9, y:by - c*9, age:0, life:1.8, p });
    }
    return bump;
  }

  reloadTime(sh){
    const base = sh.isPlayer ? stat.reload() : RELOAD_E;
    return base * (1 + (1 - sh.crew/sh.maxCrew) * 0.8);
  }

  autoFire(sh, t){
    if(!sh.alive || !t || !t.alive) return;
    const range = sh.isPlayer ? stat.range() : RANGE;
    const sx = sh.img.x, sy = sh.img.y, dx = t.img.x - sx, dy = t.img.y - sy, dist = Math.hypot(dx, dy);
    if(dist > range) return;
    const rel = W(Math.atan2(dy, dx) - sh.st.heading);
    if(Math.abs(rel) < FRONT_BLIND || Math.abs(rel) > PI - FRONT_BLIND) return;
    const side = rel > 0 ? 1 : -1;
    if(sh.reload[side] > 0) return;
    sh.reload[side] = this.reloadTime(sh);
    const dmg = sh.isPlayer ? stat.dmg() : (sh.bossDmg || DMG + Math.min(sh.lvl, 6));
    const h = sh.st.heading, dir = h + side*PI/2, lead = dist / BALL_SPEED;
    const ax = t.img.x + t.st.vx*lead, ay = t.img.y + t.st.vy*lead;
    const n = sh.isPlayer ? stat.guns() : 3, half = sh.len * 0.25; // 한쪽 대포 수만큼 동시에 발사
    for(let gi = 0; gi < n; gi++){
      const k = n === 1 ? 0 : -half + 2*half*gi/(n - 1);
      const ox = sx + Math.cos(h)*k + Math.cos(dir)*18, oy = sy + Math.sin(h)*k + Math.sin(dir)*18;
      const a = Math.atan2(ay - oy, ax - ox) + (Math.random() - 0.5) * (this.weather.storm ? 0.4 : 0.14);
      this.balls.push({ x:ox, y:oy, vx:Math.cos(a)*BALL_SPEED, vy:Math.sin(a)*BALL_SPEED, life:(dist + 50)/BALL_SPEED, owner:sh, dmg });
      this.fx.push({ t:'smoke', x:ox, y:oy, vx:Math.cos(dir)*30, vy:Math.sin(dir)*30, age:0, life:1.1 });
    }
  }

  thinkEnemy(e, dt, time){
    const p = this.player, s = e.st, h = s.heading, x = e.img.x, y = e.img.y;
    if(!p.alive){ this.stepShip(e, 0.3, 0.3, dt, time); return; }
    if(e.crippled){ this.stepShip(e, 0, 0, dt, time); return; } // 멈춰 선 배: 움직이지도 쏘지도 못함
    const dx = p.img.x - x, dy = p.img.y - y, dist = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
    // 육지가 가로막고 있으면 바닷길을 찾아 그 길을 따라 돌아옴 (nav.js) · 길은 1초쯤마다 다시 찾음
    let goal = null;
    if(dist < 2600 && !Nav.clear(x, y, p.img.x, p.img.y)){
      e.navT = (e.navT || 0) - dt;
      if(!e.path || e.navT <= 0){ e.path = Nav.find(x, y, p.img.x, p.img.y); e.navT = 1 + Math.random()*0.4; }
      if(e.path && e.path.length) goal = Nav.next(x, y, e.path);
    } else e.path = null;
    let desired, throttle;
    if(goal){ desired = Math.atan2(goal.y - y, goal.x - x); throttle = 0.85; }
    else if(dist > RANGE - 30){ desired = ang; throttle = 0.85; }
    else {
      const a1 = ang + PI/2, a2 = ang - PI/2;
      desired = Math.abs(W(a1-h)) < Math.abs(W(a2-h)) ? a1 : a2;
      throttle = dist < 200 ? 0.8 : 0.55;
    }
    // 앞에 육지가 있으면 비어 있는 쪽으로 꺾음 (바닷길을 따라갈 땐 바로 앞만 봄)
    const look = goal ? 80 : 170, probe = a => isLand(x + Math.cos(a)*look, y + Math.sin(a)*look);
    if(probe(h)){ const l = probe(h - 0.8), r = probe(h + 0.8); desired = h + (l && !r ? 1.4 : -1.4); }
    // 해안에 걸려 오래 멈춰 있으면 길을 새로 찾고 잠깐 방향을 틂
    e.stuckT = s.speed < 30 && throttle > 0.5 ? (e.stuckT || 0) + dt : 0;
    if(e.stuckT > 1.5){ e.path = null; e.navT = 0; e.unstick = 0.8; e.stuckT = 0; }
    if(e.unstick > 0){ e.unstick -= dt; desired = h + 1.6; }
    this.stepShip(e, throttle, Phaser.Math.Clamp(W(desired - h)*2, -1, 1), dt, time);
    this.autoFire(e, p);
  }

  hitShip(t, b){
    const h = t.st.heading, c = Math.cos(h), s = Math.sin(h);
    const rx = b.x - t.img.x, ry = b.y - t.img.y, half = (t.len || 88)/2 - 8, along = Phaser.Math.Clamp(rx*c + ry*s, -half, half);
    return Math.hypot(rx - c*along, ry - s*along) < (t.beam || 34) * 0.48;
  }

  floatText(x, y, text, color){
    const t = this.add.text(x, y, text, { fontFamily:FONT, fontSize:'15px', fontStyle:'bold', color, stroke:'#0b1e26', strokeThickness:3 }).setOrigin(0.5).setDepth(8);
    this.tweens.add({ targets:t, y:y - 34, alpha:0, duration:900, onComplete:() => t.destroy() });
  }

  damage(t, x, y, dmg){
    if(t.isPlayer) dmg = Math.max(1, dmg - save.up.hull); // 선체를 보강한 만큼 포탄 피해가 줄어듦
    const r = Math.random();
    this.fx.push({ t:'flash', x, y, age:0, life:0.25 }, { t:'smoke', x, y, vx:0, vy:-10, age:0, life:1.2 });
    if(r < 0.6){ t.hull -= dmg; this.floatText(x, y, `선체 -${dmg}`, '#e8c172'); for(let i=0;i<3;i++) this.fx.push({ t:'chip', x, y, vx:(Math.random()-.5)*120, vy:(Math.random()-.5)*120, age:0, life:0.6 }); }
    else if(r < 0.85){ const sd = Admin.sailHit(); t.sail = Math.max(0, t.sail - sd); this.floatText(x, y, `돛 -${sd}`, '#f3ecd9'); }
    else if(t.crew > 0){ t.crew -= 1; const hurt = t.isPlayer && Hurt.battle(1); this.floatText(x, y, hurt ? '선원 부상 -1' : '선원 -1', '#ff9a85'); }
    else t.hull -= dmg;
    if(!t.torn && t.sail < 50){ t.torn = true; t.img.setTexture(t.key + '_torn'); }
    if(t.isPlayer && this.shakeCool <= 0){ this.cameras.main.shake(90, 0.005); this.shakeCool = 0.2; }
    if(t.noSink){ // 가라앉지 않는 보스: 많이 부서지면 멈춰 섬 → 올라타야 함
      if(t.hull < 1) t.hull = 1;
      if(!t.crippled && t.hull <= t.maxHull*0.25){ t.crippled = true; toast('적선이 멈췄다! 바짝 붙어 올라타라!'); }
      return;
    }
    if(t.hull <= 0 && t.alive) this.sink(t);
  }

  repair(t){
    t.hull = Math.min(t.maxHull, t.hull + t.maxHull*0.25); t.sail = Math.min(100, t.sail + 30); t.crew = Math.min(t.maxCrew, t.crew + 3);
    if(t.torn && t.sail >= 50){ t.torn = false; t.img.setTexture(t.key); }
  }

  killGold(base, t, per){ return base + per * (t.lvl || 0); } // 강한 해적일수록 보상이 큼

  addKill(gold, msg){
    kills++; if(kills > save.best){ save.best = kills; persist(); }
    save.kills = (save.kills || 0) + 1; // 곁가지 이야기의 '해적선 처치' 수
    Cond.add(10); // 해전 승리: 선원 컨디션 +10
    addGold(gold); toast(`${msg} +${gold} 금화`);
    this.enemyT = (50 + Math.random()*40) * this.pirateMul();
  }

  gameOver(title){ Fate.lost('sea', title); } // 해전 패배 → ending.js Fate

  sink(t){
    t.alive = false;
    const x = t.img.x, y = t.img.y;
    for(let i = 0; i < 4; i++) this.fx.push({ t:'ring', x, y, age:-i*0.35, life:1.6 });
    for(let i = 0; i < 14; i++) this.fx.push({ t:'bubble', x:x + (Math.random()-.5)*70, y:y + (Math.random()-.5)*30, age:-Math.random()*1.8, life:0.7 });
    for(let i = 0; i < 9; i++){ const a = Math.random()*PI*2, sp = 15 + Math.random()*35;
      this.fx.push({ t:'plank', x:x + (Math.random()-.5)*40, y:y + (Math.random()-.5)*20, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, rot:Math.random()*PI, age:-0.4, life:5 }); }
    for(let i = 0; i < 6; i++) this.fx.push({ t:'smoke', x:x + (Math.random()-.5)*60, y:y + (Math.random()-.5)*30, vx:0, vy:-15, age:-i*0.15, life:1.6 });
    this.tweens.add({ targets:t.img, scaleY:0.25, scaleX:0.8, angle:t.img.angle + 35, alpha:0, duration:2600, ease:'Quad.easeIn',
      onComplete:() => { if(!t.isPlayer){ t.img.destroy(); this.enemies = this.enemies.filter(e => e !== t); } } });
    if(t.isPlayer) this.time.delayedCall(1800, () => this.gameOver('침몰했습니다'));
    else {
      if(t.bossLabel){ t.bossLabel.destroy(); t.bossLabel = null; }
      this.addKill(this.killGold(GOLD_SINK, t, 8), t.bossId ? `${BOSSES[t.bossId].nm} 격침!` : '해적선 격침!'); // 이겨도 저절로 수리되지 않음
      if(t.bossId) Story.onBossDown(t.bossId);
    }
  }

  // 이야기 보스 등장
  spawnBoss(id, b, bx, by){
    let x = bx, y = by;
    for(let i = 0; i < 20 && isLand(x, y); i++){ x = bx + (Math.random() - .5)*400; y = by + (Math.random() - .5)*400; }
    const e = this.makeShip(x, y, b.key || 'enemy', false, b.lvl);
    e.bossId = id; e.maxHull = e.hull = b.hull; e.maxCrew = e.crew = b.crew; e.bossDmg = b.dmg;
    e.noSink = !!b.noSink; e.capHp = b.capHp; e.capName = b.capName;
    e.st.heading = Math.atan2(this.player.img.y - y, this.player.img.x - x);
    e.img.setScale(1.15);
    for(let i = 0; i < (b.escorts || 0); i++){ // 호위선: 기함 양옆에 나란히
      const a = e.st.heading + PI/2 + i*PI;
      let sx = x + Math.cos(a)*170, sy = y + Math.sin(a)*170;
      for(let k = 0; k < 12 && isLand(sx, sy); k++){ sx += (Math.random() - .5)*200; sy += (Math.random() - .5)*200; }
      const s = this.makeShip(sx, sy, b.key || 'enemy', false, Math.max(1, b.lvl - 3));
      s.st.heading = e.st.heading; s.escortOf = id;
      this.enemies.push(s);
    }
    e.bossLabel = this.add.text(x, y - 62, b.nm, { fontFamily:FONT, fontSize:'15px', fontStyle:'bold', color:'#ffb4a3', stroke:'#0b1e26', strokeThickness:4 }).setOrigin(0.5).setDepth(7);
    this.enemies.push(e);
    return e;
  }

  distToPort(id){
    const p = this.ports.find(p => p.id === id), pl = this.player.img;
    return p ? Math.hypot(p.x - pl.x, p.y - pl.y) : Infinity;
  }

  // 싸우지 않는 배 (이야기 장면용)
  spawnNeutral(key, nm, x, y, heading){
    for(let i = 0; i < 12 && isLand(x, y); i++){ x += (Math.random() - .5)*300; y += (Math.random() - .5)*300; }
    const n = { img:this.add.image(x, y, key).setDepth(4).setRotation(heading), heading, leaving:false, t:0 };
    n.label = this.add.text(x, y - 46, nm, { fontFamily:FONT, fontSize:'14px', fontStyle:'bold', color:'#ffd2a1', stroke:'#0b1e26', strokeThickness:4 }).setOrigin(0.5).setDepth(7);
    this.neutrals.push(n);
    return n;
  }

  updateNeutrals(dt){
    const pl = this.player.img;
    for(const n of [...this.neutrals]){
      n.t += dt;
      if(n.leaving){ // 내 배에서 멀어지는 쪽으로 천천히 떠남
        const away = Math.atan2(n.img.y - pl.y, n.img.x - pl.x);
        n.heading += W(away - n.heading) * Math.min(1, dt*0.8);
      }
      const sp = n.leaving ? 140 : 40, nx = n.img.x + Math.cos(n.heading)*sp*dt, ny = n.img.y + Math.sin(n.heading)*sp*dt;
      if(!isLand(nx, ny)){ n.img.x = nx; n.img.y = ny; } else n.heading += 0.8*dt;
      n.img.rotation = n.heading;
      n.label.setPosition(n.img.x, n.img.y - 46);
      if((n.leaving && Math.hypot(n.img.x - pl.x, n.img.y - pl.y) > 1800) || n.t > 90){
        n.img.destroy(); n.label.destroy(); this.neutrals = this.neutrals.filter(x => x !== n);
      }
    }
  }

  // 정해진 자리에 해적 등장 (이벤트용)
  spawnEnemyAt(x, y){
    for(let i = 0; i < 12 && isLand(x, y); i++){ x += (Math.random() - .5)*300; y += (Math.random() - .5)*300; }
    const e = this.makeShip(x, y, 'enemy', false, this.enemyLevel(x, y));
    e.st.heading = Math.atan2(this.player.img.y - y, this.player.img.x - x);
    this.enemies.push(e);
    return e;
  }

  removeEnemy(e){
    e.alive = false; e.img.destroy();
    if(e.bossLabel){ e.bossLabel.destroy(); e.bossLabel = null; }
    this.enemies = this.enemies.filter(x => x !== e);
  }

  startBoarding(e){
    this.boarding = true; this.grapple = 0;
    this.gasId = null; held.L = held.R = false;
    $('dockBtn').hidden = true; this.dockShown = null;
    $('exploreBtn').hidden = true; this.siteShown = null;
    this.scene.pause();
    this.scene.launch('board', { myCrew:this.player.crew + seatVal('bos'), enemyCrew:e.crew, capHp:e.capHp, capName:e.capName, onEnd: res => this.endBoarding(e, res) });
  }

  endBoarding(e, res){
    this.scene.resume();
    this.boarding = false; this.gasId = null;
    const pl = this.player;
    if(res.win){
      e.alive = false;
      this.floatText(e.img.x, e.img.y - 20, '나포!', '#c9a24a');
      this.tweens.add({ targets:e.img, alpha:0, duration:1200, onComplete:() => { e.img.destroy(); this.enemies = this.enemies.filter(x => x !== e); } });
      if(e.bossLabel){ e.bossLabel.destroy(); e.bossLabel = null; }
      this.addKill(this.killGold(GOLD_CAPTURE, e, 12), e.bossId ? `${BOSSES[e.bossId].nm} 나포!` : '나포 성공!');
      const before = pl.crew + seatVal('bos'); // 백병전에서 쓰러진 선원은 절반쯤 다침 (약 상자로 치료)
      const kits = 1 + Math.floor(Math.random() * 2); Items.add('repair', kits); // 나포한 배에서 수리 자재 1~2개 (저절로 수리는 안 됨)
      this.time.delayedCall(4400, () => toast(`나포한 배에서 수리 자재 ${kits}개를 챙겼어요`));
      pl.crew = Math.min(pl.maxCrew, res.survivors + 3);
      Hurt.battle(Math.max(0, before - res.survivors));
      this.loot();
      this.lootSupply();
      Items.boardingDrop(e);
      if(e.bossId) Story.onBossDown(e.bossId);
    } else this.time.delayedCall(500, () => this.gameOver('백병전 패배'));
  }

  // 나포한 배의 식량·물: 창고 10~20칸어치 (1칸 = 식량 2 · 물 2)
  lootSupply(){
    const k = 10 + Math.floor(Math.random() * 11), f = Supply.add('food', k * SUP_PER), w = Supply.add('water', k * SUP_PER); // 정수로만 실음
    this.time.delayedCall(3200, () => toast(f || w ? `나포한 배의 식량·물 ${k}칸 · 식량 +${f} · 물 +${w}` : '식량·물 창고가 가득 차 나포한 배의 보급은 못 실었다'));
  }

  // 나포한 배의 짐 (가장 가까운 항구의 특산품)
  loot(){
    const pl = this.player.img;
    const near = this.ports.reduce((a, p) => Math.hypot(p.x - pl.x, p.y - pl.y) < Math.hypot(a.x - pl.x, a.y - pl.y) ? p : a);
    const pool = GOODS.filter(g => g.from.includes(near.id));
    const g = (pool.length ? pool : GOODS)[Math.floor(Math.random() * (pool.length || GOODS.length))];
    const q = Math.min(cargoSpace(), 5 + Math.floor(Math.random() * 8));
    if(q <= 0){ this.time.delayedCall(1800, () => toast('짐칸이 가득 차 전리품을 못 실었다')); return; }
    addCargo(g.id, q, 0); persist();
    this.time.delayedCall(1800, () => toast(`전리품: ${g.nm} ${q}개`));
  }

  update(time, delta){
    if(this.inPort || this.mapOpen || this.roomOpen || this.inVillage || Dialog.open()) return; // 항구·지도·마을·대화 화면에선 멈춤
    const dt = Math.min(delta/1000, 0.05);
    const pl = this.player, s = pl.st, k = this.keys, w = this.wasd, cam = this.cameras.main;
    this.shakeCool -= dt;

    // 1) 내 배
    let throttle = 0;
    if(pl.alive){
      if(this.sailsOpen || k.up.isDown || w.W.isDown) throttle = 1; // ⛵ 돛 전개 = 전속 (키보드 ↑는 누르는 동안)
      let spin = 0;
      if(k.left.isDown || w.A.isDown || held.L) spin -= 1;
      if(k.right.isDown || w.D.isDown || held.R) spin += 1;
      if(throttle || spin) hideHint();
      if(this.moored){ // 정박 중: 움직이지도 돌지도 않음 (바람에도 안 밀림)
        s.speed = 0; s.vx = s.vy = 0; this.mooredHintT -= dt;
        if((throttle || spin) && this.mooredHintT <= 0){ this.mooredHintT = 4; toast('정박 중이에요 · ⛵ 출항을 누르면 움직여요'); }
      } else if(this.stepShip(pl, throttle, 0, dt, time, spin)) cam.shake(120, 0.004);
    }
    this.anchorUI(); this.sailUI();
    // 밤낮: 하루를 20칸으로 나눠 밤 3 · 새벽 2 · 낮 10 · 저녁 2 · 밤 3, 그다음 날짜가 바뀜
    const na = nightAlpha(Calendar.acc / DAY_SEC); // 밤낮 (모두에게)
    if(Math.abs(this.nightRect.alpha - na) > 0.002) this.nightRect.setAlpha(na);

    // 2) 바람 (천천히 바뀜)
    const [plon, plat] = toLonLat(pl.img.x, pl.img.y), mon = this.forceStorm ? null : Calendar.monsoon(plon, plat);
    this.monsoon = mon;
    this.windK = mon ? mon.k : 0.25; // 바람이 배 속도에 주는 영향 (계절풍은 더 셈)
    if(mon){ this.wind.target = mon.a + Math.sin(time/7000)*0.2; this.wind.t = 3; }
    this.wind.t -= dt;
    if(this.wind.t <= 0){ this.wind.t = 20 + Math.random()*15; this.wind.target = this.wind.a + (Math.random() - 0.5)*PI; }
    this.wind.a += W(this.wind.target - this.wind.a) * Math.min(1, dt*(mon ? 0.8 : 0.3));

    // 3) 폭풍
    const wt = this.weather; wt.t -= dt / DAY_SEC; // 날씨 시간은 '날' 단위
    if(this.forceStorm){ if(!wt.storm) wt.t = 0; else wt.t = Math.max(wt.t, 5); } // 이야기 폭풍: 구간을 벗어날 때까지 계속
    if(wt.t <= 0 && !wt.storm && Events.fx(this).calm > 0) wt.t = 5; // 무풍 중에는 폭풍이 오지 않음
    const hurr = !this.forceStorm && Calendar.hurricane(plon, plat); // 허리케인 철 카리브해: 폭풍이 20~45일마다
    if(hurr && !wt.storm && wt.t > 45) wt.t = 20 + Math.random()*25;
    if(wt.t <= 0){
      wt.storm = !wt.storm;
      wt.t = wt.storm ? 6 + Math.random()*4 : 80 + Math.random()*40; // 폭풍은 6~10일 (하루마다 돛이 찢기니 짧게)
      this.tweens.add({ targets:this.dark, alpha: wt.storm ? 0.38 : 0, duration:2500 });
      if(wt.storm){ toast(hurr ? '🌀 허리케인이 몰려온다!' : '⛈ 폭풍이 몰려온다!'); this.wind.target = this.wind.a + (Math.random() - 0.5)*2; }
      else toast('폭풍이 지나갔다');
    }
    const sg = this.stormG; sg.clear();
    if(wt.storm){
      wt.bolt -= dt;
      if(wt.bolt <= 0){
        wt.bolt = this.forceStorm ? 2 + Math.random()*2.5 : 3 + Math.random()*4;
        cam.flash(140, 210, 225, 255); cam.shake(200, 0.004);
        if(this.forceStorm && pl.alive && Math.random() < 0.5){ // 폭풍의 곶: 번개가 배에 떨어짐
          pl.hull -= 5; this.floatText(pl.img.x, pl.img.y - 30, '번개! 선체 -5', '#bfe3ff');
          if(pl.hull <= 0) this.sink(pl);
        }
      }
      const SW2 = this.scale.width, SH2 = this.scale.height, wx = Math.cos(this.wind.a)*0.4;
      sg.lineStyle(1.6, 0xd2e6ef, 0.6);
      for(const r of this.rain){
        r.y += r.s*dt; r.x += r.s*wx*dt;
        if(r.y > SH2){ r.y = -20; r.x = Math.random()*(SW2 + 200) - 100; }
        if(r.x > SW2 + 50) r.x -= SW2 + 100;
        if(r.x < -50) r.x += SW2 + 100;
        sg.lineBetween(r.x, r.y, r.x - wx*18, r.y - 18);
      }
    }

    // 4) 보급품 통
    this.barrelT -= dt;
    if(this.barrelT <= 0 && this.barrels.length < 5){
      this.barrelT = 12;
      for(let t = 0; t < 30; t++){
        const a = Math.random()*PI*2, d = 300 + Math.random()*700;
        const x = Phaser.Math.Clamp(pl.img.x + Math.cos(a)*d, 100, WORLD_W - 100), y = Phaser.Math.Clamp(pl.img.y + Math.sin(a)*d, 100, WORLD_H - 100);
        if(!isLand(x, y) && !isLand(x + 40, y) && !isLand(x - 40, y)){ this.barrels.push({ x, y, seed:Math.random()*10 }); break; }
      }
    }
    const brg = this.barrelG; brg.clear();
    for(let i = this.barrels.length - 1; i >= 0; i--){
      const b = this.barrels[i];
      const bx = b.x + Math.cos(this.wind.a)*(wt.storm ? 20 : 4)*dt, by = b.y + Math.sin(this.wind.a)*(wt.storm ? 20 : 4)*dt;
      if(!isLand(bx, by)){ b.x = bx; b.y = by; }
      const bd = Math.hypot(b.x - pl.img.x, b.y - pl.img.y);
      if(pl.alive && bd < 42){
        this.barrels.splice(i, 1);
        // 떠다니는 통: 금화 45% · 수리 자재(가게 것의 절반 효과) 20% · 식량이나 물 조금 25% · 표류자(선원 +1) 10%
        Cond.add(1); // 떠다니는 통을 건지면 선원들 기분이 조금 좋아짐
        const roll = Math.random();
        if(roll >= 0.9 && pl.crew < pl.maxCrew){ Cond.hire(pl.crew, 1); pl.crew += 1; persist(); this.floatText(b.x, b.y, '통에 매달린 표류자 구조! 선원 +1', '#bfe3ff'); } // 10%: 선원 한 명
        else if(roll < 0.45 || roll >= 0.9){ addGold(15); this.floatText(b.x, b.y, '+15 금화', '#c9a24a'); }
        else if(roll < 0.65){ const r = Items.fix(pl, 0.5); this.floatText(b.x, b.y, `수리 자재! 선체 +${r.hull} · 돛 +${r.sail}`, '#bfe3c0'); }
        else {
          const k = Math.random() < 0.5 ? 'food' : 'water', n = Supply.add(k, 2 + Math.floor(Math.random() * 3)); // 정수로 (창고에 남은 만큼)
          this.floatText(b.x, b.y, n > 0 ? `${k === 'food' ? '식량' : '물'} +${n}` : `${k === 'food' ? '식량' : '물'} 통 · 창고가 가득`, '#bfe3ff');
        }
        this.fx.push({ t:'splash', x:b.x, y:b.y, age:0, life:0.7 });
        continue;
      }
      if(bd > 2500){ this.barrels.splice(i, 1); continue; }
      const bob = Math.sin(time/300 + b.seed)*2;
      brg.fillStyle(0xffffff, .25).fillCircle(b.x, b.y + 3, 14 + bob);
      brg.fillStyle(0x7a4a22, 1).fillCircle(b.x, b.y + bob*0.3, 10);
      brg.lineStyle(2, 0x3a2414, 1).strokeCircle(b.x, b.y + bob*0.3, 10).strokeCircle(b.x, b.y + bob*0.3, 5);
    }

    // 5) 항구 발견·입항
    let near = null, nearD = Infinity, portClose = false;
    const quietR = this.quietR(); // 이 거리 안에 항구가 있으면 해적이 안 나옴
    for(const p of this.ports){
      const d = Math.hypot(p.x - pl.img.x, p.y - pl.img.y);
      if(!save.found[p.id] && d < Admin.portR() * (1 + 0.10*seatVal('look') + itemFx('find')) && this.seaLine(pl.img.x, pl.img.y, p.x, p.y, 40)) this.discover(p); // 파수꾼 +10%/관측 · 섬·반도 건너편이면 안 보임
      if(d < quietR) portClose = true;
      if(d < PORT_DOCK_R && d < nearD){ near = p; nearD = d; }
      if(p.id === this.leftPort && (d > 320 || save.day > (this.leftDay ?? save.day))) this.leftPort = null; // 멀어지거나 하루가 지나면 다시 입항 가능
    }

    // 6) 해적 등장·사라짐
    for(const sh of [pl, ...this.enemies]){ sh.reload['-1'] = Math.max(0, sh.reload['-1'] - dt); sh.reload['1'] = Math.max(0, sh.reload['1'] - dt); }
    this.enemyT -= dt;
    if(pl.alive && this.enemyT <= 0 && !this.enemies.some(e => e.alive)){
      if(!portClose && !Story.bossZone(this) && this.spawnEnemy()) this.enemyT = (60 + Math.random()*40) * this.pirateMul();
      else this.enemyT = 5;
    }
    Story.updateSea(this);
    if(Dialog.open()) return;
    Side.updateSea(this, dt); // 곁가지 이야기
    if(Dialog.open()) return;
    Events.update(this, dt);
    if(Dialog.open()) return;
    Calendar.tick(dt);
    this.checkPirateZone();
    Calendar.showPending(this);
    if(Dialog.open()) return;
    this.updateNeutrals(dt);
    let nearest = null, nd = Infinity;
    for(const e of [...this.enemies]){
      if(!e.alive) continue;
      const d = Math.hypot(e.img.x - pl.img.x, e.img.y - pl.img.y);
      if(d > 2600 && !e.bossId){ this.removeEnemy(e); this.enemyT = 30; continue; }
      if(d < nd){ nd = d; nearest = e; }
    }
    this.nearestDist = nd;
    this.autoFire(pl, nearest);
    for(const e of this.enemies) if(e.alive) this.thinkEnemy(e, dt, time);

    const dockable = pl.alive && near && near.id !== this.leftPort && nd > 600 ? near : null;
    if((dockable && dockable.id) !== this.dockShown){
      this.dockShown = dockable && dockable.id;
      $('dockBtn').hidden = !dockable;
      if(dockable) $('dockBtn').textContent = `⚓ ${dockable.nm} 입항`;
    }
    this.nearPort = dockable;
    Explore.update(this, pl, nd);

    // 7) 갈고리 → 백병전
    if(pl.alive && !this.boarding && nearest && nd < 110){
      this.grapple += dt;
      const kk = Math.exp(-1.5*dt);
      for(const sh of [pl, nearest]){ sh.st.vx *= kk; sh.st.vy *= kk; sh.st.speed *= kk; }
      if(this.grapple >= GRAPPLE_TIME){ this.startBoarding(nearest); return; }
    } else this.grapple = Math.max(0, this.grapple - dt*2);

    // 8) 부서진 배 연기·불
    for(const sh of [pl, ...this.enemies]){
      if(!sh.alive || sh.hull/sh.maxHull >= 0.6) continue;
      sh.dmgT += dt;
      const low = sh.hull/sh.maxHull < 0.3, every = low ? 0.12 : 0.28;
      if(sh.dmgT > every){
        sh.dmgT = 0;
        const off = (Math.random() - 0.5) * 50, h = sh.st.heading;
        const x = sh.img.x + Math.cos(h)*off, y = sh.img.y + Math.sin(h)*off;
        this.fx.push({ t:'smoke', x, y, vx:-sh.st.vx*0.3, vy:-sh.st.vy*0.3 - 10, age:0, life:1.4, dark:true });
        if(low) this.fx.push({ t:'fire', x, y, age:0, life:0.4 });
      }
    }

    // 9) 포탄
    const bg = this.ballG; bg.clear();
    for(let i = this.balls.length - 1; i >= 0; i--){
      const b = this.balls[i]; b.life -= dt; b.x += b.vx*dt; b.y += b.vy*dt;
      let gone = false;
      for(const t of [pl, ...this.enemies]){
        if(t.alive && t.isPlayer !== b.owner.isPlayer && this.hitShip(t, b)){ this.damage(t, b.x, b.y, b.dmg); gone = true; break; }
      }
      if(!gone && isLand(b.x, b.y)){ this.fx.push({ t:'smoke', x:b.x, y:b.y, vx:0, vy:0, age:0, life:0.8 }); gone = true; }
      if(!gone && b.life <= 0){ this.fx.push({ t:'splash', x:b.x, y:b.y, age:0, life:0.7 }); gone = true; }
      if(gone){ this.balls.splice(i, 1); continue; }
      bg.fillStyle(0x000000, .25).fillCircle(b.x+2, b.y+3, 4.5);
      bg.fillStyle(0x1e1e1e, 1).fillCircle(b.x, b.y, 4);
    }

    // 10) 효과
    const lo = this.fxLow, hi = this.fxHigh; lo.clear(); hi.clear();
    for(let i = this.fx.length - 1; i >= 0; i--){
      const f = this.fx[i]; f.age += dt;
      if(f.age > f.life){ this.fx.splice(i, 1); continue; }
      if(f.age < 0) continue;
      const t = f.age / f.life;
      switch(f.t){
        case 'wake':   lo.fillStyle(0xe8f1ef, (1-t)*0.45*f.p).fillCircle(f.x, f.y, 3 + f.age*12); break;
        case 'splash': lo.lineStyle(2, 0xffffff, (1-t)*0.8).strokeCircle(f.x, f.y, 4 + t*18); lo.fillStyle(0xffffff, (1-t)*0.6).fillCircle(f.x, f.y, 5*(1-t)); break;
        case 'ring':   lo.lineStyle(3, 0xe8f1ef, (1-t)*0.6).strokeCircle(f.x, f.y, 20 + t*90); break;
        case 'bubble': lo.lineStyle(1.5, 0xffffff, (1-t)*0.8).strokeCircle(f.x, f.y, 2 + t*4); break;
        case 'plank': {
          f.x += f.vx*dt; f.y += f.vy*dt; f.vx *= 0.985; f.vy *= 0.985; f.rot += dt*0.4;
          const c = Math.cos(f.rot)*8, s2 = Math.sin(f.rot)*8, a = t < 0.7 ? 1 : (1-t)/0.3;
          lo.lineStyle(4, 0x6b4423, a).lineBetween(f.x - c, f.y - s2, f.x + c, f.y + s2); break; }
        case 'chip': f.x += f.vx*dt; f.y += f.vy*dt; hi.fillStyle(0x8a5a32, 1-t).fillRect(f.x-2, f.y-2, 4, 4); break;
        case 'smoke':  f.x += f.vx*dt; f.y += f.vy*dt; hi.fillStyle(f.dark ? 0x4a4542 : 0xd8d2c4, (1-t)*0.55).fillCircle(f.x, f.y, 5 + t*14); break;
        case 'fire':   hi.fillStyle(0xff7a2f, (1-t)*0.9).fillCircle(f.x, f.y, 6*(1-t) + 3); hi.fillStyle(0xffd36b, (1-t)).fillCircle(f.x, f.y, 3*(1-t) + 1); break;
        case 'flash':  hi.fillStyle(0xffb347, 1-t).fillCircle(f.x, f.y, 10 + t*12); break;
        case 'whale': { // 고래 등이 떠올랐다 가라앉음
          const a = Math.sin(t*PI), c2 = Math.cos(f.rot), s2 = Math.sin(f.rot);
          lo.fillStyle(0x24343c, 0.85*a).fillEllipse(f.x, f.y, 70*(0.6 + 0.4*a), 22*a + 2);
          lo.lineStyle(2, 0xe8f1ef, 0.4*a).strokeEllipse(f.x, f.y, 80, 28);
          lo.fillStyle(0x24343c, 0.85*a).fillTriangle(f.x - c2*38, f.y - s2*38, f.x - c2*52 - s2*12, f.y - s2*52 + c2*12, f.x - c2*52 + s2*12, f.y - s2*52 - c2*12);
          break; }
        case 'spout':  hi.fillStyle(0xffffff, (1-t)*0.7).fillCircle(f.x, f.y - t*40, 4 + t*10); hi.fillStyle(0xffffff, (1-t)*0.5).fillCircle(f.x - 8, f.y - t*30, 3 + t*7); hi.fillStyle(0xffffff, (1-t)*0.5).fillCircle(f.x + 8, f.y - t*30, 3 + t*7); break;
      }
    }

    // 11) 사거리 원 + 갈고리
    const ag = this.aimG; ag.clear();
    if(pl.alive){
      const range = stat.range(), inRange = nearest && nd <= range, h = s.heading;
      ag.lineStyle(2, inRange ? 0xc9a24a : 0xf3ecd9, inRange ? 0.7 : 0.18).strokeCircle(pl.img.x, pl.img.y, range);
      if(inRange){
        ag.fillStyle(0x000000, 0.08);
        ag.slice(pl.img.x, pl.img.y, range, h - FRONT_BLIND, h + FRONT_BLIND).fillPath();
        ag.slice(pl.img.x, pl.img.y, range, h + PI - FRONT_BLIND, h + PI + FRONT_BLIND).fillPath();
      }
      if(this.grapple > 0 && nearest){
        const p = Math.min(1, this.grapple / GRAPPLE_TIME);
        ag.lineStyle(2, 0xd9c48f, 0.9);
        ag.lineBetween(pl.img.x, pl.img.y, nearest.img.x, nearest.img.y);
        ag.lineBetween(pl.img.x + Math.cos(h)*25, pl.img.y + Math.sin(h)*25, nearest.img.x, nearest.img.y);
        ag.lineStyle(5, 0xc9a24a, 1); ag.beginPath(); ag.arc(pl.img.x, pl.img.y, 62, -PI/2, -PI/2 + PI*2*p); ag.strokePath();
      }
    }

    // 12) 적 체력바
    const hg = this.hpG; hg.clear();
    for(const e of this.enemies){
      if(!e.alive) continue;
      hg.fillStyle(0x000000, .45).fillRect(e.img.x-30, e.img.y-46, 60, 6);
      hg.fillStyle(0xc9533b, 1).fillRect(e.img.x-30, e.img.y-46, 60*Math.max(0, e.hull)/e.maxHull, 6);
      if(e.bossLabel) e.bossLabel.setPosition(e.img.x, e.img.y - 62);
    }

    this.water.tilePositionX = cam.scrollX + time*0.006;
    this.water.tilePositionY = cam.scrollY + time*0.003;

    // 13) 화면 UI: 가속 표시 + 화면 밖 적 화살표
    const ug = this.uiG; ug.clear();
    if(this.gasId !== null){
      const gx = this.gasPos.x, gy = this.gasPos.y;
      ug.lineStyle(3, 0xc9a24a, 0.8).strokeCircle(gx, gy, 34);
      ug.fillStyle(0xc9a24a, 0.85).fillTriangle(gx, gy - 14, gx - 11, gy + 8, gx + 11, gy + 8);
    }
    const SW = this.scale.width, SH = this.scale.height, cx = SW/2, cy = SH/2;
    // 이야기 목표: 화면 밖이면 금색 화살표, 화면 안이면 금색 고리
    const goal = pl.alive ? Story.target(this) : null;
    this.goalLabel.setVisible(false);
    if(goal){
      const gx = goal.x - cam.scrollX, gy = goal.y - cam.scrollY;
      if(gx > 0 && gx < SW && gy > 0 && gy < SH){
        if(!goal.boss){
          const r = (goal.zone ? 150 : (goal.r || GOAL_RING)) + Math.sin(time/250)*6; // 이 고리 안에 들어가면 이야기가 이어짐
          ug.lineStyle(3, 0xf3c95a, 0.75).strokeCircle(gx, gy, r);
          // 목표가 항구면 항구 이름이 이미 있으니 고리만 (이름이 겹쳐 보이지 않게)
          const isPort = this.ports.some(p => p.nm === goal.nm && Math.hypot(p.x - goal.x, p.y - goal.y) < 20);
          this.goalLabel.setText(goal.nm).setPosition(gx, gy - r - 14).setVisible(!isPort && (!goal.zone || Math.hypot(gx - cx, gy - cy) > 120));
        }
      } else {
        const a = Math.atan2(gy - cy, gx - cx), tx = Math.cos(a), ty = Math.sin(a);
        const kk = Math.min((SW/2 - 60)/Math.max(Math.abs(tx), 1e-6), (SH/2 - 60)/Math.max(Math.abs(ty), 1e-6));
        const px = cx + tx*kk, py = cy + ty*kk;
        ug.fillStyle(0xf3c95a, 0.95).fillTriangle(px + tx*20, py + ty*20, px - ty*13 - tx*8, py + tx*13 - ty*8, px + ty*13 - tx*8, py - tx*13 - ty*8);
        ug.lineStyle(2, 0x0b1e26, 0.8).strokeTriangle(px + tx*20, py + ty*20, px - ty*13 - tx*8, py + tx*13 - ty*8, px + ty*13 - tx*8, py - tx*13 - ty*8);
        this.goalLabel.setText(goal.nm).setPosition(px - tx*30, py - ty*30).setVisible(true);
      }
    }
    for(const e of this.enemies){
      if(!e.alive) continue;
      const sx = e.img.x - cam.scrollX, sy = e.img.y - cam.scrollY;
      if(sx > 0 && sx < SW && sy > 0 && sy < SH) continue;
      const a = Math.atan2(sy - cy, sx - cx), tx = Math.cos(a), ty = Math.sin(a);
      const kk = Math.min((SW/2 - 44)/Math.max(Math.abs(tx), 1e-6), (SH/2 - 44)/Math.max(Math.abs(ty), 1e-6));
      const px = cx + tx*kk, py = cy + ty*kk;
      ug.fillStyle(0xc9533b, .9).fillTriangle(px + tx*14, py + ty*14, px - ty*9 - tx*6, py + tx*9 - ty*6, px + ty*9 - tx*6, py - tx*9 - ty*6);
    }

    // 14) 계기판
    $spd.textContent = Math.round(Math.hypot(s.vx, s.vy) / KNOT_PX);
    $needle.style.transform = `rotate(${s.heading*180/PI + 90}deg)`;
    $('windArrow').style.transform = `rotate(${this.wind.a*180/PI + 90}deg)`;
    hudBars(pl);
    this.posT -= dt;
    if(this.posT <= 0){
      this.posT = 0.3;
      Story.refreshGoal();
      const [lon, lat] = toLonLat(pl.img.x, pl.img.y);
      $pos.textContent = fmtPos(lat, lon);
      $('date').textContent = `${Calendar.fmt()} · 출항 ${Math.floor((this.voyageT || 0) / DAY_SEC)}일째`;
      Supply.hud(pl, lat);
      $('monsoon').hidden = !this.monsoon;
      if(this.monsoon) $('monsoon').textContent = `🌀 ${this.monsoon.nm}`;
    }
  }
}
