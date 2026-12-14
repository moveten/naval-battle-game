// ================= 도시 경제 · 매달 급료 =================
// · 생산량(숨긴 값): 도시마다 처음에 15~25 무작위 · 해마다 1월 1일에 -3~+3씩 바뀜 (10~30 사이)
// · 재고: 도시의 특산품마다 따로 있음 · 처음 25 · 매달 1일에 그 도시 생산량만큼 늘어남
//   사면 줄고, 산지에 되팔면 다시 늘어남 · 재고보다 많이 살 수는 없음
// · 재고 최대치: 처음 60 · 교역소에서 (지금 최대치 × 20) 금화를 투자하면 +10 (3일 걸림 · 6번까지 · 최대 120)
// · 급료: 매달 1일에 동료 수 × 20 + 선원 수 × 2 (+ 윤해강 빌린 정크면 상납금) 금화가 나감
//   금화가 모자라면 정산할 때까지 출항 못 함 (save.wageDue) · 정산을 해 보면 순자산을 확인해 50 이하면 배드 엔딩
const PROD_MIN = 10, PROD_MAX = 30, STOCK0 = 25;
const STOCK_MAX0 = 60, STOCK_STEP = 10, STOCK_MAX_TOP = 120, INVEST_DAYS = 3, INVEST_MUL = 20;
const WAGE_MATE = 20, WAGE_CREW = 2, BROKE_LINE = 50;
const ECON_VER = 2; // v.0012: 재고·생산량 기준이 바뀜

const Econ = {
  init(){
    if(!save.prod){ save.prod = {}; }
    if(!save.stock) save.stock = {};
    if(!save.stockMax) save.stockMax = {};
    if(save.econVer !== ECON_VER){ // 예전 저장: 새 기준으로 생산량을 다시 정하고 재고를 새 최대치에 맞춤
      if(save.econVer === undefined && Object.keys(save.prod).length){ save.prod = {}; for(const [pid, s] of Object.entries(save.stock)) for(const g in s) s[g] = Math.min(s[g], STOCK_MAX0); }
      save.econVer = ECON_VER;
    }
    for(const p of PORTS) if(save.prod[p.id] === undefined) save.prod[p.id] = 15 + Math.floor(Math.random() * 11); // 15~25
    if(save.monthKey === undefined) save.monthKey = this.key();
  },
  key(){ const [y, m] = Calendar.ymd(); return y * 12 + (m - 1); },

  max(portId, gid){ const s = save.stockMax[portId]; return s && s[gid] !== undefined ? s[gid] : STOCK_MAX0; },
  stock(portId, gid){ const s = save.stock[portId]; return Math.min(this.max(portId, gid), s && s[gid] !== undefined ? s[gid] : STOCK0); },
  setStock(portId, gid, n){ (save.stock[portId] ||= {})[gid] = Math.max(0, Math.min(this.max(portId, gid), Math.round(n))); },
  // 재고 최대치 늘리기 투자: 지금 최대치 × 20 금화 · 3일 · +10 (120까지)
  investCost(portId, gid){ return this.max(portId, gid) * INVEST_MUL; },
  canInvest(portId, gid){ return this.max(portId, gid) < STOCK_MAX_TOP; },
  invest(portId, gid){
    const c = this.investCost(portId, gid);
    if(!this.canInvest(portId, gid) || save.gold < c) return false;
    addGold(-c); (save.stockMax[portId] ||= {})[gid] = this.max(portId, gid) + STOCK_STEP; persist();
    passDays(INVEST_DAYS); return true;
  },

  // 날짜가 바뀔 때마다 부름: 지나간 매달 1일을 하나씩 처리 (pay:false면 급료는 건너뜀)
  check(opt = {}){
    const now = this.key(); if(save.monthKey === undefined){ save.monthKey = now; return; }
    let paid = 0, months = 0;
    while(save.monthKey < now){
      save.monthKey++; months++;
      if(save.monthKey % 12 === 0) this.year();
      this.produce();
      if(opt.pay !== false) paid += this.pay();
    }
    if(months) persist();
    return paid;
  },
  // 매달 1일: 특산품 재고가 그 도시 생산량만큼 늘어남
  produce(){
    for(const p of PORTS){
      const k = save.prod[p.id] || 20;
      for(const g of GOODS) if(isLocal(g, p.id)) this.setStock(p.id, g.id, this.stock(p.id, g.id) + k);
    }
  },
  // 1월 1일: 도시마다 생산량이 조금씩 바뀜
  year(){ for(const p of PORTS) save.prod[p.id] = Math.max(PROD_MIN, Math.min(PROD_MAX, (save.prod[p.id] || 20) + Math.floor(Math.random() * 7) - 3)); }, // -3~+3
  // 매달 1일 급료
  due(){ const sea = seaScene(), crew = sea && sea.player ? sea.player.crew : 0, tribute = save.rental ? RENT_TRIBUTE : 0; return { mates:save.mates.length, crew, tribute, gold:save.mates.length * WAGE_MATE + crew * WAGE_CREW + tribute }; }, // 윤해강: 빌린 정크면 상납금도
  pay(){
    const d = this.due(); if(d.gold <= 0) return 0;
    const [y, m] = Calendar.ymd();
    // 밀린 급료가 있거나 금화가 모자라면: 밀린 급료로 쌓아 두고, 정산할 때까지 출항 못 함
    if(save.wageDue || save.gold < d.gold){
      save.wageDue = (save.wageDue || 0) + d.gold; persist();
      toast(`${m}월 1일 급료 금화 ${d.gold}을 못 줬어요 · 밀린 급료 ${save.wageDue} · 정산할 때까지 출항할 수 없어요`);
      const sea = seaScene(); if(sea && sea.inPort && typeof renderWageBtn === 'function') renderWageBtn();
      return 0;
    }
    addGold(-d.gold);
    toast(`${m}월 1일 급료 · 동료 ${d.mates}명 × ${WAGE_MATE} + 선원 ${d.crew}명 × ${WAGE_CREW}${d.tribute ? ` + 상단 상납금 ${d.tribute}` : ''} = 금화 -${d.gold}`);
    return d.gold;
  },
  // 순자산: 금화 + 짐을 지금 판 값 + 가진 물건 판 값 + 장착한 장비 판 값
  worth(){
    const sea = seaScene(), pid = sea && sea.inPort ? sea.inPort.id : save.lastPort;
    let w = save.gold;
    for(const [gid, c] of Object.entries(save.cargo || {})){ const g = GOODS.find(x => x.id === gid); if(g) w += c.q * sellPrice(g, pid); }
    for(const [id, n] of Object.entries(save.inv || {})) if(ITEMS[id]) w += Items.sellPrice(id) * n;
    for(const id of Object.values(save.eq || {})) if(id) w += Items.sellPrice(id);
    return w;
  },
  // 급료 정산 (항구의 버튼) · 성공하든 못 하든 그 뒤 순자산이 50 이하면 배드 엔딩
  settle(){
    const due = save.wageDue || 0; if(!due) return;
    const mate0 = HEROES[HERO_ID()].mates[0], ok = save.gold >= due;
    if(ok){ addGold(-due); save.wageDue = 0; persist(); }
    const w = this.worth();
    const after = () => { if(w <= BROKE_LINE) setTimeout(() => Ending.common('bad_broke'), 300); };
    if(ok) Dialog.playLines([['sys', `밀린 급료 금화 ${due}을 정산했어요. 이제 출항할 수 있어요.`]], after);
    else Dialog.playLines([
      [mate0, `선장님, 금고에 금화 ${save.gold}닢뿐이에요. 밀린 급료가 ${due}닢인데요.`],
      [mate0, '짐을 팔든 가진 물건을 팔든 급료부터 줘야 해요. 안 그러면 아무도 닻을 올리지 않을 거예요.'],
      ['sys', `교역소에서 짐을, 잡화점에서 물건을 팔아 금화를 마련하세요 · 지금 순자산 ${w.toLocaleString()}`],
    ], after);
  },
};
Econ.init();
