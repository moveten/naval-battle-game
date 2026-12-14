// ================= 날짜와 계절풍 =================
// 바다에서 1초가 하루예요. 항구에 들르면 이틀이 지나요.
let DAY_SEC = Admin.get('daySec'); // 바다에서 하루가 몇 초인지 (원래 1초 · 테스트 모드 관리자 창에서 바꿈)
const DAY0 = Date.UTC(1600, 0, 1);
const dayOf = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - DAY0) / 864e5);

// 이전 저장에는 날짜가 없으니, 이야기 진행에 맞춰 정해 줌
if(save.day === undefined){
  const st = (save.story && save.story.step) || 'c1_intro';
  save.day = /^[cbeh]1/.test(st) ? dayOf(1600, 3, 1) : st.startsWith('c2') ? dayOf(1600, 5, 1) : dayOf(1600, 9, 1);
  persist();
}
if(!save.hist) save.hist = {};

// ---------- 실제 역사 사건 ----------
// 그날이 지나면 바다에서 소식으로 들려요. news가 있으면 그 항구 물건 값이 15분 동안 바뀌어요.
const HISTORY = [
  { id:'liefde', day:dayOf(1600, 4, 19), title:'1600년 4월',
    text:'네덜란드 배 리프더호가 일본 분고에 닿았다는 소식이 퍼진다. 살아남은 선원 가운데 잉글랜드인 항해사도 있다고 한다.' },
  { id:'sekigahara', day:dayOf(1600, 10, 21), title:'1600년 10월',
    text:'일본 세키가하라에서 큰 전투가 벌어져 도쿠가와 이에야스가 이겼다고 한다. 일본 곳곳에서 무기를 사들인다.',
    news:[{ port:'nagasaki', good:'arms', mul:2 }, { port:'sakai', good:'arms', mul:2 }], note:'나가사키·사카이 화승총 값 2배' },
  { id:'eic', day:dayOf(1600, 12, 31), title:'1600년 12월',
    text:'잉글랜드 여왕이 동인도 무역을 맡을 회사를 허가했다. 이제 잉글랜드 배도 동방으로 온다.',
    news:[{ port:'london', good:'pepper', mul:2 }], note:'런던 후추 값 2배' },
  { id:'bantam', day:dayOf(1601, 12, 27), title:'1601년 12월',
    text:'자바 반텐 앞바다에서 네덜란드 배 몇 척이 포르투갈 함대를 물리쳤다는 소식이다.',
    news:[{ port:'banten', good:'pepper', mul:0.5 }], note:'반텐 후추 값 절반' },
  { id:'voc', day:dayOf(1602, 3, 20), title:'1602년 3월',
    text:'네덜란드의 여러 무역 회사가 하나로 합쳐 동인도회사가 되었다. 네덜란드 상인들이 이제 나라의 힘을 등에 업는다.',
    news:[{ port:'amsterdam', good:'nutmeg', mul:2 }, { port:'amsterdam', good:'clove', mul:2 }], note:'암스테르담 육두구·정향 값 2배' },
  { id:'catarina', day:dayOf(1603, 2, 25), title:'1603년 2월',
    text:'싱가포르 해협에서 네덜란드 배가 포르투갈 상선 산타 카타리나호를 나포했다. 실려 있던 비단과 도자기가 암스테르담 경매에 나온다고 한다.',
    news:[{ port:'amsterdam', good:'porcelain', mul:0.5 }, { port:'amsterdam', good:'silk', mul:0.5 }], note:'암스테르담 도자기·비단 값 절반' },
  { id:'edo', day:dayOf(1603, 3, 24), title:'1603년 3월',
    text:'도쿠가와 이에야스가 쇼군이 되어 에도에 막부를 열었다. 같은 날 잉글랜드의 엘리자베스 여왕이 세상을 떠났다고 한다.' },
  // ---- 신대륙 소식 ----
  { id:'london1604', day:dayOf(1604, 8, 28), title:'1604년 8월',
    text:'잉글랜드와 스페인이 런던에서 조약을 맺고 오랜 전쟁을 끝냈다. 카리브해의 잉글랜드 사략선들이 할 일을 잃었다고 한다.',
    news:[{ port:'havana', good:'cloth', mul:0.5 }, { port:'portobelo', good:'cloth', mul:0.5 }], note:'하바나·포르투벨류 모직물 값 절반' },
  { id:'araya', day:dayOf(1605, 11, 27), title:'1605년 11월',
    text:'스페인 함대가 베네수엘라 아라야 염전에서 소금을 싣던 네덜란드 배들을 기습해 불태웠다고 한다.',
    news:[{ port:'amsterdam', good:'salt', mul:2 }], note:'암스테르담 소금 값 2배' },
  { id:'osorio', day:dayOf(1606, 2, 10), title:'1606년 2월',
    text:'에스파뇰라 총독이 밀무역을 막겠다며 섬 북쪽과 서쪽 마을 사람들을 모두 산토도밍고 근처로 옮겼다. 버려진 소 떼가 들판을 헤맨다고 한다.',
    news:[{ port:'santodomingo', good:'hides', mul:0.5 }], note:'산토도밍고 소가죽 값 절반' },
  { id:'jamestown', day:dayOf(1607, 5, 14), title:'1607년 5월',
    text:'잉글랜드 사람들이 북아메리카 버지니아의 강가에 제임스타운이라는 마을을 세웠다고 한다.' },
  { id:'truce', day:dayOf(1609, 4, 9), title:'1609년 4월',
    text:'스페인과 네덜란드가 12년 동안 싸우지 않기로 했다. 네덜란드 배들이 대서양을 마음 놓고 오간다.',
    news:[{ port:'amsterdam', good:'sugar', mul:0.5 }], note:'암스테르담 설탕 값 절반' },
  { id:'rolfe', day:dayOf(1617, 6, 1), title:'1617년 6월',
    text:'버지니아에서 기른 담배가 처음으로 런던에 잔뜩 들어왔다. 런던 사람들이 너도나도 파이프를 문다.',
    news:[{ port:'london', good:'tobacco', mul:0.5 }], note:'런던 담배 값 절반' },
  { id:'wic', day:dayOf(1621, 6, 3), title:'1621년 6월',
    text:'네덜란드가 서인도회사를 세웠다. 이제 네덜란드 함대가 카리브해와 브라질의 스페인·포르투갈 땅을 노린다.',
    news:[{ port:'amsterdam', good:'brazilwood', mul:2 }, { port:'amsterdam', good:'tobacco', mul:2 }], note:'암스테르담 브라질나무·담배 값 2배' },
  { id:'bahia', day:dayOf(1624, 5, 10), title:'1624년 5월',
    text:'네덜란드 서인도회사 함대가 브라질의 수도 바이아를 점령했다. 리스본이 발칵 뒤집혔다고 한다.',
    news:[{ port:'lisbon', good:'sugar', mul:2 }, { port:'pernambuco', good:'arms', mul:2 }], note:'리스본 설탕·페르남부쿠 화승총 값 2배' },
];

const Calendar = {
  acc:0,
  date(){ return new Date(DAY0 + save.day * 864e5); },
  ymd(){ const d = this.date(); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]; },
  fmt(){ const [y, m, d] = this.ymd(); return `${y}년 ${m}월 ${d}일`; },
  month(){ return this.ymd()[1]; },

  add(n){ save.day += n; const sea = seaScene(); if(sea && sea.inPort) Cond.add(5 * n); if(typeof Econ !== 'undefined') Econ.check(); this.checkHistory(); persist(); if(sea && sea.skipWeather) sea.skipWeather(n); Fate.checkTime(); }, // 항구에서 쉬면 컨디션 +5/일 · 날씨도 흘러감

  // 바다에 있는 동안 시간이 흐름
  tick(dt){
    this.acc += dt;
    if(this.acc < DAY_SEC) return;
    const n = Math.floor(this.acc / DAY_SEC);
    this.acc -= n * DAY_SEC; save.day += n; Fate.checkTime();
    if(typeof Econ !== 'undefined') Econ.check(); // 매달 1일: 급료 · 재고
    Supply.day(n); // 바다에서 식량·물이 줄어듦
    const sea = seaScene(); if(sea && sea.stormDays && !sea.inPort) sea.stormDays(n); // 폭풍 속이면 돛이 찢김
    this.checkHistory();
    if(save.day % 5 === 0) persist();
  },

  // ---------- 계절풍(몬순) ----------
  // 5~9월: 남서 계절풍 (북동쪽으로 붊) · 11~3월: 북동 계절풍 (남서쪽으로 붊) · 4·10월: 바람이 바뀌는 때
  season(){ const m = this.month(); return m >= 5 && m <= 9 ? 'sw' : (m >= 11 || m <= 3) ? 'ne' : null; },
  inZone(lon, lat){
    return (lon > 38 && lon < 100 && lat > -8 && lat < 26)    // 아라비아해·벵골만
        || (lon >= 100 && lon < 132 && lat > -2 && lat < 34);  // 남중국해·동중국해
  },
  monsoon(lon, lat){
    const s = this.season();
    if(s && this.inZone(lon, lat)) return s === 'sw' ? { a:-PI/4, k:0.45, nm:'남서 계절풍' } : { a:PI*0.75, k:0.45, nm:'북동 계절풍' };
    return this.atlantic(lon, lat);
  },
  // ---------- 대서양의 바람 (일 년 내내) ----------
  // 북동 무역풍: 카보베르데 서쪽~카리브해 (서남서쪽으로 붊 · 신대륙으로 가기 좋음)
  // 편서풍: 아소르스 제도 근처 북대서양 (동북동쪽으로 붊 · 유럽으로 돌아가기 좋음)
  TRADE: { a:PI*0.92, k:0.35, nm:'북동 무역풍' },
  WEST:  { a:-PI*0.08, k:0.32, nm:'편서풍' },
  atlantic(lon, lat){
    if(lon > -86 && lon < -28 && lat > 10 && lat < 26) return this.TRADE;
    if(lon > -75 && lon < -25 && lat > 34 && lat < 48) return this.WEST;
    return null;
  },
  // 허리케인 철 (7~10월 카리브해·멕시코만): 폭풍이 훨씬 자주 옴 (sea.js)
  hurricane(lon, lat){ const m = this.month(); return m >= 7 && m <= 10 && lon > -98 && lon < -58 && lat > 9 && lat < 31; },
  seasonText(){
    const s = this.season(), m = this.month();
    return (s === 'sw' ? '인도양·남중국해: 남서 계절풍 (5~9월, 북동쪽으로 가기 좋음)'
         : s === 'ne' ? '인도양·남중국해: 북동 계절풍 (11~3월, 남서쪽으로 가기 좋음)'
         : '인도양·남중국해: 계절풍이 바뀌는 달 (바람이 들쭉날쭉)')
      + ' · 대서양: 남쪽은 무역풍(서쪽으로), 북쪽은 편서풍(동쪽으로)'
      + (m >= 7 && m <= 10 ? ' · ⚠ 카리브해 허리케인 철' : '');
  },

  // ---------- 역사 소식 ----------
  checkHistory(){
    for(const h of HISTORY) if(!save.hist[h.id] && save.day >= h.day) save.hist[h.id] = 'pending';
  },
  // 바다에서 조용할 때 소식을 하나씩 보여 줌
  showPending(sea){
    const h = HISTORY.find(h => save.hist[h.id] === 'pending');
    if(!h || !sea.player.alive || sea.boarding || Dialog.open() || sea.enemies.some(e => e.alive)) return;
    save.hist[h.id] = true;
    for(const n of h.news || []) activeNews().push({ ...n, until:Date.now() + 15 * 60 * 1000 });
    persist();
    Dialog.playLines([
      ['title', h.title],
      ['narr', h.text],
      ...(h.note ? [sys(`📰 ${h.note} (15분 동안)`)] : []),
    ]);
  },
  // 주점에서 들을 수 있는 지난 소식
  pastNews(){ return HISTORY.filter(h => save.hist[h.id] === true).map(h => h.text); },
};
Calendar.checkHistory();
