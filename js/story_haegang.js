// ================= 윤해강 이야기 (7장 + 엔딩) =================
// 조선 수군 윤해강. 1597년 칠천량 바다에서 일본군에 붙잡혀 사쓰마로 끌려갔다가, 류큐 여인 나비의 도움으로 나하까지 도망쳤다.
// 사쓰마 무사들에게 쫓기던 그는 월항 임씨 상단의 정크를 빌려 모는 대신, 상단의 바다 안에서만 다니며 다달이 금화를 바치기로 한다.
// 2장에서 몸값(금화 12500 + 쌀 68섬)을 치르고 독립하면, 그때부터 서쪽 바다와 세상 끝까지 간다.
// 실제 역사: 임진·정유왜란(1592~98)과 칠천량·노량 해전, 사쓰마로 끌려간 조선 사람들, 고아·마카오에서 팔려 간 조선 포로,
//            류큐의 중계 무역, 프랑스 앙리 4세의 낭트 칙령(1598), 보르도 포도주 무역
// 윤해강·나비·마르그리트·임 대인·진 집사·도윤은 지어낸 인물
//
// 빌린 정크 (save.rental):
//  · 배 바꾸기 · 공간 나누기 · 강화를 할 수 없음 (ui.js renderShop)
//  · 북위 0° 남쪽, 동경 100° 서쪽으로는 나갈 수 없음 (sea.js · fenced)
//  · 매달 1일 급료와 함께 상단에 금화 250을 바침 (economy.js)

if(save.hero === 'haegang') CHARS.hero = { nm:() => HERO(), look:'haegang', bg:'#3a4a5a' };
Object.assign(CHARS, {
  chen:     { nm:'임씨 상단 진 집사', look:'merchant', bg:'#5a4a2a' },
  linboss:  { nm:'임 대인',          look:'raju',     bg:'#6b3a2a', old:true },
  satsuma2: { nm:'사쓰마 추격대장',   look:'samurai',  bg:'#4a2a2a' },
  doyun:    { nm:'조선 소년 도윤',    look:'joseon',   bg:'#4a5a6b' },
  uncle:    { nm:'포도주 상인 뒤부아', look:'beret',    bg:'#6b2a3a', old:true },
  guildm:   { nm:'보르도 상인 조합장', look:'official', bg:'#4a3a5a', old:true },
});

const RENT_TRIBUTE = 250;              // 빌린 정크: 매달 1일 상단에 바치는 금화
const FREE_GOLD = 12500, FREE_RICE = 68; // 독립 값
const H7_GOLD = 250000;                // 7장: 대상단의 총수가 되는 데 필요한 금화

// 빌린 정크로는 상단의 바다(북위 0° 북쪽, 동경 100° 동쪽) 밖으로 못 나감
function fenced(x, y){
  if(!save.rental) return false;
  const [lon, lat] = toLonLat(x, y);
  return lat < 0 || lon < 100;
}

// 7장 조건: 모든 항구 · 이번 이야기의 모든 탐험지 발견 · 금화 25만
const H7 = {
  ports: () => PORTS.filter(p => save.found[p.id]).length,
  sites: () => SiteSet.list().filter(s => Explore.st(s.id).found).length,
  ok(){ return this.ports() >= PORTS.length && this.sites() >= SiteSet.list().length && save.gold >= H7_GOLD; },
  text(){ return `항구 ${this.ports()}/${PORTS.length} · 탐험지 ${this.sites()}/${SiteSet.list().length} · 금화 ${save.gold.toLocaleString()}/${H7_GOLD.toLocaleString()}`; },
};

Object.assign(SCENES, {
  // ===== 1장 · 나하의 계약 =====
  h1_intro: [
    ['title', '제1장 · 나하의 계약'],
    ['narr', '1600년 봄, 류큐 나하. 붉은 기와 지붕 사이로 명나라와 일본, 시암의 배들이 드나든다.'],
    ['narr', '윤해강. 3년 전 칠천량 바다에서 조선 수군이 무너지던 날, 일본군에 붙잡혀 사쓰마로 끌려갔다.'],
    ['narr', '지난겨울, 사쓰마의 포구에서 류큐 배의 여인이 그를 짐 사이에 숨겨 바다를 건너 주었다.'],
    ['nabi', '해강 씨, 큰일이에요. 사쓰마 무사들이 나하까지 쫓아왔어요. 조선 도망자를 찾는대요.'],
    ['hero', '나비, 이번엔 당신까지 위험해지오. 나는 바다로 나가야겠소.'],
    ['narr', '그때 비단옷을 입은 사내가 창고 문을 열고 들어온다.'],
    ['chen', '월항 임씨 상단의 진이라 하오. 조선 수군이었다고? 바다를 아는 사람이 필요하던 참이오.'],
    ['chen', '상단의 낡은 정크 한 척을 빌려주겠소. 사쓰마 놈들도 임씨 상단 깃발 단 배는 함부로 못 건드리지.'],
    ['chen', '조건은 셋이오. 하나, 우리 상단의 바다(북위 0도 북쪽, 동경 100도 동쪽)를 벗어나지 말 것.'],
    ['chen', '둘, 매달 초하루마다 금화 250닢을 상단에 바칠 것. 셋, 배는 상단 것이니 고치는 것 말고는 손대지 말 것.'],
    ['nabi', '…해강 씨, 다른 길은 없어요. 나도 같이 갈게요. 우리 아버지 배를 몰던 솜씨가 있어요.'],
    ['hero', '좋소. 그 대신 언젠가 이 배의 값을 치르고 자유로워지겠소.'],
    ['chen', '하하, 임 대인께 직접 말씀드리시오. 금화 12500닢과 쌀 68섬이면 놓아줄지도 모르지.'],
    { run:'startFundsH' },
    ['sys', '임씨 상단의 정크를 빌렸어요. 금화 750닢으로 시작해요.'],
    ['sys', '빌린 정크는 배 바꾸기 · 공간 나누기 · 강화를 할 수 없고, 북위 0° 남쪽 · 동경 100° 서쪽으로 갈 수 없어요. 매달 1일 상단에 금화 250을 바쳐요.'],
    ['chen', '첫 일이오. 류큐 유황 20개를 월항의 임 대인께 가져가시오. 명나라에선 화약 재료라 값이 좋지.'],
  ],
  h1_yuegang: [
    ['narr', '월항. 명나라가 민간 무역을 허락한 단 하나의 항구. 임씨 상단 깃발이 부두마다 펄럭인다.'],
    ['linboss', '네가 조선 수군이라는 그 사내로구나. 유황은 잘 받았다.'],
    ['sys', '유황 20개를 넘기고 금화 300닢을 받았다.'],
    ['linboss', '독립하고 싶다고? 금화 12500닢과 쌀 68섬. 우리 상단 선원 68명의 집에 한 해 먹을 쌀이다. 그것이면 그 배는 네 것이다.'],
    ['linboss', '그런데 사쓰마 배 한 척이 대만 북쪽 바다에서 우리 상단 배를 뒤지고 다닌다. 너를 찾는 거겠지. 네 손으로 쫓아내라.'],
  ],
  h1_satsuma_appear: [
    ['narr', '둥근 문장의 돛을 단 사쓰마 배가 다가온다.'],
    ['satsuma2', '찾았다, 조선 놈! 순순히 돌아가면 목숨은 살려 주마!'],
    ['hero', '나는 칠천량에서 한 번 졌소. 다시는 지지 않소!'],
  ],
  h1_satsuma_down: [
    ['narr', '사쓰마 배가 기울며 북쪽으로 달아난다.'],
    ['sys', '임 대인이 약속한 상금 금화 250닢을 받았다.'],
    ['nabi', '해냈어요! 이제 나하로 돌아가요. 우리 어머니가 기다려요.'],
  ],
  h1_end: [
    ['narr', '나하. 나비의 집 마당에서 저녁 바다가 붉게 물든다.'],
    ['hero', '나비, 칠천량에서 함께 싸우던 동료들은 아무도 돌아오지 못했소. 제사 한 번 지내 주지 못했지.'],
    ['nabi', '류큐에도 바다에서 죽은 사람들을 위로하는 노로(신녀)가 있어요. 금화 100닢이면 정성껏 빌어 줄 거예요.'],
    { choice:[
      { t:'금화 100닢으로 동료들의 넋을 위로한다', reply:[{ run:() => {
        if(save.gold < 100) return [['sys', '금화가 모자라다.'], ['hero', '…언젠가 꼭 하겠소.']];
        addGold(-100); save.story.flags.memorial = true; persist();
        return [['narr', '그날 밤, 노로의 노래가 바다 위로 퍼졌다. 해강은 북쪽을 향해 오래도록 절을 올렸다.'], ['sys', '금화 -100']];
      } }] },
      { t:'지금은 살아남는 게 먼저다', reply:[['nabi', '…그래요. 살아서 돌아가는 게 그분들도 바라는 일일 거예요.']] },
    ]},
    ['narr', '제1장 · 나하의 계약 — 끝'],
    ['title', '제2장 · 자유의 값'],
    ['nabi', '금화 12500닢과 쌀 68섬… 쌀은 시암의 아유타야에서 싸게 살 수 있어요. 열심히 벌어 봐요.'],
  ],

  // ===== 2장 · 자유의 값 =====
  h2_wokou_appear: [
    ['narr', '대만 해협. 검은 돛의 왜구 배가 상단 깃발을 보고 달려든다.'],
    ['nabi', '왜구예요! 임씨 상단 배를 노리는 놈들이에요!'],
  ],
  h2_wokou_down: [
    ['narr', '왜구 배가 연기를 뿜으며 가라앉는다.'],
    ['sys', '상단이 고마움의 표시로 금화 400닢을 보냈다.'],
    ['nabi', '이제 돈과 쌀만 모으면 돼요. 월항의 임 대인께 가요.'],
  ],
  h2_free: [
    ['narr', '월항 임씨 상단. 임 대인이 금화 상자와 쌀가마를 하나하나 세어 본다.'],
    ['linboss', '…12500닢. 쌀 68섬. 정말로 모아 왔구나.'],
    ['linboss', '약속은 약속이다. 그 정크는 이제 네 배다. 어디로 가든 누구 바다를 지나든, 이제 우리 상단과는 상관없다.'],
    ['sys', '독립했다! 정크의 주인이 되었어요. 상납금이 없어지고, 어느 바다로든 갈 수 있어요. 배 바꾸기 · 공간 나누기 · 강화도 할 수 있어요.'],
    ['linboss', '한 가지만 말해 주마. 남쪽 말라카에 가면 서양 배들이 가득하다. 그 너머 세상은 우리도 모르지.'],
    ['nabi', '해강 씨, 우리 이제 정말 자유예요!'],
    ['hero', '…나비, 조선으로 가는 바닷길은 아직 일본이 막고 있소. 그 전에 저 서양 사람들이 어디서 오는지 보고 싶소.'],
    ['narr', '제2장 · 자유의 값 — 끝'],
    ['title', '제3장 · 서쪽을 찾아서'],
    ['nabi', '서양을 찾아가 봐요! 먼저 남쪽 말라카로 가요.'],
  ],

  // ===== 3장 · 서쪽을 찾아서 =====
  h3_malacca: [
    ['narr', '말라카. 포르투갈 요새 아래 수십 나라의 배가 닻을 내리고 있다.'],
    ['narr', '부두에서 챙 넓은 모자를 쓴 스페인 여인이 해강의 정크를 신기하게 바라본다.'],
    ['emilia', '정크선에 조선 사람이라니! 나는 에밀리아나, 스페인 하바나에서 왔어요. 아버지의 지도를 찾아 세상을 돌고 있어요.'],
    ['hero', '하바나? 처음 듣는 곳이오.'],
    ['emilia', '이 바다 반대편, 서쪽 끝 너머에 있는 신대륙이에요. 서양은 이 해협을 지나 인도, 아프리카를 돌아야 나와요.'],
    ['emilia', '지도 한 장 줄게요. 고아까지 가는 바닷길이에요. 언젠가 당신 바다 이야기도 들려줘요.'],
    ['nabi', '서쪽으로 가는 길이 생겼어요! 인도 고아로 가 봐요.'],
  ],
  h3_goa: [
    ['narr', '고아. 성당 종소리 아래 노예 시장이 열려 있다. 사람들 사이에 낯익은 옷차림이 보인다.'],
    ['narr', '조선 아이다. 전쟁 때 일본에 끌려갔다가 포르투갈 상인에게 팔려 온 소년.'],
    ['doyun', '…조선 말이에요? 아저씨 조선 사람이에요? 나는 도윤이에요. 경상도 진주에서 왔어요.'],
    ['hero', '…진주.'],
    ['narr', '포르투갈 상인이 소년의 몸값으로 금화 500닢을 부른다.'],
    { choice:[
      { t:'금화 500닢을 내고 도윤을 풀어 준다', reply:[{ run:() => {
        if(save.gold < 500) return [['sys', '금화가 모자라다.'], ['hero', '…미안하다, 도윤아. 꼭 다시 오마.']];
        addGold(-500); save.story.flags.doyun = true; persist();
        return [['doyun', '…고맙습니다, 아저씨!'], ['narr', '도윤은 고아의 성당 학교에 맡겨졌다. 해강은 다달이 학비를 보내기로 약속했다.'], ['sys', '금화 -500']];
      } }] },
      { t:'지금은 돈이 없다', reply:[['hero', '(…미안하다. 조선 바다를 되찾기 전에는 아무것도 할 수 없구나.)']] },
    ]},
    ['nabi', '해강 씨… 서양에 가면 이런 일이 없는 세상도 있을까요?'],
    ['hero', '가 보면 알겠지. 더 서쪽으로 가 봅시다. 아라비아의 아덴까지.'],
    ['narr', '제3장 · 서쪽을 찾아서 — 끝'],
    ['title', '제4장 · 생말로의 여인'],
  ],

  // ===== 4장 · 생말로의 여인 =====
  h4_aden: [
    ['narr', '아덴. 화산 바위에 둘러싸인 항구. 오스만 관리들이 부두를 지킨다.'],
    ['narr', '감옥 앞에 사람들이 모여 있다. 남자 옷을 입은 금발의 젊은 여인이 묶여 있다.'],
    ['marguerite', '거기 동양 선장님! 나 좀 꺼내 줘요! 여자가 남자 옷 입었다고 첩자래요!'],
    ['marguerite', '마르그리트예요. 프랑스 생말로에서 왔어요. 동쪽 끝 조선이라는 나라의 바다 지도를 찾고 있었어요.'],
    ['hero', '조선…? 나는 조선 사람이오.'],
    ['marguerite', '정말요?! 하늘이 도왔네요! 벌금 1000닢만 내 주면, 평생 선장님 배에서 일할게요. 장사라면 자신 있어요.'],
  ],
  h4_hire: [
    ['narr', '오스만 관리에게 금화 1000닢을 건네자 마르그리트의 손목이 풀린다.'],
    ['marguerite', '고마워요, 선장님! 이제 내가 갚을 차례예요.'],
    ['sys', '마르그리트가 동료가 되었다. (주계장 자리에 앉히면 사고팔기가 좋아져요)'],
    ['marguerite', '선장님, 서양을 보고 싶다고 했죠? 아프리카 끝 희망봉을 돌면 포르투갈, 스페인, 그리고 우리 프랑스가 있어요.'],
    ['marguerite', '보르도에 우리 외삼촌이 포도주 상회를 해요. 거기 가면 서양 상인들이 어떻게 장사하는지 다 볼 수 있어요.'],
    ['nabi', '세상 끝까지 가는 거네요…!'],
    ['narr', '제4장 · 생말로의 여인 — 끝'],
    ['title', '제5장 · 희망봉과 이베리아'],
    ['marguerite', '남쪽으로, 희망봉을 돌아요. 폭풍이 무서운 곳이니 단단히 준비해요.'],
  ],

  // ===== 5장 · 희망봉과 이베리아 =====
  h5_storm_start: [
    ['narr', '하늘이 검게 변하고, 거센 바람이 뱃머리를 동쪽으로 밀어낸다.'],
    ['nabi', '폭풍의 곶이에요! 서쪽으로, 동경 15도를 넘을 때까지 버텨요!'],
  ],
  h5_storm_done: [
    ['narr', '마침내 구름이 갈라지고, 차가운 대서양의 바람이 분다.'],
    ['nabi', '해냈어요! 정크로 희망봉을 넘은 사람은 우리가 처음일 거예요!'],
    ['marguerite', '이제 북쪽으로 쭉, 포르투갈의 리스본까지 가요.'],
  ],
  h5_lisbon: [
    ['narr', '리스본. 테주강 어귀에 거대한 수도원과 탑이 서 있다. 사람들이 정크선을 구경하러 몰려든다.'],
    ['joao', '저 배는… 명나라 정크 아니오? 리스본에서 저런 배는 처음 보오. 나는 주앙 드 알메이다요.'],
    ['hero', '조선의 윤해강이오. 동쪽 끝에서 바다를 따라 여기까지 왔소.'],
    ['joao', '조선이라… 내 배의 안토니오가 늘 그리워하는 나라군. 언젠가 그 바다에서 다시 봅시다.'],
    ['marguerite', '다음은 스페인 세비야예요. 서양에서 은이 제일 많이 모이는 곳이에요.'],
  ],
  h5_seville: [
    ['narr', '세비야. 신대륙에서 온 은 함대가 과달키비르강을 가득 메우고 있다.'],
    ['emilia', '해강! 정말로 여기까지 왔군요! 말라카에서 그 정크를 본 게 엊그제 같은데.'],
    ['emilia', '신대륙은 대서양 건너 서쪽에 있어요. 거기서 은과 담배와 설탕이 와요. 꼭 한번 가 봐요.'],
    ['marguerite', '그 전에 보르도! 외삼촌이 기다려요.'],
    ['narr', '제5장 · 희망봉과 이베리아 — 끝'],
    ['title', '제6장 · 대서양의 상인들'],
  ],

  // ===== 6장 · 대서양의 상인들 =====
  h6_bordeaux: [
    ['narr', '보르도. 지롱드강을 따라 포도주 통을 실은 배들이 줄지어 떠난다.'],
    ['uncle', '마르그리트! 이 녀석, 살아 있었구나! 그리고 이분이 동쪽에서 온 선장이고?'],
    ['uncle', '보르도 상인 조합은 돈과 배와 신용만 있으면 누구든 받아 주오. 세상 모든 항구를 아는 상인이라면 더 말할 것도 없지.'],
    ['marguerite', '선장님, 여기서 큰 상단을 세워요. 동쪽 바다와 서쪽 바다를 다 아는 상단은 세상에 하나도 없어요!'],
    ['hero', '…상단이라. 임씨 상단의 빌린 배로 시작했는데, 내 상단이라니.'],
    ['uncle', '먼저 북쪽 암스테르담에 가 보시오. 요즘 그곳 상인들이 동인도로 가는 큰 회사를 만든다더군.'],
  ],
  h6_amsterdam: [
    ['narr', '암스테르담. 운하마다 돛대가 숲처럼 서 있다.'],
    ['blom', '정크선이 암스테르담에? 하하, 별일이군. 나는 아드리안 블롬, 동인도를 다녀온 상인이오.'],
    ['blom', '이 도시 상인들은 돈을 모아 하나의 회사를 만들고 있소. 수백 명이 배 한 척의 몫을 나눠 갖는 거요.'],
    ['hero', '여럿이 돈을 모아 배를 띄운다… 조선에는 없는 방식이오.'],
    ['blom', '바다는 이제 회사들의 것이 될 거요. 당신도 상단을 만든다면, 세상의 모든 항구를 알아야 할 거요.'],
    ['marguerite', '대서양 건너 신대륙도 봐야죠! 하바나로 가요.'],
  ],
  h6_havana: [
    ['narr', '하바나. 카리브해의 열쇠. 은 함대가 모이는 항구다.'],
    ['emilia', '해강! 신대륙까지 오다니! 이제 당신은 세상을 거의 다 돈 거예요.'],
    ['emilia', '내 아버지의 책에는 세상 바다의 전설이 적혀 있어요. 당신 이야기도 꼭 넣을게요. 동쪽 끝 바다의 정크선 선장.'],
    ['nabi', '해강 씨, 우리 진짜 세상 끝까지 왔어요.'],
    ['marguerite', '이제 남은 건 하나예요. 세상 모든 항구와 탐험지를 알고, 금화 25만 닢을 모아서 보르도 조합에 들어가는 것!'],
    ['narr', '제6장 · 대서양의 상인들 — 끝'],
    ['title', '제7장 · 보르도의 대상단'],
    { run:() => [['sys', `대상단의 총수가 되려면: ${H7.text()}`]] },
  ],

  // ===== 7장 · 보르도의 대상단 =====
  h7_ready: [
    ['narr', '장부를 펼친 마르그리트가 숫자를 몇 번이고 다시 센다.'],
    ['marguerite', '세상 모든 항구, 모든 탐험지… 그리고 금화 25만 닢. 선장님, 다 됐어요!'],
    ['nabi', '보르도로 가요!'],
  ],
  h7_bordeaux: [
    ['narr', '보르도 상인 조합 회관. 세상의 바다를 그린 커다란 지도 아래 상인들이 모여 있다.'],
    ['guildm', '동쪽 끝 바다에서 온 선장, 윤해강. 세상 모든 항구를 다니고, 금화 25만 닢을 모았다고?'],
    ['guildm', '이 조합의 상단들을 하나로 묶을 사람이 필요했소. 당신이 그 대상단의 총수가 되어 주시오.'],
    ['emilia', '(구석에서 손을 흔든다) 해강! 약속대로 아버지의 책에 당신 이야기를 넣었어요!'],
    ['narr', '상인들이 박수를 친다. 정크선 한 척을 빌려 시작한 조선 수군이, 서양 바다의 대상단 총수가 되었다.'],
    ['nabi', '해강 씨… 이제 어떻게 할 거예요?'],
    { choice:[
      { t:'보르도에 남아 대상단을 세계 최고로 키운다', reply:[{ run:() => { save.story.flags.ending = 'west'; persist(); return []; } }] },
      { t:'대상단의 깃발을 들고 조선 바다로 돌아간다', reply:[{ run:() => { save.story.flags.ending = 'home'; persist(); return []; } }] },
    ]},
  ],
});

Object.assign(BOSSES, {
  hsatsuma: { nm:'사쓰마 추격선', lon:122.6, lat:26.6, hull:220, crew:22, lvl:3, dmg:10, appear:'h1_satsuma_appear' },
  hwokou:   { nm:'대만 해협의 왜구 배', lon:119.6, lat:23.2, hull:330, crew:30, lvl:5, dmg:12, appear:'h2_wokou_appear' },
});

Object.assign(STEPS, {
  h1_intro: { chap:1, goal:'류큐 나하에서 이야기가 시작돼요', target:{ port:'ryukyu' },
    onPort:{ any:{ scene:'h1_intro', next:'h1_sulfur' } } },
  h1_sulfur: { chap:1, goal:() => `유황 20개를 월항의 임 대인에게 (${need('sulfur', 20)})`,
    target:() => ({ port: cargoQ('sulfur') >= 20 ? 'yuegang' : 'ryukyu' }),
    onPort:{ yuegang:{ when:() => cargoQ('sulfur') >= 20, run:'deliverSulfur', scene:'h1_yuegang', next:'h1_satsuma' } } },
  h1_satsuma: { chap:1, goal:'대만 북쪽 바다의 사쓰마 추격선 물리치기', target:{ boss:'hsatsuma' }, boss:'hsatsuma',
    onBoss:{ hsatsuma:{ run:'bountyH', scene:'h1_satsuma_down', next:'h1_back' } } },
  h1_back: { chap:1, goal:'류큐 나하로 돌아가기', target:{ port:'ryukyu' },
    onPort:{ ryukyu:{ scene:'h1_end', next:'h2_wokou' } } },

  h2_wokou: { chap:2, goal:'대만 해협의 왜구 배 물리치기', target:{ boss:'hwokou' }, boss:'hwokou',
    onBoss:{ hwokou:{ run:'wokouH', scene:'h2_wokou_down', next:'h2_free' } } },
  h2_free: { chap:2, goal:() => `독립 값 모으기 · 금화 ${Math.min(save.gold, FREE_GOLD).toLocaleString()}/${FREE_GOLD.toLocaleString()} · 쌀 ${cargoQ('rice')}/${FREE_RICE}`,
    target:() => ({ port: cargoQ('rice') >= FREE_RICE ? 'yuegang' : 'ayutthaya' }),
    action:{ port:'yuegang', label:`⚓ 임 대인 · 독립하기 (금화 ${FREE_GOLD} + 쌀 ${FREE_RICE})`, when:() => save.gold >= FREE_GOLD && cargoQ('rice') >= FREE_RICE, run:'buyFreedom', scene:'h2_free', next:'h3_malacca' } },

  h3_malacca: { chap:3, goal:'말라카에 입항하기', target:{ port:'malacca' },
    onPort:{ malacca:{ scene:'h3_malacca', next:'h3_goa' } } },
  h3_goa: { chap:3, goal:'인도 고아에 입항하기', target:{ port:'goa' },
    onPort:{ goa:{ scene:'h3_goa', next:'h4_aden' } } },

  h4_aden: { chap:4, goal:'아라비아의 아덴에 입항하기', target:{ port:'aden' },
    onPort:{ aden:{ scene:'h4_aden', next:'h4_hire' } } },
  h4_hire: { chap:4, goal:() => `마르그리트의 벌금 금화 1000 내고 고용하기 (보유 ${save.gold})`, target:{ port:'aden' },
    action:{ port:'aden', label:'🗝 마르그리트 고용 · 벌금 금화 1000', when:() => save.gold >= 1000, run:'hireMarguerite', scene:'h4_hire', next:'h5_cape' } },

  h5_cape: { chap:5, goal:'희망봉을 돌아 대서양으로 (폭풍 주의)', target:{ pt:{ lon:20, lat:-37, nm:'희망봉 앞바다' } },
    // 서쪽으로 도는 길: 폭풍이 동쪽으로 밀어냄 · 동경 15°보다 서쪽까지 버티면 통과
    storm:{ west:true, zone:(lon, lat) => lat < -31 && lon > 11 && lon < 30, passLon:15, start:'h5_storm_start', scene:'h5_storm_done', next:'h5_lisbon' } },
  h5_lisbon: { chap:5, goal:'포르투갈 리스본에 입항하기', target:{ port:'lisbon' },
    onPort:{ lisbon:{ scene:'h5_lisbon', next:'h5_seville' } } },
  h5_seville: { chap:5, goal:'스페인 세비야에 입항하기', target:{ port:'seville' },
    onPort:{ seville:{ scene:'h5_seville', next:'h6_bordeaux' } } },

  h6_bordeaux: { chap:6, goal:'프랑스 보르도에 입항하기', target:{ port:'bordeaux' },
    onPort:{ bordeaux:{ scene:'h6_bordeaux', next:'h6_amsterdam' } } },
  h6_amsterdam: { chap:6, goal:'네덜란드 암스테르담에 입항하기', target:{ port:'amsterdam' },
    onPort:{ amsterdam:{ scene:'h6_amsterdam', next:'h6_havana' } } },
  h6_havana: { chap:6, goal:'대서양 건너 신대륙 하바나로', target:{ port:'havana' },
    onPort:{ havana:{ scene:'h6_havana', next:'h7_goal' } } },

  h7_goal: { chap:7, goal:() => `대상단의 조건 · ${H7.text()} · 다 되면 아무 항구에나 들르기`, target:null,
    onPort:{ any:{ when:() => H7.ok(), scene:'h7_ready', next:'h7_bordeaux' } } },
  h7_bordeaux: { chap:7, goal:'보르도 상인 조합으로', target:{ port:'bordeaux' },
    onPort:{ bordeaux:{ scene:'h7_bordeaux', next:'h_end', after:'ending' } } },

  h_end:  { chap:7, goal:'엔딩', target:null, ending:true },
  h_free: { chap:'자유 항해', goal:'엔딩 뒤에도 바다는 이어져요', target:null },
});

Object.assign(STORY_RUN, {
  startFundsH(){ if(!save.story.funds){ save.story.funds = true; addGold(750); } save.rental = true; persist(); },
  deliverSulfur(){ removeCargo('sulfur', 20); addGold(300); },
  bountyH(){ addGold(250); },
  wokouH(){ addGold(400); },
  buyFreedom(){ addGold(-FREE_GOLD); removeCargo('rice', FREE_RICE); save.rental = false; save.story.flags.free = true; persist(); },
  hireMarguerite(){ addGold(-1000); },
});
