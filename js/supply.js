// ================= 식량·물 보급 =================
// · 바다에서 하루가 지날 때마다 선원 10명이 식량 1, 물 1을 씀
// · 더운 바다(남·북위 23.5° 안)에서는 물을 1.5배 마심
// · 항구의 '보급' 버튼으로 채움 (식량 1개 1금화, 물 2개 1금화)
// · 하나라도 떨어지면 배가 느려지고 선원이 줄어듦 (하나면 이틀에 1명, 둘 다면 하루에 1명)
// · 실을 수 있는 양 = 배 안 공간 중 '보급' 칸 × 2 (config.js의 Space · 조선소 '공간 나누기')

const FOOD_PRICE = 2, WATER_PRICE = 1, MIN_CREW = 3;

// ---------- 선원 컨디션 (숨은 값 0~100, 처음 80) ----------
// 입항할 때 60 미만이면 round((80-컨디션)/4), 60 이상이면 +5 · 항구에서 하루 +5
// 바다에서 맑은 날 +1, 안개 -1, 폭풍 -5 (⚓ 정박 중이면 -2) · 굶주림 하루 -25 · 해전 승리 +10
// 탐험 성공 +5, 실패 -20 · 새 선원은 80으로 들어와 평균을 냄 · 10 이하면 날마다 선원이 쓰러짐
// 항해사와 갑판장이 둘 다 앉아 있으면 왼쪽 위 계기판에 '상태'로 보임 (config.js hudBars)
const Cond = {
  v: () => save.cond ?? 80,
  add(n){ const b = Cond.v(); save.cond = Math.max(0, Math.min(100, b + n)); Cap.follow(n > 0 ? n : save.cond - b); }, // 오를 때는 상태가 100이라 더 못 올라도 선장 체력은 회복
  hire(now, n){ if(n > 0){ const b = Cond.v(); save.cond = Math.round((b * Math.max(0, now) + 80 * n) / (Math.max(0, now) + n)); Cap.follow(save.cond - b); } },
  dock(){ const c = Cond.v(); Cond.add(c < 60 ? Math.round((80 - c) / 4) : 5); persist(); },
  shown: () => typeof Crew !== 'undefined' && !!save.seats && ['nav', 'bos'].every(k => save.seats[k] && Crew.has(save.seats[k])),
};

// ---------- 선장 체력 ----------
// 백병전·결투에서 깎인 체력은 싸움이 끝나도 그대로 남음 (save.capHp)
// 선원 상태가 오르내리면 선장 체력도 같이 오르내림 (상태 1 = 최대 체력의 1%)
// 항해 중에는 상태가 떨어져도 선장 체력이 30 아래로는 내려가지 않음
const CAP_FLOOR = 30;
const Cap = {
  max: () => 90 + itemFx('hp'),
  v(){ const m = Cap.max(); return Math.max(1, Math.min(m, Math.round(save.capHp ?? m))); },
  set(hp){ save.capHp = Math.max(1, Math.min(Cap.max(), Math.round(hp))); },
  full(){ delete save.capHp; },
  follow(dc){
    if(!dc) return;
    const h = Cap.v(), d = dc * Cap.max() / 100;
    if(d > 0) Cap.set(h + d);
    else if(h > CAP_FLOOR) Cap.set(Math.max(CAP_FLOOR, h + d));
  },
};

// ---------- 다친 선원 (약 상자로만 치료) ----------
// 해전에서 쓰러진 선원은 절반쯤 다치고 절반쯤 죽음 · 탐험 실패로 잃은 선원은 다침
// 굶주림·괴혈병으로 쓰러지거나 보트를 타고 달아난 선원은 돌아오지 않음
// 다친 선원은 빈 선원 자리만큼만 남음 (선원을 새로 모아 자리가 차면 항구에 내려 둔 셈)
const Hurt = {
  n(){
    const sea = seaScene(), pl = sea && sea.player; if(!pl) return save.hurt || 0;
    const k = Math.max(0, Math.min(save.hurt || 0, pl.maxCrew - pl.crew));
    if(k !== (save.hurt || 0)) save.hurt = k;
    return k;
  },
  add(k){ if(k > 0) save.hurt = (save.hurt || 0) + k; },
  // 쓰러진 선원 lost명 중 절반쯤은 다친 것 (해전)
  battle(lost){ let k = 0; for(let i = 0; i < lost; i++) if(Math.random() < 0.5) k++; this.add(k); return k; },
};

const Supply = {
  // 식량·물 각각의 최대치
  cap(){ return save.lay.sup * SUP_PER; },
  init(){
    if(!save.sup || typeof save.sup.food !== 'number'){ const c = this.cap(); save.sup = { food:c, water:c, w:0, h:0 }; }
    this.clamp();
  },
  clamp(){ const c = this.cap(), s = save.sup; s.food = Math.min(s.food, c); s.water = Math.min(s.water, c); },
  // 얻는 양은 정수로 (창고에 남은 자리만큼만) · 실제로 실은 양을 돌려줌
  add(kind, n){ const k = Math.max(0, Math.min(Math.round(n), Math.floor(this.cap() - save.sup[kind]))); save.sup[kind] += k; if(k) save.sup.w = 0; persist(); return k; },

  // 공간을 다시 나눔 (항구에서만): 선원 자리가 줄면 넘치는 선원은 내리고, 보급 칸이 줄면 넘치는 식량·물은 항구에 팖
  relay(crew, sup){
    const pl = seaScene().player, s = save.sup;
    save.lay = { crew, sup };
    const left = Math.max(0, pl.crew - crew), c = this.cap();
    const back = Math.floor(Math.max(0, s.food - c) * FOOD_PRICE + Math.max(0, s.water - c) * WATER_PRICE);
    this.clamp(); if(back) save.gold += back;
    seaScene().applyUpgrades(); pl.crew = Math.min(pl.crew, pl.maxCrew);
    persist();
    return { left, back };
  },

  hot: lat => Math.abs(lat) < 23.5,
  use(crew, lat){ const k = crew / Admin.get('eatN') * Math.max(0.1, 1 - 0.03*seatVal('cook') - itemFx('sup')); // 요리사(3%/능력)와 물건 효과를 더한 뒤 한 번만 곱함
    return { food:k, water:k * (this.hot(lat) ? 1.5 : 1) }; },
  daysLeft(crew, lat){
    const u = this.use(crew, lat), s = save.sup;
    return Math.max(0, Math.floor(Math.min(s.food / u.food, s.water / u.water)));
  },
  out(){ return save.sup.food <= 0 || save.sup.water <= 0; },
  speedMul(){ return this.out() ? 0.75 : 1; },

  // 바다에서 n일이 지남 (Calendar.tick에서 부름)
  day(n){
    const sea = seaScene(); if(!sea || !sea.player || !sea.player.alive || sea.inPort || sea.inVillage) return;
    const pl = sea.player, lat = toLonLat(pl.img.x, pl.img.y)[1], s = save.sup;
    for(let i = 0; i < n; i++){
      const u = this.use(pl.crew, lat);
      s.food = Math.max(0, s.food - u.food); s.water = Math.max(0, s.water - u.water);
      // 선원 컨디션: 날씨, 굶주림
      Cond.add(sea.weather.storm ? (sea.anchored() ? -2 : -5) : Events.fx(sea).fog > 0 ? -1 : 1); // 폭풍 속에 ⚓ 정박 중이면 덜 지침
      if(this.out()) Cond.add(-25);
      // 컨디션이 10 이하면 선원이 쓰러짐 (0명이 되면 끝: ending.js Fate)
      if(Cond.v() <= 10 && pl.crew > 0){
        const lost = Math.min(pl.crew, Math.max(1, Math.ceil(pl.crew * 0.1)));
        pl.crew -= lost;
        toast(`${this.out() ? (s.water <= 0 ? '목마름' : '굶주림') : '지친 몸'}으로 선원 ${lost}명이 쓰러졌어요 (선원 ${pl.crew}명)`);
        if(pl.crew <= 0){ Fate.lost('hunger'); return; }
      }
    }
    this.warn(pl, lat);
  },

  // 남은 날이 줄어들면 한 번씩 알려 줌 (w: 이미 알린 단계)
  warn(pl, lat){
    const s = save.sup, d = this.daysLeft(pl.crew, lat);
    if(this.out() && s.w < 3){ s.w = 3; toast(`⚠ ${s.water <= 0 ? '물' : '식량'}이 떨어졌어요! 배가 느려지고 선원들이 굶주려요. 가까운 항구로!`); }
    else if(d <= 3 && s.w < 2 && !this.out()){ s.w = 2; toast(`⚠ 보급이 ${d}일치뿐이에요!`); }
    else if(d <= 7 && s.w < 1){ s.w = 1; toast(`⚠ 보급이 ${d}일치 남았어요. 가까운 항구에 들르세요`); }
  },

  // 왼쪽 계기판
  hud(pl, lat){
    const c = this.cap(), s = save.sup, d = this.daysLeft(pl.crew, lat), low = d <= 7;
    $('supF').style.width = Math.min(100, Math.min(s.food, s.water) / c * 100) + '%';
    $('supF').classList.toggle('low', low);
    $('supD').textContent = this.out() ? '바닥' : `${d}일`;
    $('supD').classList.toggle('low', low);
  },

  // 가득 채우는 값
  fullCost(){ const c = this.cap(), s = save.sup; return Math.ceil((c - s.food) * FOOD_PRICE + (c - s.water) * WATER_PRICE); },
  // 보급: 돈이 모자라면 가진 만큼 (식량과 물을 같은 비율로)
  refill(){
    const c = this.cap(), s = save.sup, full = this.fullCost();
    if(full <= 0 || save.gold <= 0) return 0;
    const k = Math.min(1, save.gold / full);
    const f = (c - s.food) * k, w = (c - s.water) * k;
    const pay = Math.min(save.gold, Math.ceil(f * FOOD_PRICE + w * WATER_PRICE));
    s.food = k >= 1 ? c : s.food + f; s.water = k >= 1 ? c : s.water + w; s.w = 0; s.h = 0;
    addGold(-pay); persist();
    return pay;
  },
};
Supply.init();
