// ================= 바다 이벤트 =================
// 항해하다 보면 1분 안팎마다 무작위로 일어나는 일들이에요.
// 대사와 선택지는 대화창(dialog.js)으로 보여 줘요.

const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const sys = t => ['sys', t];
const ga = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c % 28 ? '이' : '가'; };

// 이벤트에 나오는 사람들
Object.assign(CHARS, {
  castaway: { nm:'표류자',     look:'sailor',   bg:'#4a5a5a' },
  toller:   { nm:'해적 두목',   look:'corsair',  bg:'#6b2a2a' },
  trader:   { nm:'떠돌이 상인', look:'merchant', bg:'#5a4a6b' },
  crewrep:  { nm:'선원 대표',   look:'sailor',   bg:'#3a4a5a' },
  fisher:   { nm:'어부',       look:'merchant', bg:'#3d5a4a' },
});

// 항구 소식: 정해진 시간 동안 그 항구에서 어떤 물건 값이 크게 바뀜
if(!save.news) save.news = [];
function activeNews(){ const now = Date.now(); save.news = save.news.filter(n => n.until > now); return save.news; }
function newsMul(portId, gid){ const n = activeNews().find(n => n.port === portId && n.good === gid); return n ? n.mul : 1; }

function calmer(){
  const ids = (save.mates || []).filter(id => MATES[id]);
  const id = (save.seats && save.seats.bos && ids.includes(save.seats.bos)) ? save.seats.bos : ids.slice().sort((a, b) => mateSk(b, 'bat') - mateSk(a, 'bat'))[0];
  if(!id) return null;
  const ch = MATES[id].ch;
  return { id, ch, nm:(CHARS[ch] || {}).nm || id, sk:mateSk(id, 'bat') };
}
const Events = {
  // 이벤트가 바다에 남기는 효과 (초)
  fx(sea){ return sea.ev || (sea.ev = { calm:0, whale:0, fog:0 }); },

  speedMul(sea, isPlayer){
    const e = this.fx(sea); let m = 1;
    if(e.calm > 0) m *= 0.45;             // 무풍지대
    if(isPlayer && e.whale > 0) m *= 1.2; // 고래 떼를 따라가면 빨라짐
    return m;
  },

  // 지금 이벤트가 일어나도 되는지
  canFire(sea){
    const pl = sea.player;
    if(!pl.alive || sea.boarding || Dialog.open()) return false;
    if(sea.enemies.some(e => e.alive) || sea.forceStorm || Story.stormLon !== null || Story.bossZone(sea)) return false;
    const r = crowdedSea(...toLonLat(pl.img.x, pl.img.y)) ? 300 : 900; // 카리브해는 항구가 촘촘함
    if(sea.ports.some(p => Math.hypot(p.x - pl.img.x, p.y - pl.img.y) < r)) return false;
    return true;
  },

  update(sea, dt){
    const e = this.fx(sea);
    const dd = dt / DAY_SEC; // 무풍·안개·고래는 '날' 단위로 줄어듦
    e.calm = Math.max(0, e.calm - dd); e.whale = Math.max(0, e.whale - dd);
    const fogWas = e.fog > 0; e.fog = Math.max(0, e.fog - dd);
    if(fogWas && e.fog === 0) this.fogOff(sea);
    if(e.fog > 0) this.fogFollow(sea);
    if(e.whale > 0) this.whaleFx(sea, dt);
    sea.voyageT = (sea.voyageT || 0) + dt;
    sea.evT = (sea.evT === undefined ? 35 : sea.evT) - dt;
    if(sea.evT > 0 || !this.canFire(sea)) return;
    // 조건이 맞는 이벤트 중에서 무게(w)에 따라 하나 고르기
    const ctx = this.context(sea);
    const list = Object.entries(EVENTS).filter(([id, ev]) => id !== sea.lastEv && (!ev.when || ev.when(ctx)));
    if(!list.length){ sea.evT = 10; return; }
    let r = Math.random() * list.reduce((a, [, ev]) => a + ev.w, 0), chosen = list[0];
    for(const it of list){ r -= it[1].w; if(r <= 0){ chosen = it; break; } }
    sea.lastEv = chosen[0];
    sea.evT = 55 + Math.random() * 40;
    this.fire(sea, chosen[0]);
  },

  fire(sea, id){
    const ctx = this.context(sea), lines = EVENTS[id].lines(ctx);
    Dialog.playLines(lines);
  },

  context(sea){
    const pl = sea.player, [lon, lat] = toLonLat(pl.img.x, pl.img.y);
    const near = sea.ports.reduce((a, p) => Math.hypot(p.x - pl.img.x, p.y - pl.img.y) < Math.hypot(a.x - pl.img.x, a.y - pl.img.y) ? p : a);
    return { sea, pl, lon, lat, near, voyage:sea.voyageT || 0 };
  },

  // ---------- 안개 ----------
  fogOn(sea, secs){
    const e = this.fx(sea); e.fog = secs;
    if(!sea.textures.exists('fog')){
      const t = sea.textures.createCanvas('fog', 512, 512), c = t.getContext();
      const g = c.createRadialGradient(256, 256, 60, 256, 256, 256);
      g.addColorStop(0, 'rgba(214,224,228,0)'); g.addColorStop(0.45, 'rgba(214,224,228,0.55)'); g.addColorStop(1, 'rgba(214,224,228,0.97)');
      c.fillStyle = g; c.fillRect(0, 0, 512, 512); t.refresh();
    }
    if(!sea.fogImg) sea.fogImg = sea.add.image(0, 0, 'fog').setScrollFactor(0).setDepth(14).setAlpha(0);
    sea.tweens.add({ targets:sea.fogImg, alpha:1, duration:2500 });
    this.fogFollow(sea);
  },
  fogFollow(sea){
    if(!sea.fogImg) return;
    const W2 = sea.scale.width, H2 = sea.scale.height, cam = sea.cameras.main, pl = sea.player.img;
    const sz = Math.max(W2, H2) * 1.5;
    sea.fogImg.setPosition(pl.x - cam.scrollX, pl.y - cam.scrollY).setDisplaySize(sz, sz);
  },
  fogOff(sea, now){ if(!sea.fogImg) return; sea.tweens.killTweensOf(sea.fogImg); if(now) sea.fogImg.setAlpha(0); else sea.tweens.add({ targets:sea.fogImg, alpha:0, duration:2500 }); }, // now: 항구에서 지내다 걷히면 바로

  // ---------- 고래 ----------
  whaleFx(sea, dt){
    sea.whaleSpawn = (sea.whaleSpawn || 0) - dt;
    if(sea.whaleSpawn > 0) return;
    sea.whaleSpawn = 1.2 + Math.random();
    const pl = sea.player.img, a = Math.random() * PI * 2, d = 140 + Math.random() * 220;
    const x = pl.x + Math.cos(a) * d, y = pl.y + Math.sin(a) * d;
    if(isLand(x, y)) return;
    sea.fx.push({ t:'whale', x, y, rot:sea.player.st.heading + (Math.random() - .5), age:0, life:3 });
    sea.fx.push({ t:'spout', x, y, age:-0.6, life:1.2 });
  },
};

// 선택 결과를 대사 몇 줄로 돌려주는 도우미
const RES = (...lines) => ({ run:() => lines });

// ---------- 이벤트 목록 ----------
const EVENTS = {
  castaway: { w:10, when:c => c.pl.crew < c.pl.maxCrew,
    lines:c => {
      const n = 2 + rnd(3);
      return [
        ['narr', '부서진 뗏목 위에서 누군가 힘없이 손을 흔든다.'],
        ['castaway', '살려 주시오! 배가 가라앉아 사흘째 바다에 떠 있었소…'],
        { choice:[
          { t:`구해 준다 (${n}명)`, reply:[{ run:() => {
            const pl = c.pl, add = Math.min(n, pl.maxCrew - pl.crew);
            Cond.hire(pl.crew, add); pl.crew += add;
            if(Math.random() < 0.2){ // 해적 첩자가 섞여 있었음
              pl.hull = Math.max(1, pl.hull - 14); pl.crew = Math.max(1, pl.crew - 1);
              c.sea.cameras.main.shake(200, 0.006);
              return [['castaway', '고맙소, 정말 고맙소… 이 은혜는 잊지 않겠소.'], ['narr', '그날 밤, 화약고 쪽에서 불길이 치솟았다. 구해 준 자 중 하나가 해적의 첩자였다.'], sys(`선원 +${add - 1} · 선체 -14`)];
            }
            return [['castaway', '고맙소! 우리도 뱃일이라면 자신 있소. 무엇이든 시키시오.'], sys(`선원 +${add}`)];
          }}]},
          { t:'그냥 지나친다', reply:[['manuel', '…바다의 법도는 아니지만, 선장님 뜻이라면 따르지요.']] },
        ]},
      ];
    } },

  wreck: { w:12,
    lines:c => [
      ['narr', '부서진 돛대가 물 위로 비죽 솟아 있다. 얕은 바다에 걸린 난파선이다.'],
      ['manuel', '짐이 남아 있을지도 모르지요. 하지만 이런 곳엔 가끔 해적이 숨어 기다립니다.'],
      { choice:[
        { t:'보트를 내려 조사한다', reply:[{ run:() => {
          const r = Math.random();
          if(r < 0.15){ // 매복
            const pl = c.pl.img, h = c.pl.st.heading;
            c.sea.spawnEnemyAt(pl.x + Math.cos(h + 2.2) * 520, pl.y + Math.sin(h + 2.2) * 520);
            return [['narr', '난파선 뒤에서 검은 돛이 튀어나왔다!'], ['manuel', '함정입니다! 포를 준비하십시오!']];
          }
          if(r < 0.4) return [['narr', '배 안은 텅 비어 있었다. 누군가 먼저 다녀간 모양이다.']];
          if(r < 0.7){ const g = 40 + rnd(90); addGold(g); return [['narr', '선장실 바닥 밑에서 금화 주머니가 나왔다.'], sys(`+${g} 금화`)]; }
          const good = pick(GOODS.filter(g => g.base <= 40)), q = Math.min(cargoSpace(), 5 + rnd(6));
          if(q <= 0){ const g = 30 + rnd(40); addGold(g); return [['narr', `${good.nm} 상자가 있었지만 짐칸이 가득 차 금화만 챙겼다.`], sys(`+${g} 금화`)]; }
          addCargo(good.id, q, 0); persist();
          return [['narr', `젖지 않은 ${good.nm} 상자를 건져 올렸다.`], sys(`${good.nm} ${q}개를 얻었다`)];
        }}]},
        { t:'위험하니 지나친다', reply:[['manuel', '현명하십니다. 바다에서 공짜는 드물지요.']] },
      ]},
    ] },

  toll: { w:10, when:() => save.gold >= 60,
    lines:c => {
      const toll = Math.max(30, Math.min(400, Math.round(save.gold * 0.12 / 10) * 10));
      const pl = c.pl.img, h = c.pl.st.heading, x = pl.x + Math.cos(h + 0.6) * 420, y = pl.y + Math.sin(h + 0.6) * 420;
      return [
        ['narr', '검은 깃발을 단 배가 앞을 가로막는다. 포문이 모두 이쪽을 향하고 있다.'],
        ['toller', `이 바다는 우리 구역이다. 통행료 ${toll} 금화를 내면 곱게 보내 주지.`],
        { choice:[
          { t:`통행료를 낸다 (${toll} 금화)`, reply:[{ run:() => {
            addGold(-toll);
            const n = c.sea.spawnNeutral('enemy', '해적선', x, y, h); n.leaving = true;
            return [['toller', '말이 통하는 선장이군. 다음에 또 보자고.'], sys(`-${toll} 금화`)];
          }}]},
          { t:'거절하고 싸운다', reply:[{ run:() => {
            c.sea.spawnEnemyAt(x, y);
            return [['toller', '배짱 한번 좋군! 그 배짱이 바닷속에서도 남아 있나 보자!']];
          }}]},
        ]},
      ];
    } },

  merchant: { w:12,
    lines:c => {
      // 멀리서 온 물건을 바다 위에서 조금 비싸게 팖
      const here = c.near.id;
      const sold = GOODS.filter(g => g.from.length); // 산지가 없는 물건(인삼)은 팔지 않음
      const far = sold.filter(g => g.from.every(o => seaDist(here, o) > 6000));
      const g = pick(far.length ? far : sold);
      const price = Math.round(g.base * 1.6);
      const q = Math.min(10, cargoSpace(), Math.floor(save.gold / price));
      const rumor = marketRumor(here); // 장사 소문 (쓸 만한 게 없으면 소문은 안 팜)
      const RUMOR_COST = 10;
      // 물건 사기 · 소문 사기 · 지나가기 (소문을 들은 뒤에도 물건은 살 수 있음)
      const buyGoods = () => ({ t:`${g.nm} ${q}개 사기 (개당 ${price} 금화)`, reply:[{ run:() => {
        addGold(-price * q); addCargo(g.id, q, price * q); persist();
        return [sys(`${g.nm} ${q}개 · -${price * q} 금화`), ['trader', '고맙소! 제대로 된 항구에 가져가면 몇 배는 받을 거요.']];
      }}]});
      const pass = t => ({ t, reply:[['trader', '순풍이 함께하길!']] });
      const choices = [];
      if(q > 0) choices.push(buyGoods());
      if(rumor && save.gold >= RUMOR_COST) choices.push({ t:`장사 소문 듣기 (${RUMOR_COST} 금화)`, reply:[{ run:() => {
        addGold(-RUMOR_COST);
        const after = []; if(q > 0 && save.gold >= price * q) after.push(buyGoods()); after.push(pass('고맙다고 하고 지나간다'));
        return [sys(`-${RUMOR_COST} 금화`), ['trader', '좋소, 오다가 들은 이야기를 하나 해 주지.'], ['trader', rumor], { choice:after }];
      }}]});
      choices.push(pass('그냥 지나간다'));
      const pl = c.pl.img, h = c.pl.st.heading;
      const n = c.sea.spawnNeutral('dutch', '떠돌이 상선', pl.x + Math.cos(h + 1) * 240, pl.y + Math.sin(h + 1) * 240, h);
      // 첫 인사: 살 수 있으면 물건 권유, 못 사면 그 까닭 + 소문 권유
      const hi = q > 0 ? `먼 바다에서 온 ${g.nm}${ga(g.nm)} 있소. 항구까지 가기 귀찮다면 여기서 사 가시오.`
        : cargoSpace() <= 0 ? `${g.nm}${eul(g.nm)} 팔려 했는데, 짐칸이 꽉 찼구려.`
        : `${g.nm}${eul(g.nm)} 팔려 했는데, 지금은 주머니가 가벼워 보이는구려.`;
      const lines = [['narr', '작은 상선 한 척이 깃발을 흔들며 다가온다.'], ['trader', hi]];
      if(rumor && save.gold >= RUMOR_COST) lines.push(['trader', `${q > 0 ? '오다가 들은 장사 소문도 있소' : '대신 오다가 들은 장사 소문이 있소'}. ${RUMOR_COST} 금화면 알려 주지.`]);
      return [...lines, { choice:choices }, { run:() => { n.leaving = true; } }];
    } },

  // 보급 이벤트: 빗물로 물을, 물고기로 식량을 채움
  rain: { w:10, when:() => save.sup.water < Supply.cap() * 0.7,
    lines:c => {
      const n = Math.max(3, Math.round(Supply.cap() * 0.3));
      return [
        ['narr', '먹구름이 몰려오더니 굵은 소나기가 쏟아진다.'],
        ['manuel', '돛을 펼치고 통을 꺼내라! 빗물을 받는다!'],
        { run:() => [sys(`빗물을 받아 물 +${Supply.add('water', n)}`)] },
      ];
    } },

  fish: { w:10, when:() => save.sup.food < Supply.cap() * 0.8,
    lines:c => {
      const n = Math.max(3, Math.round(Supply.cap() * 0.35));
      return [
        ['narr', '뱃전 아래로 물고기 떼가 은빛으로 반짝인다.'],
        ['manuel', '그물을 내리면 한나절이면 꽤 잡겠습니다. 다만 배를 하루 멈춰야 합니다.'],
        { choice:[
          { t:'배를 세우고 그물을 내린다 (하루)', reply:[{ run:() => { Calendar.add(1); return [sys(`하루가 지났다 · 식량 +${Supply.add('food', n)}`)]; } }] },
          { t:'그냥 지나간다', reply:[['manuel', '알겠습니다. 갈 길이 머니까요.']] },
        ]},
      ];
    } },

  doldrums: { w:15, when:c => Math.abs(c.lat) < 7 && !c.sea.weather.storm, // 폭풍 중에는 무풍 없음
    lines:c => [
      ['narr', '바람이 뚝 끊겼다. 돛이 힘없이 늘어지고, 바다는 거울처럼 잔잔하다.'],
      ['manuel', '적도 무풍지대입니다. 한동안은 노를 저어 기어가야 합니다.'],
      { run:() => { Events.fx(c.sea).calm = 30; } },
      sys('30초 동안 속도가 크게 떨어진다'),
    ] },

  fog: { w:8,
    lines:c => [
      ['narr', '하얀 안개가 바다를 덮는다. 뱃머리 너머가 보이지 않는다.'],
      ['manuel', '안개 속에선 해적이 코앞까지 다가와도 모릅니다. 조심하십시오.'],
      { run:() => {
        Events.fogOn(c.sea, 35);
        if(Math.random() < 0.4) c.sea.time.delayedCall(9000, () => { // 안개 속 기습
          if(!c.sea.player.alive || c.sea.enemies.some(e => e.alive) || c.sea.inPort) return;
          const pl = c.sea.player.img, h = c.sea.player.st.heading;
          c.sea.spawnEnemyAt(pl.x + Math.cos(h - 1.8) * 380, pl.y + Math.sin(h - 1.8) * 380);
        });
      }},
    ] },

  whales: { w:8,
    lines:c => [
      ['narr', '거대한 등줄기가 물 위로 솟더니, 하얀 물기둥이 하늘로 뿜어진다.'],
      ['manuel', '고래 떼입니다! 고래를 따라가면 순풍을 만난다는 말이 있지요.'],
      { run:() => { Events.fx(c.sea).whale = 30; } },
      sys('30초 동안 속도가 빨라진다'),
    ] },

  scurvy: { w:20, when:c => c.voyage > 100 && c.pl.crew > 4, // 출항 100일이 넘으면
    lines:c => {
      const food = ['rice', 'olive', 'wine', 'sugar', 'herring', 'tea'].filter(id => cargoQ(id) >= 3);
      const loss = 2 + rnd(2);
      const choices = food.map(id => ({ t:`실은 ${GOOD[id].nm} 3개를 나눠 준다`, reply:[{ run:() => {
        removeCargo(id, 3);
        return [['manuel', '먹을 것이 들어가니 다들 기운을 차렸습니다.'], sys(`${GOOD[id].nm} -3 · 선원은 무사하다`)];
      }}]}));
      choices.push({ t:'참고 견디게 한다', reply:[{ run:() => {
        c.pl.crew = Math.max(1, c.pl.crew - loss);
        return [['narr', `며칠 뒤, 선원 ${loss}명이 끝내 일어나지 못했다.`], sys(`선원 -${loss}`), ['manuel', '항구에 자주 들러 신선한 식량을 실어야 합니다.']];
      }}]});
      return [
        ['narr', '오랜 항해에 선원들의 잇몸이 붓고 피가 난다. 괴혈병이다.'],
        ['manuel', '신선한 먹을거리가 필요합니다. 이대로면 사람이 죽어 나갈 겁니다.'],
        { choice:choices },
        { run:() => { c.sea.voyageT = 0; } },
      ];
    } },

  // grumble: 선원들을 달래 줄 동료 = 갑판장 자리에 앉은 동료, 없으면 배에 탄 동료 중 전투가 가장 높은 사람
  grumble: { w:6, when:c => save.gold >= 300 && c.pl.crew >= 8,
    lines:c => {
      const pay = c.pl.crew * 3, loss = 2 + rnd(2), h = calmer();
      return [
        ['crewrep', '선장님, 짐칸엔 금이 가득한데 우리 급료는 그대로입니다.'],
        ['crewrep', '조금이라도 올려 주지 않으면 다들 생각이 있습니다.'],
        { choice:[
          { t:`급료를 더 준다 (${pay} 금화)`, reply:[{ run:() => { addGold(-pay); return [['crewrep', '역시 우리 선장님이오! 목숨 걸고 따르겠소!'], sys(`-${pay} 금화`)]; } }] },
          ...(h ? [{ t:`${h.nm}와 함께 달랜다`, reply:[{ run:() => {
            if(Math.random() < 0.35 + 0.06 * h.sk) return h.id === 'manuel'
              ? [['manuel', '이 배의 선원은 돈보다 명예로 사는 법이다! 나으리가 그러셨듯이!'], ['crewrep', '…마누엘 영감 말이라면 믿어 보겠소.']]
              : [[h.ch, '다들 진정해라. 다음 항구에서 선장님이 섭섭지 않게 해 주실 거다. 내가 보증하지.'], ['crewrep', `…${h.nm} 말이라면 믿어 보겠소.`]];
            c.pl.crew = Math.max(1, c.pl.crew - loss);
            return [['narr', `다음 날 아침, 작은 보트 하나와 함께 선원 ${loss}명이 사라졌다.`], sys(`선원 -${loss}`)];
          }}]}] : []),
          { t:'단호하게 거절한다', reply:[{ run:() => {
            c.pl.crew = Math.max(1, c.pl.crew - loss);
            return [['crewrep', '…알겠소.'], ['narr', `그날 밤, 선원 ${loss}명이 보트를 훔쳐 달아났다.`], sys(`선원 -${loss}`)];
          }}]},
        ]},
      ];
    } },

  news: { w:10, when:() => Object.keys(save.found).length >= 3,
    lines:c => {
      const ports = c.sea.ports.filter(p => save.found[p.id] && p.id !== c.near.id);
      const p = pick(ports);
      const boom = Math.random() < 0.65; // 값이 오르는 소식이 더 자주
      const pool = GOODS.filter(g => !g.from.includes(p.id));
      const g = boom ? pick(pool) : pick(GOODS);
      const mul = boom ? 2 : 0.5;
      activeNews().push({ port:p.id, good:g.id, mul, until:Date.now() + 6 * 60 * 1000 });
      persist();
      const why = boom ? pick([`${p.nm}에 큰 축제가 열려 ${g.nm} 값이 두 배로 뛰었다더군.`, `${p.nm}에 ${g.nm}${ga(g.nm)} 바닥났다더군. 지금 가져가면 두 배 값을 받을 거요.`])
                       : pick([`${p.nm}에 ${g.nm}${ga(g.nm)} 넘쳐서 값이 반 토막이 났다더군.`, `${p.nm} 상인들이 ${g.nm}${eul(g.nm)} 헐값에 내놓고 있다더군.`]);
      return [
        ['narr', '지나가던 어선이 소식을 외친다.'],
        ['fisher', why],
        sys(`📰 ${p.nm} · ${g.nm} 값 ${boom ? '2배' : '절반'} (6분 동안)`),
      ];
    } },
};
