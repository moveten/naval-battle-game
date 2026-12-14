// ================= 이야기 진행 =================
if(!save.story){
  save.story = { step:HEROES[HERO_ID()].step, pieces:[], flags:{} };
  if(save.introSeen) save.story.funds = true; // 예전 저장은 시작 금화를 이미 받았음
  persist();
}
if(save.story.step === 'c2_wait'){ save.story.step = 'c2_elmina'; persist(); } // 2장 준비 중이던 저장 이어받기
if(save.story.step === 'c3_wait'){ save.story.step = 'c3_goa'; persist(); }    // 3장 준비 중이던 저장 이어받기
if(save.story.step === 'c4_wait'){ save.story.step = 'c4_macau'; persist(); }   // 4장 준비 중이던 저장 이어받기
if(save.story.step === 'c5_wait'){ save.story.step = 'c5_sail'; persist(); }    // 5장 준비 중이던 저장 이어받기
if(save.story.step === 'c6_wait'){ save.story.step = 'c6_east'; persist(); }    // 6장 준비 중이던 저장 이어받기

// 이야기 목표 노란 고리의 반지름: 바다 위 지점이면 GOAL_RING
// 섬 한가운데처럼 땅 위 지점이면, 가장 가까운 바다까지 거리 + GOAL_RING (배가 들어갈 수 있게) · 예전 도착 거리(max)보다 크지 않게
const _ringC = {};
function ringR(lon, lat, max = 999){
  const key = lon + ',' + lat;
  if(_ringC[key] === undefined){
    const [x, y] = geo(lon, lat); let d = 0;
    if(isLand(x, y)) for(d = 10; d < 400; d += 10){ let sea = false; for(let a = 0; a < 24 && !sea; a++) sea = !isLand(x + Math.cos(a/24*Math.PI*2)*d, y + Math.sin(a/24*Math.PI*2)*d); if(sea) break; }
    _ringC[key] = d + GOAL_RING;
  }
  return Math.min(max, _ringC[key]);
}
const Story = {
  // 없는 단계면 1장으로 돌아가지 않고 '자유 항해'로 둠
  step(){ return STEPS[save.story.step] || { chap:'-', goal:'자유 항해', target:null }; },

  goalText(){
    if(this.stormLon !== null) return `폭풍을 뚫고 동경 ${this.step().storm.passLon}°까지 ${this.step().storm.west ? '서쪽으로 ' : ''}(지금 ${this.stormLon.toFixed(1)}°)`;
    const g = this.step().goal; return typeof g === 'function' ? g() : g;
  },
  stormLon: null, // 폭풍 구간 안에 있을 때 내 경도

  refreshGoal(){
    const s = this.step();
    const tag = typeof s.chap === 'number' ? `제${s.chap}장` : s.chap;
    $('goal').innerHTML = `<span class="chapTag">${tag}</span>${this.goalText()}`;
  },

  setStep(id){
    save.story.step = id; persist(); this.refreshGoal();
    if(typeof Crew !== 'undefined') setTimeout(() => Crew.sync(), 0); // 이야기에 따라 동료 합류·이별
  },

  addPiece(n){
    if(save.story.pieces.includes(n)) return;
    save.story.pieces.push(n); save.story.pieces.sort(); persist();
  },

  // 금색 화살표가 가리킬 곳
  target(sea){
    let t = this.step().target; if(typeof t === 'function') t = t(); // 상황에 따라 바뀌는 목표
    if(!t) return null;
    if(t.port){
      const p = sea.ports.find(p => p.id === t.port);
      return p ? { x:p.x, y:p.y, nm:p.nm } : null;
    }
    if(this.stormLon !== null){
      const st = this.step().storm, [x, y] = geo(st.passLon + (st.west ? -1.5 : 1.5), -36);
      return { x, y, nm:`동경 ${st.passLon}°` };
    }
    if(t.pt){ const [x, y] = geo(t.pt.lon, t.pt.lat), rc = this.step().reach; return { x, y, nm:t.pt.nm, r:ringR(t.pt.lon, t.pt.lat, rc ? rc.r : 999) }; }
    if(t.boss){
      const b = BOSSES[t.boss], e = sea.enemies.find(e => e.bossId === t.boss && e.alive);
      if(e) return { x:e.img.x, y:e.img.y, nm:b.nm, boss:true };
      const [x, y] = geo(b.lon, b.lat);
      return { x, y, nm:`${b.nm} 출몰 해역`, zone:true };
    }
    return null;
  },

  // 이야기 사건 하나 실행: 동작 → 조각 → 대화 → 다음 단계
  fire(ev, done){
    if(ev.run && STORY_RUN[ev.run]) STORY_RUN[ev.run]();
    if(ev.piece) this.addPiece(ev.piece);
    Dialog.play(ev.scene, () => {
      if(ev.next) this.setStep(ev.next);
      if(ev.after && STORY_RUN[ev.after]) STORY_RUN[ev.after](); // 장면이 끝난 뒤 할 일 (예: 마을 화면 열기)
      if(done) done();
    });
  },

  // 항구에 들어갈 때 (사건이 이어지면 차례로 실행)
  onPortEnter(p, done){
    const on = this.step().onPort, ev = on && (on[p.id] || on.any);
    if(ev && (!ev.when || ev.when())) this.fire(ev, () => this.onPortEnter(p, done));
    else if(done) done();
  },

  // 항구에 생기는 특별 버튼
  portAction(p){
    const a = this.step().action;
    return a && p && a.port === p.id ? a : null;
  },

  onBossDown(id){
    save.story.flags['down_' + id] = true; persist(); // 같은 보스가 다시 나오지 않게
    const ev = this.step().onBoss && this.step().onBoss[id];
    if(!ev) return;
    setTimeout(() => this.fire(ev), 1600); // 가라앉는 모습을 잠깐 보여 준 뒤
  },

  // 해적 보스 등장·퇴장 (바다에서 매 순간 확인)
  bossZone(sea){
    const id = this.step().boss; if(!id) return false;
    const b = BOSSES[id], [bx, by] = geo(b.lon, b.lat), pl = sea.player.img;
    return Math.hypot(pl.x - bx, pl.y - by) < 2600;
  },

  // 바다에서 매 순간: 보스, 바다 사건, 폭풍 구간
  updateSea(sea){
    this.updateFog(sea);
    this.updateBoss(sea);
    if(!Dialog.open()) this.updateSeaEvent(sea);
    if(!Dialog.open()) this.updateStorm(sea);
    if(!Dialog.open()) this.updateReach(sea);
  },

  // 바다의 특정 지점에 도착하면 일어나는 사건 (난파선 찾기 등)
  updateReach(sea){
    const r = this.step().reach;
    if(!r || !sea.player.alive || sea.enemies.some(e => e.alive)) return;
    const [x, y] = geo(r.lon, r.lat), pl = sea.player.img;
    if(Math.hypot(pl.x - x, pl.y - y) < ringR(r.lon, r.lat, r.r) + 14) this.fire(r); // 노란 고리 안에 들어가야 일어남
  },

  // 황금의 섬 둘레의 안개: 가까이 갈수록 짙어짐 (화면 가장자리부터)
  fogOp: 0,
  updateFog(sea){
    const f = this.step().fog; let op = 0;
    if(f && sea.player.alive){
      const [lon, lat] = toLonLat(sea.player.img.x, sea.player.img.y), d = Math.hypot(lon - f.lon, lat - f.lat);
      op = d > f.r ? 0 : d > f.r*0.6 ? (f.r - d)/(f.r*0.4) : 1;
      op *= f.max;
    }
    if(Math.abs(op - this.fogOp) > 0.02){ this.fogOp = op; $('fog').style.opacity = op.toFixed(2); }
  },

  updateSeaEvent(sea){
    const ev = this.step().seaEvent;
    if(!ev || save.story.flags[ev.id] || !sea.player.alive || !ev.when(sea)) return;
    save.story.flags[ev.id] = true; persist();
    const pl = sea.player, h = pl.st.heading;
    const n = ev.ship ? sea.spawnNeutral(ev.ship, ev.shipName, pl.img.x + Math.cos(h + 0.9)*260, pl.img.y + Math.sin(h + 0.9)*260, h) : null;
    Dialog.play(ev.scene, () => { if(n) n.leaving = true; });
  },

  updateStorm(sea){
    const st = this.step().storm;
    if(!st || !sea.player.alive){ if(sea.forceStorm) sea.forceStorm = false; this.stormLon = null; return; }
    const [lon, lat] = toLonLat(sea.player.img.x, sea.player.img.y);
    // west: 서쪽으로 넘는 폭풍 (동쪽으로 밀어냄 · passLon보다 서쪽으로 가면 통과)
    const before = st.west ? lon > st.passLon : lon < st.passLon, push = st.west ? 0 : PI;
    if(st.zone(lon, lat) && before){
      this.stormLon = lon;
      if(!sea.forceStorm){
        sea.forceStorm = true; sea.wind.a = push; // 폭풍이 닥치면 바로 반대쪽으로 미는 바람
        if(!save.story.flags.stormSeen){ save.story.flags.stormSeen = true; persist(); Dialog.play(st.start); }
      }
      sea.wind.target = push; sea.wind.t = 5; // 바람이 밀어냄
    } else if(sea.forceStorm){
      sea.forceStorm = false; this.stormLon = null;
      if(!before){ // 통과!
        sea.weather.t = 0.5; sea.wind.t = 0;
        this.fire(st);
      }
    } else this.stormLon = null;
    this.refreshGoal();
  },

  updateBoss(sea){
    const id = this.step().boss; if(!id || !sea.player.alive || save.story.flags['down_' + id]) return;
    const b = BOSSES[id], [bx, by] = geo(b.lon, b.lat), pl = sea.player.img;
    const e = sea.enemies.find(e => e.bossId === id && e.alive);
    if(!e){
      if(Math.hypot(pl.x - bx, pl.y - by) < 1500 && !sea.enemies.some(x => x.alive)){
        // 보스 출몰 지점에 이미 와 있으면, 조금 떨어진 바다에서 나타남 · 늘 내 배와 바다로 곧게 이어진 곳 (반도 건너편 X)
        let sx = bx, sy = by, found = false;
        if(!sea.seaLine(pl.x, pl.y, bx, by)) return; // 보스 자리와 내 배 사이에 땅이 있으면(반도 건너편) 아직 안 나옴
        if(Math.hypot(pl.x - bx, pl.y - by) < 600){
          for(const r of [700, 550, 400]) for(let i = 0; i < 16 && !found; i++){
            const a = sea.player.st.heading + i*PI/8, x = pl.x + Math.cos(a)*r, y = pl.y + Math.sin(a)*r;
            if(!isLand(x, y) && !isLand(x + 60, y) && !isLand(x - 60, y) && sea.seaLine(pl.x, pl.y, x, y)){ sx = x; sy = y; found = true; }
          }
          if(!found) return; // 알맞은 바다가 없으면 조금 더 움직인 뒤에
        }
        sea.spawnBoss(id, b, sx, sy);
        if(b.appear && !save.story.flags['appear_' + id]){
          save.story.flags['appear_' + id] = true; persist();
          Dialog.play(b.appear);
        } else toast(`⚠ ${b.nm}이 나타났다!`);
      }
    } else if(Math.hypot(pl.x - e.img.x, pl.y - e.img.y) > 4500) sea.removeEnemy(e);
  },
};

Story.refreshGoal();
