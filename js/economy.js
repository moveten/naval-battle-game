// ================= 도시 경제 · 매달 급료 =================
// · 생산량(숨긴 값): 도시마다 처음에 30~50 무작위 · 해마다 1월 1일에 -5~+5씩 바뀜 (25~55 사이)
// · 재고: 도시의 특산품마다 따로 있음 · 처음 80 · 매달 1일에 그 도시 생산량만큼 늘어남 (최대 250)
//   사면 줄고, 산지에 되팔면 다시 늘어남 · 재고보다 많이 살 수는 없음
// · 급료: 매달 1일에 동료 수 × 20 + 선원 수 × 2 금화가 나감
const PROD_MIN = 25, PROD_MAX = 55, STOCK0 = 80, STOCK_MAX = 250;
const WAGE_MATE = 20, WAGE_CREW = 2;

const Econ = {
  init(){
    if(!save.prod){ save.prod = {}; }
    for(const p of PORTS) if(save.prod[p.id] === undefined) save.prod[p.id] = 30 + Math.floor(Math.random() * 21); // 30~50
    if(!save.stock) save.stock = {};
    if(save.monthKey === undefined) save.monthKey = this.key();
  },
  key(){ const [y, m] = Calendar.ymd(); return y * 12 + (m - 1); },

  stock(portId, gid){ const s = save.stock[portId]; return s && s[gid] !== undefined ? s[gid] : STOCK0; },
  setStock(portId, gid, n){ (save.stock[portId] ||= {})[gid] = Math.max(0, Math.min(STOCK_MAX, Math.round(n))); },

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
      const k = save.prod[p.id] || 40;
      for(const g of GOODS) if(isLocal(g, p.id)) this.setStock(p.id, g.id, this.stock(p.id, g.id) + k);
    }
  },
  // 1월 1일: 도시마다 생산량이 조금씩 바뀜
  year(){ for(const p of PORTS) save.prod[p.id] = Math.max(PROD_MIN, Math.min(PROD_MAX, (save.prod[p.id] || 40) + Math.floor(Math.random() * 11) - 5)); },
  // 매달 1일 급료
  due(){ const sea = seaScene(), crew = sea && sea.player ? sea.player.crew : 0, tribute = save.rental ? RENT_TRIBUTE : 0; return { mates:save.mates.length, crew, tribute, gold:save.mates.length * WAGE_MATE + crew * WAGE_CREW + tribute }; }, // 윤해강: 빌린 정크면 상납금도
  pay(){
    const d = this.due(); if(d.gold <= 0) return 0;
    const [y, m] = Calendar.ymd(), give = Math.min(save.gold, d.gold);
    addGold(-give);
    if(give < d.gold){ // 다 못 주면 선원들이 실망함
      Cond.add(-10);
      toast(`${m}월 1일 급료 ${d.gold} 중 ${give}만 줬어요 · 선원 상태 -10`);
    } else toast(`${m}월 1일 급료 · 동료 ${d.mates}명 × ${WAGE_MATE} + 선원 ${d.crew}명 × ${WAGE_CREW}${d.tribute ? ` + 상단 상납금 ${d.tribute}` : ''} = 금화 -${d.gold}`);
    return give;
  },
};
Econ.init();
