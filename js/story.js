// ================= 이야기 데이터 =================
// 대사·인물·의뢰는 모두 이 파일에서 고치면 돼요.

// 주인공 이름은 여기서만 정해요. (나중에 직접 입력으로 바꿀 때 이 줄만 고치면 됨)
const HERO = () => save.heroName || '주앙';

// ---------- 인물 ----------
// look: 실루엣 모양 (dialog.js의 portrait()가 그림)
const CHARS = {
  narr:    { nm:'' },
  sys:     { nm:'' },
  hero:    { nm:() => HERO(), look:'hero',     bg:'#3d6b7d' },
  father:  { nm:'페르낭 (편지)', look:'hero', bg:'#7a6440', old:true },
  manuel:  { nm:'마누엘',        look:'sailor',   bg:'#5c4a3a' },
  rodrigo: { nm:'세관원 로드리고', look:'official', bg:'#6b3a3a' },
  beatriz: { nm:'상인 베아트리스', look:'merchant', bg:'#5d6b45' },
  deputy:  { nm:'카보베르데 부관', look:'officer',  bg:'#4a5568' },
  hamid:   { nm:'하미드 선장',    look:'corsair',  bg:'#7a3b2a' },
  diogo:   { nm:'엘미나 사령관',   look:'officer',  bg:'#5a4a2a' },
  blom:    { nm:'아드리안 블롬',   look:'dutch',    bg:'#a8642a' },
  aide:    { nm:'루안다 총독 비서', look:'merchant', bg:'#4a5a6b' },
  andre:   { nm:'안드레 신부',     look:'priest',   bg:'#3a3a4a' },
  title:   { nm:'' },
};

// ---------- 대화 장면 ----------
// [인물, 대사]  ·  { choice:[{ t:'버튼 글', reply:[[인물, 대사], …] }] }  ·  { run:'함수 이름' }
const SCENES = {
  c1_intro: [
    ['narr', '1600년 3월, 리스본.'],
    ['narr', '어머니의 장례를 치른 날 밤, 주앙은 다락에서 낡은 상자를 찾았다.'],
    ['narr', '상자 안에는 1586년 인도 고아에서 보낸 편지 한 통과, 찢어진 해도 한 조각이 들어 있었다.'],
    ['father', '사랑하는 아들아. 나는 살아 있다.'],
    ['father', '알카세르 키비르에서 포로가 되었다가 몸값을 치르고 풀려나, 지금은 동방에 와 있다.'],
    ['father', '이 해도는 동방 끝 \'황금의 섬\'으로 가는 길이다. 여섯 조각으로 찢어 믿을 만한 이들에게 맡겼다.'],
    ['father', '가문의 반지를 보여 주면 그들이 조각을 내어 줄 것이다. 첫 조각은 이 편지와 함께 보낸다.'],
    ['hero', '아버지가… 살아 계셨다고?'],
    ['narr', '그때, 누군가 거칠게 문을 두드렸다.'],
    ['rodrigo', '알메이다 가문의 주앙인가? 왕실 세관에서 나왔다.'],
    ['rodrigo', '부친 페르낭이 남긴 빚이 500 금화다. 갚지 못하면 항구에 묶인 배를 압류하겠다.'],
    { choice:[
      { t:'반드시 갚겠소.', reply:[['rodrigo', '좋다. 갚을 때까지는 배를 띄우게 해 주지. 도망칠 생각은 마라.']] },
      { t:'아버지의 배는 못 넘기오!', reply:[['rodrigo', '기개는 좋군. 하지만 왕실은 금화만 믿는다. 500 금화, 잊지 마라.']] },
    ]},
    ['narr', '세관원이 돌아가자, 낯익은 늙은 뱃사람이 들어왔다.'],
    ['manuel', '도련님! 저를 기억하십니까? 나으리의 갑판장이던 마누엘입니다.'],
    ['manuel', '빚쟁이 걱정은 마십시오. 장사로 갚으면 됩니다. 이 늙은이가 바다를 가르쳐 드리지요.'],
    ['manuel', '그리고 이건… 나으리께서 떠나시며 맡기신 금화 150닢입니다.'],
    { run:'startFunds' },
    ['sys', '해도 조각 1을 얻었다.'],
    ['manuel', '먼저 남쪽 마데이라섬으로 가시지요. 설탕 장사가 첫걸음입니다.'],
  ],

  c1_madeira: [
    ['narr', '마데이라. 설탕과 포도주의 섬.'],
    ['beatriz', '리스본에서 온 배라고요? 마침 잘됐네요.'],
    ['beatriz', '리스본 상회에 설탕을 보내야 하는데 배가 없어요.'],
    ['beatriz', '여기서 설탕 12개를 사서 리스본까지 가져가 줘요. 운임까지 넉넉히 쳐 드리라고 편지를 써 둘게요.'],
    ['manuel', '교역소에서 설탕을 사서 짐칸에 실으십시오. 장사는 이렇게 시작하는 겁니다.'],
    ['sys', '의뢰: 설탕 12개를 사서 리스본으로 가져가기'],
  ],

  c1_sugar_done: [
    ['narr', '리스본 상회가 설탕 12개를 받아 갔다.'],
    ['sys', '설탕 납품 · +300 금화'],
    ['manuel', '보셨지요? 싸게 사서 비싸게 팔고, 의뢰 보수까지 챙기면 돈이 붙습니다.'],
    ['manuel', '그런데 요즘 카보베르데 앞바다에 모로코 해적이 설친답니다. 현상금이 걸렸다더군요.'],
    ['manuel', '빚을 빨리 갚으려면 그만한 일이 없지요. 카보베르데로 가 보시지요.'],
  ],

  c1_bounty: [
    ['deputy', '현상금을 노리고 온 배인가? 반갑네.'],
    ['deputy', '북동쪽 바다에 모로코 해적선 \'검은 초승달호\'가 숨어 있네. 보급선이 벌써 세 척이나 당했지.'],
    ['deputy', '격침하든 나포하든 상관없네. 현상금은 200 금화일세.'],
    ['manuel', '해적선은 대포가 셉니다. 수리를 마치고, 적을 배 옆쪽에 두고 싸우십시오.'],
    ['sys', '의뢰: 모로코 해적선 처치 (금색 화살표를 따라가세요)'],
  ],

  c1_boss_appear: [
    ['hamid', '포르투갈 배로군. 짐을 내려놓고 가면 목숨은 살려 주마!'],
    { choice:[
      { t:'현상금은 내가 받아 가겠다.', reply:[['hamid', '애송이가 말은 잘하는군. 포를 쏴라!']] },
      { t:'(말없이 포문을 연다)', reply:[['hamid', '흥, 싸우겠다는 거냐. 좋다!']] },
    ]},
  ],

  c1_boss_down: [
    ['narr', '검은 초승달호가 무너졌다.'],
    ['sys', '현상금 · +200 금화'],
    ['manuel', '해냈습니다, 도련님! 나으리가 보셨으면 기뻐하셨을 겁니다.'],
    ['manuel', '이제 리스본으로 돌아가 빚을 갚읍시다.'],
  ],

  c1_end: [
    ['rodrigo', '500 금화… 정확하군. 알메이다 가문의 빚은 이것으로 끝났다.'],
    ['rodrigo', '…한 가지 알려 주지. 왕실 기록에 알카세르 키비르 포로 명단이 있다.'],
    ['rodrigo', '거기 페르낭 드 알메이다의 이름이 있더군. 1584년에 몸값을 치르고 풀려났다고.'],
    ['hero', '그럼 편지가 사실이었어…'],
    ['rodrigo', '그 뒤 기록은 엘미나 요새에 있을 거다. 거기서 인도행 배를 탔다면 말이지.'],
    ['manuel', '엘미나라면 남쪽 황금 해안입니다. 진짜 항해는 이제부터입니다, 도련님.'],
    ['narr', '제1장 · 리스본의 아들 — 끝'],
    ['title', '제2장 · 폭풍의 곶'],
    ['manuel', '엘미나까지는 먼 길입니다. 수리를 마치고, 남는 짐칸엔 팔 물건을 실으시지요.'],
  ],

  // ===== 2장 · 폭풍의 곶 =====
  c2_elmina: [
    ['narr', '황금 해안의 상 조르즈 다 미나 요새. 흰 성벽 아래로 금을 실은 배들이 드나든다.'],
    ['diogo', '리스본에서 온 알메이다 가문? 세관에서 편지를 받았네. 기록을 찾아 두었지.'],
    ['diogo', '\'1585년 1월, 페르낭 드 알메이다. 인도행 산타 크루스호에 항해사로 승선.\''],
    ['hero', '아버지는 정말로 동방으로 가셨군요.'],
    ['diogo', '자네 부친은 이 요새에서 한 달을 머물렀네. 떠나며 \'아들이 오면 남쪽으로 보내라\' 했다더군.'],
    ['diogo', '마침 부탁이 있네. 루안다 총독에게 보낼 봉인된 금 상자를 실어다 주게. 수고비는 250 금화일세.'],
    ['sys', '의뢰: 봉인된 금 상자를 루안다로 (짐칸은 차지하지 않아요)'],
  ],

  c2_blom: [
    ['narr', '주황·흰색·파랑 깃발을 단 배 한 척이 다가와 나란히 선다.'],
    ['blom', '안녕하신가, 포르투갈 친구. 나는 암스테르담의 아드리안 블롬이오.'],
    ['blom', '엘미나에서 재미있는 소문을 들었소. 동방 끝 황금의 섬으로 가는 해도를 가진 젊은이가 있다던데.'],
    { choice:[
      { t:'그런 해도는 모르오.', reply:[['blom', '하하, 그렇다면 다행이고. 하지만 바다는 넓고 비밀은 짧소.']] },
      { t:'남의 일에 관심이 많군.', reply:[['blom', '상인이란 원래 그렇소. 돈 냄새가 나는 곳이면 어디든 가지.']] },
    ]},
    ['blom', '언젠가 동방에서 다시 만나겠지. 그때도 해도가 당신 손에 있을지 궁금하군.'],
    ['manuel', '네덜란드 놈들입니다. 요즘 우리 항로를 기웃거린다더니… 조심하셔야겠습니다.'],
  ],

  c2_luanda: [
    ['aide', '엘미나에서 온 금 상자로군요. 총독께서 기다리고 계셨습니다.'],
    ['sys', '금 상자 전달 · +250 금화'],
    ['aide', '인도로 가신다고요? 그렇다면 남쪽 끝 희망봉을 돌아야 합니다.'],
    ['aide', '뱃사람들은 그곳을 \'폭풍의 곶\'이라 부르지요. 바람이 서쪽으로 불어 배를 밀어냅니다.'],
    ['manuel', '돛과 선체를 단단히 손보고 가시지요. 거기선 번개도 떨어집니다.'],
  ],

  c2_storm_start: [
    ['narr', '하늘이 검게 변하고, 거센 바람이 뱃머리를 서쪽으로 밀어낸다.'],
    ['manuel', '폭풍의 곶입니다! 동쪽으로, 동경 28도를 넘을 때까지 버티십시오!'],
  ],

  c2_storm_done: [
    ['narr', '마침내 구름이 갈라지고, 따뜻한 인도양의 바람이 불어온다.'],
    ['manuel', '해냈습니다, 도련님! 폭풍의 곶을 넘었습니다!'],
    ['manuel', '나으리의 배도 이 바다를 지나가셨겠지요. 이제 북쪽 모잠비크로 가시지요.'],
  ],

  c2_priest: [
    ['narr', '모잠비크섬의 상 세바스티앙 요새. 작은 성당에서 늙은 신부가 기도를 올리고 있다.'],
    ['andre', '알메이다라고? …그 얼굴, 페르낭을 꼭 닮았구나.'],
    ['andre', '그가 맡긴 것이 있다. 하지만 그의 아들이라는 증표가 필요하네.'],
    { choice:[
      { t:'가문의 반지를 보여 준다.', reply:[['andre', '틀림없군. 이 문장… 페르낭이 끼던 바로 그 반지야.']] },
      { t:'아버지의 편지를 보여 준다.', reply:[['andre', '편지는 누구라도 훔칠 수 있지. …아, 손에 낀 그 반지. 그거면 됐네.']] },
    ]},
    ['andre', '자, 받게. 그가 15년 전에 맡기고 간 해도 조각일세.'],
    ['sys', '해도 조각 2를 얻었다.'],
    ['andre', '페르낭은 떠나며 말했지. \'다음 조각은 고아의 구자라트 상인 라주에게 있다\'고.'],
    ['hero', '고아… 인도로군요.'],
    ['andre', '조심하게. 요즘 네덜란드 배 한 척이 자네 부친에 대해 묻고 다녔다네.'],
    ['narr', '제2장 · 폭풍의 곶 — 끝'],
    ['title', '제3장 · 향신료의 바다'],
    ['sys', '3장은 다음 업데이트에서 열려요. 그동안 자유롭게 교역하고 배를 키우세요.'],
  ],
};

// ---------- 해도 조각 ----------
const PIECES = {
  1: { place:'리스본 집 다락', clue:'"동방의 끝, 황금의 섬"이라는 글씨와 해안선 일부' },
  2: { place:'모잠비크 요새', clue:'가장자리에 적힌 위도 숫자 "35"' },
  3: { place:'고아', clue:'길잡이 별자리 그림' },
  4: { place:'말라카 해협 난파선', clue:'일본 남쪽에서 북동쪽으로 흐르는 해류' },
  5: { place:'나가사키 앞바다', clue:'뒷면에 "마지막 조각은 탐라에"' },
  6: { place:'제주', clue:'섬의 정확한 위치' },
};

// ---------- 보스 ----------
const BOSSES = {
  moor: { nm:'검은 초승달호', lon:-22.5, lat:18.8, hull:240, crew:24, lvl:3, dmg:11, appear:'c1_boss_appear' },
};

// ---------- 진행 단계 ----------
// goal: 화면 위 목표 · target: 금색 화살표가 가리킬 곳 (port 또는 boss)
// onPort: 그 항구에 들어가면 · onBoss: 그 보스를 이기면 · action: 항구에 생기는 특별 버튼
const STEPS = {
  c1_intro: { chap:1, goal:'리스본에서 이야기가 시작돼요', target:{ port:'lisbon' },
    onPort:{ any:{ scene:'c1_intro', piece:1, next:'c1_madeira' } } },

  c1_madeira: { chap:1, goal:'마데이라에 입항하기', target:{ port:'madeira' },
    onPort:{ madeira:{ scene:'c1_madeira', next:'c1_sugar' } } },

  c1_sugar: { chap:1, goal:() => `설탕 12개를 리스본으로 (실은 설탕 ${cargoQ('sugar')}/12)`, target:{ port:'lisbon' },
    onPort:{ lisbon:{ when:() => cargoQ('sugar') >= 12, run:'deliverSugar', scene:'c1_sugar_done', next:'c1_capeverde' } } },

  c1_capeverde: { chap:1, goal:'카보베르데에 입항하기', target:{ port:'capeverde' },
    onPort:{ capeverde:{ scene:'c1_bounty', next:'c1_boss' } } },

  c1_boss: { chap:1, goal:'모로코 해적선 \'검은 초승달호\' 처치', target:{ boss:'moor' }, boss:'moor',
    onBoss:{ moor:{ run:'bounty', scene:'c1_boss_down', next:'c1_debt' } } },

  c1_debt: { chap:1, goal:() => `리스본 세관에 빚 500 금화 갚기 (보유 ${save.gold})`, target:{ port:'lisbon' },
    action:{ port:'lisbon', label:'📜 세관 · 빚 500 금화 갚기', when:() => save.gold >= 500, run:'payDebt', scene:'c1_end', next:'c2_elmina' } },

  c2_elmina: { chap:2, goal:'엘미나에 입항하기', target:{ port:'elmina' },
    onPort:{ elmina:{ scene:'c2_elmina', next:'c2_luanda' } } },

  c2_luanda: { chap:2, goal:'봉인된 금 상자를 루안다로', target:{ port:'luanda' },
    // 엘미나를 떠나 바다로 나가면 네덜란드 배가 나타남
    seaEvent:{ id:'blom1', when:sea => sea.distToPort('elmina') > 700, ship:'dutch', shipName:'블롬의 배', scene:'c2_blom' },
    onPort:{ luanda:{ run:'deliverChest', scene:'c2_luanda', next:'c2_cape' } } },

  c2_cape: { chap:2, goal:'희망봉을 돌아 동쪽 바다로 (폭풍 주의)', target:{ pt:{ lon:20, lat:-37, nm:'희망봉 앞바다' } },
    storm:{ zone:(lon, lat) => lat < -31 && lon > 11 && lon < 30, passLon:28, start:'c2_storm_start', scene:'c2_storm_done', next:'c2_mozambique' } },

  c2_mozambique: { chap:2, goal:'모잠비크에 입항하기', target:{ port:'mozambique' },
    onPort:{ mozambique:{ scene:'c2_priest', piece:2, next:'c3_wait' } } },

  c3_wait: { chap:3, goal:'3장 준비 중 · 고아로 가는 길을 미리 열어 두세요', target:{ port:'goa' } },
};

// 이야기 속 동작
const STORY_RUN = {
  startFunds(){ if(!save.story.funds){ save.story.funds = true; addGold(150); } },
  deliverSugar(){ removeCargo('sugar', 12); addGold(300); },
  bounty(){ addGold(200); },
  payDebt(){ addGold(-500); },
  deliverChest(){ addGold(250); },
};
