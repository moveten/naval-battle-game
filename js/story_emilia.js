// ================= 에밀리아나 이야기 (7장 + 엔딩) =================
// 스페인 하바나의 탐험가 에밀리아나 벨레스. 아버지 디에고는 세비야 '카사 데 콘트라타시온'의 우주지학자(지도 만드는 사람)였다.
// 아버지는 세상의 전설 스무 가지를 '놀라운 바다의 책'에 모았지만, 왕실이 책을 빼앗으려 하자 보물지도를 세상 곳곳에 흩어 숨겼다.
// 에밀리아나는 남은 지도 한 장으로 시작해, 전설 다섯 가지를 모아 아버지 책이 처음 시작된 마요르카로 간다.
// 실제 역사: 카사 데 콘트라타시온(1503)과 비밀 지도 '파드론 레알', 펠리페 2세의 '지리 보고서'(1577~86, 원주민 화가들이 지도를 그림),
//            마요르카의 크레스케스 집안과 카탈루냐 지도(1375), 마닐라 갤리온 무역, 사쓰마의 류큐 압박(1609년 침공)
// 에밀리아나·디에고·라몬·미겔·아라나·로페·크레스케스 노인, 윤해강·나비·마르그리트는 지어낸 인물
//
// 보물지도 규칙 (에밀리아나만):
//  · 시작할 때 항구 잡화점에 놓인 보물지도 가운데 하나를 무작위로 가지고 시작 (startMap)
//  · 남은 잡화점 지도는 처음엔 팔지 않음 (mapLock) · 3·4·6장에서 하나씩 소식을 들으면 그 지도부터 팔기 시작 (mapOpen)
//  · 지도가 놓인 항구는 패배 뒤 다시 놓일 때 바뀔 수 있어서, 소식을 들을 때 그 순간의 자리를 알려 줌
//  · 탐험지에 숨은 지도는 처음부터 찾을 수 있음

if(save.hero === 'emilia') CHARS.hero = { nm:() => HERO(), look:'emilia', bg:'#8a3a4a' };
Object.assign(CHARS, {
  emilia:     { nm:'에밀리아나 벨레스', look:'emilia',     bg:'#8a3a4a' },
  ramon:      { nm:'라몬',             look:'beret',      bg:'#4a5a3a', old:true },
  miguel:     { nm:'미겔 토나티우',     look:'nahua',      bg:'#2f6b6b' },
  diego:      { nm:'디에고의 글',       look:'beret',      bg:'#7a6440', old:true },
  sjcap:      { nm:'엘 모로 수비대장',  look:'officer',    bg:'#4a4a5a' },
  blackwell:  { nm:'블랙웰 선장',       look:'hero',       bg:'#6b2a2a' },
  arana:      { nm:'우주지학자 아라나', look:'official',   bg:'#5a2a2a' },
  felipe:     { nm:'문서고지기 펠리페', look:'priest',     bg:'#4a4a3a', old:true },
  alonso:     { nm:'알론소 신부',       look:'priest',     bg:'#2e3a4a' },
  factorm:    { nm:'마닐라 상무관',     look:'merchant',   bg:'#5a4a3a' },
  lope:       { nm:'지도 사냥꾼 로페',  look:'official',   bg:'#3a2a2a' },
  kobayashi:  { nm:'사쓰마 무사',       look:'samurai',    bg:'#4a2a2a' },
  cresques:   { nm:'크레스케스 노인',   look:'beret',      bg:'#5a4a6b', old:true },
  // 4번째 주인공 일행 (에밀리아나 이야기에서는 적이 아님)
  haegang:    { nm:'윤해강',           look:'haegang',    bg:'#3a4a5a' },
  nabi:       { nm:'나비',             look:'nabi',       bg:'#2f5a7a' },
  marguerite: { nm:'마르그리트',        look:'marguerite', bg:'#4a3a6b' },
});

// ---------- 지도 소식 (에밀리아나) ----------
const EmMaps = {
  // 전설 아이템: 가방 + 장착한 것
  legends(){ const eq = Object.values(save.eq || {}); return Object.keys(ITEMS).filter(id => ITEMS[id].g === 'l' && (Items.count(id) > 0 || eq.includes(id))); },
  // 시작: 잡화점에 놓인 지도 가운데 하나를 가지고 시작 · 나머지 잡화점 지도는 잠금
  start(){
    const f = save.story;
    if(f.startMap !== undefined) return;
    const shop = Maps.ids().filter(id => Maps.portOf(id));
    const id = shop.length ? shop[Math.floor(Math.random() * shop.length)] : null;
    f.startMap = id; f.mapLock = shop.filter(x => x !== id); f.mapOpen = [];
    if(id){ Items.add(id); Explore.gotMap(id); }
    persist();
  },
  locked(id){ const f = save.story; return save.hero === 'emilia' && (f.mapLock || []).includes(id) && !(f.mapOpen || []).includes(id); },
  // 소식 하나: 아직 잠긴 지도 하나를 열고, 지금 놓인 곳을 알려 줌
  info(who){
    const f = save.story; f.mapOpen = f.mapOpen || [];
    const id = (f.mapLock || []).find(x => !f.mapOpen.includes(x) && !Items.count(x) && !(save.mapsGot || {})[x]);
    if(!id){ f.infoN = (f.infoN || 0) + 1; persist(); return [[who, '…이 줄은 이미 우리가 찾은 지도를 가리키는군요. 아버님 책의 다른 줄은 다 지워져 있어요.']]; }
    f.mapOpen.push(id); f.infoN = (f.infoN || 0) + 1; persist();
    const nm = ITEMS[id].nm, port = Maps.portOf(id), site = (save.mapPlace[id] || {}).site;
    const where = port ? `${portName(port)} 잡화점` : site ? `${(SITES.find(s => s.id === site) || {}).nm || '어느 탐험지'} 근처` : '어딘가';
    return [
      [who, `아버님 책의 한 줄이 풀렸어요. "${nm}"… ${where}에 맡겨 두셨다고 적혀 있어요.`],
      ['sys', `지도 소식 ${f.infoN}/3 · ${nm}${josa(nm, '은', '는')} ${where}에 있어요${port ? ' (이제 그 잡화점에서 팔아요)' : ''}`],
    ];
  },
  // 지도책 화면 (해도 조각 대신)
  list(){
    const f = save.story, out = [];
    // 검토한 지도는 측량사가 읽어 준 대략적인 좌표도 적음 (items.js reviewMap · save.mapGuess)
    const at = id => { const q = (save.mapGuess || {})[id]; if(!q) return ''; const la = q.lat === 0 ? '적도' : `${q.lat > 0 ? '북위' : '남위'} ${Math.abs(q.lat)}°`; return ` · 검토: ${la}, ${q.lon >= 0 ? '동경' : '서경'} ${Math.abs(q.lon)}°`; };
    if(f.startMap) out.push({ t:'처음 지도', nm:ITEMS[f.startMap].nm, where:`처음부터 가지고 있던 지도${at(f.startMap)}` });
    for(const id of f.mapOpen || []){
      const port = Maps.portOf(id), got = Items.count(id) || (save.mapsGot || {})[id];
      out.push({ t:'지도 소식', nm:ITEMS[id].nm, where: got ? `손에 넣었어요${at(id)}` : port ? `${portName(port)} 잡화점` : '탐험지 어딘가' });
    }
    return out;
  },
};

Object.assign(SCENES, {
  // ===== 1장 · 하바나의 딸 =====
  e1_intro: [
    ['title', '제1장 · 하바나의 딸'],
    ['narr', '1600년 봄, 쿠바 하바나. 은 함대가 떠난 항구는 조용하다.'],
    ['narr', '지난겨울 아버지 디에고 벨레스가 세상을 떠났다. 세비야 카사 데 콘트라타시온에서 스무 해 동안 지도를 그린 우주지학자였다.'],
    ['narr', '유품 상자 안에는 빛바랜 편지 한 통과, 알 수 없는 그림이 가득한 지도 한 장이 들어 있었다.'],
    ['diego', '에밀리아나에게. 나는 평생 세상 바다의 전설 스무 가지를 모아 「놀라운 바다의 책」을 썼다.'],
    ['diego', '그런데 왕실은 그 책을 비밀 금고에 가두려 했다. 그래서 나는 지도들을 세상 곳곳의 믿을 만한 가게와 땅에 흩어 숨겼다.'],
    ['diego', '전설 다섯 가지만 모아도 책은 다시 살아난다. 그것들을 내 책이 처음 시작된 마요르카로 가져가 다오.'],
    { run:() => { EmMaps.start(); const id = save.story.startMap; return id ? [['sys', `보물지도 「${ITEMS[id].nm}」${josa(ITEMS[id].nm, '을', '를')} 얻었다.`]] : []; } },
    ['ramon', '아가씨, 나리의 배는 준비됐습니다. 작은 바르카지만, 이 바스크 늙은이가 키를 잡으면 어디든 갑니다.'],
    ['hero', '라몬, 이 지도 좀 봐. 무슨 뜻인지 하나도 모르겠어.'],
    ['ramon', '…별과 해안선은 알아보겠는데, 이 그림 글자는 처음 봅니다. 저는 키잡이지 지도쟁이가 아니라서요.'],
    ['ramon', '나리께서 누에바 에스파냐에서 원주민 화가와 함께 지도를 그리셨다는 이야기를 들었습니다. 그 사람이라면 읽을 수 있을지도요.'],
    ['hero', '그럼 베라크루스로 가야겠네. 그 전에 항해 밑천부터 마련하자.'],
    ['narr', '부두의 담배 상인이 산후안 요새 수비대에 담배를 보내 줄 배를 찾고 있다.'],
    { run:'startFunds' },
    ['sys', '금화 150닢으로 시작해요. 하바나에서 담배 10개를 사서 산후안으로 가세요.'],
    ['sys', '보물지도는 ⚓ 배 → 장비 · 물건에서 [검토]를 누르면 측량사가 읽어 줘요. 측량 능력이 높을수록 정확해요.'],
  ],
  e1_sanjuan: [
    ['narr', '푸에르토리코 산후안. 엘 모로 요새의 성벽이 바다를 내려다본다.'],
    ['sjcap', '담배라니, 살았군! 2년 전 잉글랜드 놈들이 이 성을 빼앗았을 때 병사들 담배까지 털어 갔지.'],
    ['sys', '담배 10개를 넘기고 금화 250닢을 받았다.'],
    ['sjcap', '조심하게. 요즘 플로리다 해협에 잉글랜드 사략선 \'붉은 장미호\'가 돌아다니네. 함대에서 처진 배를 노리지.'],
    ['sjcap', '그놈을 잡아 오면 왕실 현상금을 주겠네.'],
  ],
  e1_privateer_appear: [
    ['narr', '바하마 모래톱 너머에서 붉은 장미 깃발이 다가온다.'],
    ['blackwell', '스페인 배에 여자 선장이라? 하하, 짐만 넘기면 목숨은 살려 주지.'],
    ['hero', '이 배에 실은 건 아버지의 지도뿐이야. 한 장도 못 줘!'],
  ],
  e1_privateer_down: [
    ['narr', '붉은 장미호가 기울며 물살 속으로 가라앉는다.'],
    ['sys', '왕실 현상금 금화 250닢을 받았다.'],
    ['ramon', '나리가 보셨다면 기뻐하셨을 겁니다. 하바나로 돌아가 채비를 마치시지요.'],
  ],
  e1_end: [
    ['narr', '하바나 부두. 라몬이 낡은 해도 상자를 배에 싣는다.'],
    ['ramon', '아가씨, 베라크루스까지는 멕시코만을 가로질러 서쪽입니다. 북풍이 불기 전에 가야 해요.'],
    ['hero', '아버지가 함께 지도를 그렸다는 사람… 꼭 찾을 거야.'],
    ['narr', '제1장 · 하바나의 딸 — 끝'],
    ['title', '제2장 · 붉은 벌레의 화가'],
    ['ramon', '서쪽, 누에바 에스파냐의 베라크루스로 가시지요.'],
  ],

  // ===== 2장 · 붉은 벌레의 화가 =====
  e2_veracruz: [
    ['narr', '베라크루스. 산 후안 데 울루아 요새 앞에 노새 행렬이 은과 코치닐 자루를 내려놓는다.'],
    ['narr', '부두 뒤 작은 공방. 붉은 물감이 묻은 손으로 한 젊은이가 종이에 산과 강을 그리고 있다.'],
    ['miguel', '…벨레스? 디에고 벨레스 선생님의 따님이라고요?'],
    ['miguel', '나는 미겔 토나티우. 20년 전 왕이 보낸 「지리 보고서」 질문지에 답하려고, 선생님과 함께 이 땅의 마을 지도를 그렸어요.'],
    ['hero', '이 지도, 읽을 수 있어?'],
    ['miguel', '이건… 선생님과 내가 함께 만든 그림 글자예요. 나우아틀 그림 문자에 별 기호를 섞었죠. 왕실 사람들이 못 읽게.'],
    ['miguel', '읽을 수는 있어요. 하지만 나는 이 공방 주인에게 빚이 있어서 떠날 수가 없어요. 금화 300닢이요.'],
  ],
  e2_hire: [
    ['narr', '공방 주인에게 금화 300닢을 건네자, 미겔이 붓과 물감 상자를 챙긴다.'],
    ['miguel', '고마워요, 선장님. 이제 선생님의 지도를 끝까지 읽어 드릴게요.'],
    ['sys', '미겔이 동료가 되었다. (측량사 자리에 앉히면 보물지도를 더 정확하게 읽어요)'],
    ['miguel', '그런데 선생님의 지도들이 어디 있는지 적은 목록은 여기 없어요. 선생님은 그걸 세비야 카사 문서고에 두셨다고 했어요.'],
    ['miguel', '부탁이 하나 있어요. 우리 할머니의 그림책을 신부님들이 「우상의 책」이라며 세비야로 가져갔어요. 불태워지기 전에… 찾을 수 있을까요?'],
    { choice:[
      { t:'세비야에 가면 꼭 찾아 주겠다', reply:[{ run:() => { save.story.flags.codexAsk = true; persist(); return []; } }, ['miguel', '…정말요? 고마워요.']] },
      { t:'지금은 아버지의 지도가 먼저다', reply:[['miguel', '…그렇죠. 알겠어요.']] },
    ]},
    ['ramon', '세비야로 가려면 은 함대처럼 코치닐을 싣고 대서양을 건너는 게 좋겠습니다. 세비야에선 금값이지요.'],
  ],
  e2_blom: [
    ['narr', '대서양 한가운데. 주황색 띠를 두른 네덜란드 깃발의 작은 배가 다가온다.'],
    ['ramon', '아가씨, 네덜란드 배입니다! 스페인과는 30년째 전쟁 중인…'],
    ['blom', '포문은 닫아 두시오. 나는 군인이 아니라 암스테르담의 상인, 아드리안 블롬이오.'],
    ['blom', '스페인 배에 여자 선장이라니 처음 보는군. 어디로 가시오?'],
    ['hero', '세비야. 아버지가 남긴 지도를 찾으러.'],
    ['blom', '지도라… 나도 지도 한 장 때문에 남쪽 끝까지 가는 중이오. 서로 갈 길이 바쁘니 오늘은 싸우지 맙시다.'],
    ['narr', '네덜란드 배는 남쪽으로 멀어져 갔다.'],
  ],
  e2_seville: [
    ['narr', '세비야. 과달키비르강을 따라 은 함대의 갤리온들이 줄지어 닻을 내린다.'],
    ['sys', '코치닐 10개를 넘기고 금화 600닢을 받았다.'],
    ['narr', '카사 데 콘트라타시온. 검은 옷의 사내가 차가운 눈으로 내려다본다.'],
    ['arana', '디에고 벨레스의 딸이군. 나는 이곳의 수석 우주지학자 곤살로 데 아라나요.'],
    ['arana', '네 아비는 왕실의 지도를 훔쳐 세상에 흩뿌렸다. 그 책도, 지도도 모두 폐하의 것이다.'],
    ['hero', '아버지가 평생 모은 이야기예요. 금고에 가둘 물건이 아니에요.'],
    ['arana', '그렇다면 찾아보거라. 전설을 몇 개나 모으는지 보자. 결국은 모두 이 카사로 오게 되어 있다.'],
    ['narr', '카사 문서고. 늙은 문서고지기가 주위를 살피더니 낡은 공책 한 권을 내민다.'],
    ['felipe', '디에고는 내 친구였소. 아라나가 공책을 태우기 전에 빼돌렸지. 지도를 맡긴 곳이 모두 적혀 있소. 다만 암호로.'],
    ['miguel', '선생님 글씨예요! …하지만 줄마다 다른 열쇠로 잠겨 있어요. 가는 곳마다 조금씩 풀어야 할 것 같아요.'],
    ['felipe', '디에고는 늘 말했소. 동쪽 끝 류큐의 별 지도가 마지막 열쇠라고.'],
    { run:() => save.story.flags.codexAsk ? [
      ['narr', '문서고 구석, 불태울 책을 쌓아 둔 상자 위에 알록달록한 그림책이 보인다.'],
      ['miguel', '할머니의 책이에요…!'],
      { choice:[
        { t:'펠리페에게 금화 300닢을 주고 그림책을 빼낸다', reply:[{ run:() => {
          if(save.gold < 300) return [['sys', '금화가 모자라다. 그림책은 그대로 상자 위에 남았다.']];
          addGold(-300); save.story.flags.codex = true; persist();
          return [['felipe', '…못 본 걸로 하겠소.'], ['miguel', '선장님… 이 은혜는 평생 잊지 않을게요.'], ['sys', '금화 -300']];
        } }] },
        { t:'지금은 위험하다', reply:[['miguel', '…네. 언젠가 다시 올 수 있겠죠.']] },
      ]},
    ] : [] },
    ['ramon', '아가씨, 아라나가 눈치채기 전에 떠나야 합니다. 동쪽 류큐로 가려면 아프리카를 돌아야 해요.'],
    ['narr', '제2장 · 붉은 벌레의 화가 — 끝'],
    ['title', '제3장 · 희망봉 너머'],
    ['ramon', '희망봉은 폭풍의 곶입니다. 식량과 물을 가득 싣고 남쪽으로 가시지요.'],
    { run:() => save.ship === 'barca' ? [['ramon', '그리고 이 작은 바르카로는 희망봉 너머까지 버티기 어렵습니다. 세비야나 마데이라에서 카라벨로 바꾸시지요.']] : [] },
  ],

  // ===== 3장 · 희망봉 너머 =====
  e3_storm_done: [
    ['narr', '마침내 구름이 갈라지고, 따뜻한 인도양의 바람이 불어온다.'],
    ['ramon', '해냈습니다, 아가씨! 이제 북쪽으로, 포르투갈 사람들의 고아로 가시지요. 지금은 같은 왕을 모시니 받아 줄 겁니다.'],
  ],
  e3_goa: [
    ['narr', '고아. 성당 종소리와 시장의 소음이 뒤섞인 포르투갈 사람들의 동방 수도.'],
    ['narr', '부두에서 챙 넓은 모자를 쓴 젊은 포르투갈 선장이 말을 건다.'],
    ['joao', '스페인 배군요. 나는 리스본의 주앙 드 알메이다요. 지금은 같은 왕 아래 있으니 반갑소.'],
    ['hero', '에밀리아나 벨레스예요. 아버지의 지도를 찾아 동쪽으로 가는 중이에요.'],
    ['joao', '아버지의 지도라… 나도 같은 처지요. 찢어진 해도 한 장을 들고 아버지를 찾고 있소.'],
    ['joao', '서로 좋은 바람이 불기를. 아, 그리고 여관에 당신 이름을 묻는 프랑스 젊은이가 있었소.'],
    ['narr', '여관. 남자 옷을 입은 금발의 젊은이가 모자를 벗자, 땋은 머리가 흘러내린다.'],
    ['marguerite', '놀랐어요? 마르그리트예요. 생말로에서 왔어요. 여자 혼자 다니면 귀찮은 일이 많아서요.'],
    ['marguerite', '인도양에서 「스페인 지도쟁이의 딸」 소문을 들었어요. 나도 지도를 찾아다니거든요. 동쪽 끝, 조선이라는 나라의 바다 지도를요.'],
    ['hero', '조선? 처음 듣는 나라야.'],
    ['marguerite', '나도 잘 몰라요. 그래서 가 보려고요. 언젠가 동쪽에서 또 만나요, 스페인 아가씨.'],
    ['narr', '그날 밤, 미겔이 등불 아래서 공책의 첫 줄을 풀었다. 고아의 성당 문에 새겨진 숫자가 열쇠였다.'],
    { run:() => EmMaps.info('miguel') },
    ['ramon', '류큐는 아직 멉니다. 먼저 말라카로 가서 동쪽 바다 소식을 들으시지요.'],
  ],
  e3_malacca: [
    ['narr', '말라카. 해협을 오가는 배들의 돛이 숲을 이룬다.'],
    ['narr', '부두의 류큐 상인들이 붉은 기와 지붕의 고향 이야기를 한다. 해마다 명나라와 시암을 오가는 작은 왕국.'],
    ['miguel', '류큐의 별 지도… 그게 마지막 열쇠라면, 선생님의 책을 거의 다 읽을 수 있을 거예요.'],
    ['narr', '제3장 · 희망봉 너머 — 끝'],
    ['title', '제4장 · 류큐의 별'],
    ['ramon', '북동쪽, 명나라 해안을 따라 류큐 왕국의 나하로 가시지요.'],
  ],

  // ===== 4장 · 류큐의 별 =====
  e4_ryukyu: [
    ['narr', '류큐 나하. 붉은 기와 지붕과 돌담, 그리고 명나라·일본·시암의 배들.'],
    ['narr', '천문을 맡은 늙은 관리가 디에고의 이름을 듣고 오래된 별 지도를 펼쳐 준다.'],
    ['miguel', '이거예요! 선생님의 별 기호가 여기서 왔어요. 두 번째 줄이 풀려요…'],
    { run:() => EmMaps.info('miguel') },
    ['narr', '그때 항구 쪽이 소란스러워진다. 칼을 찬 사쓰마 무사들이 누군가를 찾고 있다.'],
    ['narr', '골목 끝 창고. 상투를 튼 낯선 사내와 류큐 옷을 입은 여인이 숨을 죽이고 있다.'],
    ['nabi', '쉿…! 저 사람들한테 말하지 마세요. 나는 나비, 이 사람은 조선 사람 윤해강이에요.'],
    ['haegang', '임진년 전쟁 때 바다에서 싸우다 일본에 잡혀갔소. 사쓰마에서 도망쳐 여기까지 왔는데, 저들이 쫓아왔구려.'],
    ['haegang', '나는 고향 바다로 돌아가야 하오. 배 한 척만 있으면 되는데…'],
    { choice:[
      { t:'금화 300닢으로 작은 배를 구해 준다', reply:[{ run:() => {
        if(save.gold < 300) return [['sys', '금화가 모자라다.'], ['nabi', '…마음만으로도 고마워요.']];
        addGold(-300); save.story.flags.helpHaegang = true; persist();
        return [['nabi', '정말요? 고마워요, 스페인 선장님!'], ['haegang', '이 은혜, 바다에서 꼭 갚겠소.'], ['sys', '금화 -300']];
      } }] },
      { t:'숨어 있는 곳만 모른 척해 준다', reply:[['haegang', '…그것만으로도 고맙소.']] },
    ]},
    ['ramon', '아가씨, 사쓰마 배가 항구 밖에서 기다린다는군요. 저 사람들을 쫓는 배입니다. 우리가 나가면 시비를 걸겠지요.'],
  ],
  e4_satsuma_appear: [
    ['narr', '항구 밖. 둥근 문장이 그려진 돛의 배가 길을 막는다.'],
    ['kobayashi', '조선 도망자를 숨겨 준 남만 배로구나! 배를 멈춰라!'],
    ['hero', '여긴 류큐의 바다야. 당신들 마음대로 할 곳이 아니야!'],
  ],
  e4_satsuma_down: [
    ['narr', '사쓰마 배가 연기를 내며 북쪽으로 물러간다.'],
    ['narr', '작은 배 한 척이 다가온다. 뱃머리에서 해강과 나비가 손을 흔든다.'],
    ['haegang', '덕분에 무사히 빠져나왔소. 우리는 이 바다 남쪽으로 내려가 고향 갈 길을 찾아보겠소.'],
    ['nabi', '언젠가 또 만나요! 바다는 다 이어져 있으니까요.'],
    ['narr', '제4장 · 류큐의 별 — 끝'],
    ['title', '제5장 · 은과 비단'],
    ['miguel', '마지막 줄은 아직 안 풀려요. 선생님이 마카오의 예수회 신부님께 편지를 보냈다고 적혀 있어요.'],
    ['ramon', '서쪽 마카오로 가시지요.'],
  ],

  // ===== 5장 · 은과 비단 =====
  e5_macau: [
    ['narr', '마카오. 포르투갈 사람들과 명나라 상인들이 뒤섞인 작은 반도.'],
    ['alonso', '디에고 벨레스의 딸이라고요? 그 사람 편지를 받았지요. 「마지막 열쇠는 내 딸이 직접 찾게 하라」고.'],
    ['alonso', '편지에는 한 가지 더 적혀 있었소. 마닐라의 왕실 상무관에게 디에고가 상자 하나를 맡겼다고.'],
    ['alonso', '마닐라에 빈손으로 가면 아무도 상대해 주지 않을 거요. 마닐라 사람들은 명나라 비단이라면 무엇이든 내놓지요.'],
    ['sys', '마카오에서 비단 15개를 사서 마닐라로 가세요.'],
  ],
  e5_manila: [
    ['narr', '마닐라. 성벽 안의 스페인 도시와 성벽 밖 명나라 상인 마을. 멕시코에서 온 은이 비단과 바뀌는 곳.'],
    ['sys', '비단 15개를 넘기고 금화 1300닢을 받았다.'],
    ['factorm', '디에고 선생의 상자 말이오? …있었소. 하지만 얼마 전 카사에서 왔다는 로페라는 자가 왕명이라며 가져갔소.'],
    ['factorm', '로페는 해적보다 질 나쁜 「지도 사냥꾼」이오. 요즘 왜구와 손잡고 북쪽 루손 바다를 돈다는 소문이오.'],
    ['hero', '아라나가 보낸 사람이군…'],
    ['ramon', '아가씨, 먼저 루손 서쪽 바다의 왜구부터 처리해야겠습니다. 로페의 소식도 그들이 알겠지요.'],
  ],
  e5_wokou_appear: [
    ['narr', '루손 서쪽 바다. 검은 돛의 왜구 배가 섬 그늘에서 나타난다.'],
    ['ramon', '아가씨, 배가 큽니다! 조심하십시오!'],
  ],
  e5_wokou_down: [
    ['narr', '왜구 배가 기울 무렵, 작은 배 한 척이 옆에서 불화살을 쏘아 돕고 있었다.'],
    ['haegang', '말했지 않소. 바다에서 꼭 갚겠다고!'],
    ['nabi', '이 근처에서 고기를 잡으며 지냈어요. 왜구들이 그러는데, 로페는 서쪽 싱가포르 해협에서 선장님을 기다린대요.'],
    ['haegang', '우리도 언젠가 서쪽 바다로 나가 보려 하오. 세상이 얼마나 넓은지 보고 싶소.'],
    ['narr', '제5장 · 은과 비단 — 끝'],
    ['title', '제6장 · 지도 사냥꾼'],
    ['miguel', '로페가 선생님의 상자를 가지고 있다면… 마지막 줄의 열쇠도 거기 있을 거예요.'],
    ['ramon', '싱가포르 해협으로 가시지요. 이번엔 쉽지 않을 겁니다.'],
  ],

  // ===== 6장 · 지도 사냥꾼 =====
  e6_hunter_appear: [
    ['narr', '해협 입구. 스페인 왕실 깃발을 단 갤리온이 길을 막는다.'],
    ['lope', '벨레스의 딸이로군. 아라나 나리가 기다리신다. 지도와 공책을 넘겨라.'],
    ['hero', '같은 스페인 사람끼리 이러고 싶진 않았어. 하지만 아버지의 책은 못 넘겨!'],
    ['sys', '로페의 갤리온을 멈춰 세우고 올라타 결투에서 이기세요.'],
  ],
  e6_hunter_down: [
    ['narr', '로페가 칼을 떨어뜨리고 무릎을 꿇는다.'],
    ['lope', '…아라나 나리는 너를 가만두지 않을 거다.'],
    ['narr', '선장실 궤짝 안에 디에고의 상자가 있다. 상자 안에는 작은 청동 열쇠와 접힌 종이 한 장.'],
    ['miguel', '마지막 줄이 풀려요…!'],
    { run:() => EmMaps.info('miguel') },
    ['miguel', '그리고 맨 끝에 선생님 글이 있어요. 「전설 다섯 가지가 모이면 마요르카의 크레스케스 집안을 찾아가라.」'],
    ['ramon', '말라카로 가서 배를 손보시지요. 이제 서쪽으로 돌아갈 일만 남았습니다.'],
  ],
  e6_malacca: [
    ['narr', '말라카 부두. 낯익은 작은 배 한 척이 닻을 내리고 있다.'],
    ['nabi', '선장님! 또 만났네요!'],
    ['marguerite', '어머, 스페인 아가씨! 고아에서 말했잖아요. 동쪽에서 또 만나자고.'],
    ['haegang', '이 프랑스 아가씨가 조선 바다 지도를 찾는다기에, 함께 가기로 했소. 나는 고향으로, 이 사람은 지도를 찾아서.'],
    ['hero', '다들… 좋은 항해를 해. 언젠가 내 책에 당신들 바다 이야기도 넣을게.'],
    ['marguerite', '그럼 우리 이야기가 더 재미있어야겠네요!'],
    ['narr', '세 사람의 배는 북쪽 바다로 떠나갔다.'],
    ['narr', '제6장 · 지도 사냥꾼 — 끝'],
    ['title', '제7장 · 지중해의 끝'],
    ['miguel', '선생님 말씀대로 전설 다섯 가지를 모아야 해요. 지도를 검토하고, 탐험지를 깊이 탐험해요.'],
    { run:() => [['sys', `지금 가진 전설 ${EmMaps.legends().length}/5 · 다섯 가지를 모으면 아무 항구에나 들르세요.`]] },
  ],

  // ===== 7장 · 지중해의 끝 =====
  e7_ready: [
    ['narr', '선창에 모인 다섯 가지 전설이 등불 아래 반짝인다.'],
    ['miguel', '다섯 가지예요! 선생님 책이 다시 살아날 수 있어요.'],
    ['ramon', '마요르카로 가려면 지브롤터를 지나야 합니다. 세비야를 거쳐 가시지요. 아라나가 기다리고 있겠지만요.'],
  ],
  e7_seville: [
    ['narr', '세비야. 카사 데 콘트라타시온의 문 앞에 아라나가 서 있다.'],
    ['arana', '정말로 다섯 가지를 모았군. 디에고의 딸답다.'],
    ['arana', '폐하께 바쳐라. 그러면 너를 왕실의 우주지학자로 삼겠다. 여자로서는 처음이지.'],
    ['hero', '먼저 아버지의 책을 끝내야 해요. 마요르카에서 대답할게요.'],
    ['arana', '…좋다. 나도 마요르카로 가겠다. 그곳에서 네 대답을 듣지.'],
    ['ramon', '지중해로 들어가 동쪽으로, 마요르카 섬 팔마 앞바다입니다.'],
  ],
  e7_mallorca: [
    ['narr', '마요르카 섬 팔마. 200년 전 크레스케스 집안이 세상을 그린 「카탈루냐 지도」를 만든 곳.'],
    ['narr', '좁은 골목 끝 공방. 하얀 수염의 노인이 커다란 양피지를 펼쳐 둔 채 기다리고 있다.'],
    ['cresques', '디에고의 딸이 왔구나. 네 아버지는 젊을 때 이 공방에서 처음 붓을 잡았지.'],
    ['cresques', '여기에 전설 다섯 가지와 이야기를 모아 그리면, 「놀라운 바다의 책」이 완성된다.'],
    ['narr', '사흘 밤낮, 미겔과 노인이 그림을 그렸다. 바다마다 전설이 놓이고, 이야기가 적혔다.'],
    ['diego', '(책의 마지막 장에 아버지의 글씨가 남아 있다.) 에밀리아나, 지도는 길을 보여 줄 뿐이다. 그 길을 누가 걸을지는 네가 정해라.'],
    ['narr', '공방 문이 열린다. 아라나다.'],
    ['arana', '책은 완성됐나. 이제 대답을 듣자. 왕실 금고인가, 아니면…'],
    ['ramon', '…아가씨. 어떻게 하시겠습니까?'],
    { choice:[
      { t:'책을 왕실에 바치고 우주지학자가 된다', reply:[{ run:() => { save.story.flags.ending = 'royal'; persist(); return []; } }] },
      { t:'책을 찍어 세상 모든 뱃사람에게 나눈다', reply:[{ run:() => { save.story.flags.ending = 'open'; persist(); return []; } }] },
    ]},
  ],
});

Object.assign(BOSSES, {
  eprivateer: { nm:'잉글랜드 사략선 \'붉은 장미호\'', lon:-79.4, lat:25.2, hull:200, crew:22, lvl:3, dmg:10, appear:'e1_privateer_appear' },
  esatsuma:   { nm:'사쓰마 무사들의 배', lon:128.6, lat:26.9, hull:330, crew:30, lvl:5, dmg:12, appear:'e4_satsuma_appear' },
  ewokou:     { nm:'왜구의 검은 돛배', lon:119.5, lat:17.0, hull:400, crew:34, lvl:6, dmg:13, appear:'e5_wokou_appear' },
  ehunter:    { nm:'지도 사냥꾼 로페의 갤리온', lon:104.6, lat:1.5, hull:480, crew:38, lvl:7, dmg:14, key:'ship_galleon', appear:'e6_hunter_appear', noSink:true, capHp:140, capName:'로페' },
});

Object.assign(STEPS, {
  e1_intro: { chap:1, goal:'하바나에서 이야기가 시작돼요', target:{ port:'havana' },
    onPort:{ any:{ scene:'e1_intro', next:'e1_tobacco' } } },
  e1_tobacco: { chap:1, goal:() => `담배 10개를 산후안 요새로 (${need('tobacco', 10)})`,
    target:() => ({ port: cargoQ('tobacco') >= 10 ? 'sanjuan' : 'havana' }),
    onPort:{ sanjuan:{ when:() => cargoQ('tobacco') >= 10, run:'deliverTobaccoE', scene:'e1_sanjuan', next:'e1_privateer' } } },
  e1_privateer: { chap:1, goal:'플로리다 해협의 잉글랜드 사략선 \'붉은 장미호\' 처치', target:{ boss:'eprivateer' }, boss:'eprivateer',
    onBoss:{ eprivateer:{ run:'bountyE', scene:'e1_privateer_down', next:'e1_back' } } },
  e1_back: { chap:1, goal:'하바나로 돌아가기', target:{ port:'havana' },
    onPort:{ havana:{ scene:'e1_end', next:'e2_veracruz' } } },

  e2_veracruz: { chap:2, goal:'베라크루스에 입항하기', target:{ port:'veracruz' },
    onPort:{ veracruz:{ scene:'e2_veracruz', next:'e2_hire' } } },
  e2_hire: { chap:2, goal:() => `미겔의 빚 금화 300 갚아 주고 고용하기 (보유 ${save.gold})`, target:{ port:'veracruz' },
    action:{ port:'veracruz', label:'🎨 미겔 고용 · 빚 금화 300 갚아 주기', when:() => save.gold >= 300, run:'hireMiguel', scene:'e2_hire', next:'e2_cochineal' } },
  e2_cochineal: { chap:2, goal:() => `코치닐 10개를 싣고 대서양 건너 세비야로 (${need('cochineal', 10)})`,
    target:() => ({ port: cargoQ('cochineal') >= 10 ? 'seville' : 'veracruz' }),
    // 대서양 한가운데에서 블롬의 배를 만남 (싸우지 않음)
    seaEvent:{ id:'em_blom', when:sea => { const [lon, lat] = toLonLat(sea.player.img.x, sea.player.img.y); return lon > -50 && lon < -20 && lat > 15; }, ship:'dutch', shipName:'블롬의 배', scene:'e2_blom' },
    onPort:{ seville:{ when:() => cargoQ('cochineal') >= 10, run:'deliverCochineal', scene:'e2_seville', next:'e3_cape' } } },

  e3_cape: { chap:3, goal:'희망봉을 돌아 인도양으로 (폭풍 주의)', target:{ pt:{ lon:20, lat:-37, nm:'희망봉 앞바다' } },
    storm:{ zone:(lon, lat) => lat < -31 && lon > 11 && lon < 30, passLon:28, start:'c2_storm_start', scene:'e3_storm_done', next:'e3_goa' } },
  e3_goa: { chap:3, goal:'고아에 입항하기', target:{ port:'goa' },
    onPort:{ goa:{ scene:'e3_goa', next:'e3_malacca' } } },
  e3_malacca: { chap:3, goal:'말라카에 입항하기', target:{ port:'malacca' },
    onPort:{ malacca:{ run:'malaccaE', scene:'e3_malacca', next:'e4_ryukyu' } } },

  e4_ryukyu: { chap:4, goal:'류큐 왕국의 나하에 입항하기', target:{ port:'ryukyu' },
    onPort:{ ryukyu:{ scene:'e4_ryukyu', next:'e4_satsuma' } } },
  e4_satsuma: { chap:4, goal:'류큐 앞바다의 사쓰마 배 물리치기', target:{ boss:'esatsuma' }, boss:'esatsuma',
    onBoss:{ esatsuma:{ scene:'e4_satsuma_down', next:'e5_macau' } } },

  e5_macau: { chap:5, goal:'마카오에 입항하기', target:{ port:'macau' },
    onPort:{ macau:{ scene:'e5_macau', next:'e5_silk' } } },
  e5_silk: { chap:5, goal:() => `비단 15개를 마닐라로 (${need('silk', 15)})`,
    target:() => ({ port: cargoQ('silk') >= 15 ? 'manila' : 'macau' }),
    onPort:{ manila:{ when:() => cargoQ('silk') >= 15, run:'deliverSilkE', scene:'e5_manila', next:'e5_wokou' } } },
  e5_wokou: { chap:5, goal:'루손 서쪽 바다의 왜구 배 물리치기', target:{ boss:'ewokou' }, boss:'ewokou',
    onBoss:{ ewokou:{ run:'wokouE', scene:'e5_wokou_down', next:'e6_hunter' } } },

  e6_hunter: { chap:6, goal:'싱가포르 해협의 로페 갤리온을 멈춰 세우고 올라타기', target:{ boss:'ehunter' }, boss:'ehunter',
    onBoss:{ ehunter:{ run:'hunterE', scene:'e6_hunter_down', next:'e6_malacca' } } },
  e6_malacca: { chap:6, goal:'말라카에 입항하기', target:{ port:'malacca' },
    onPort:{ malacca:{ scene:'e6_malacca', next:'e7_legends' } } },

  e7_legends: { chap:7, goal:() => `전설 아이템 5가지 모으기 (지금 ${EmMaps.legends().length}/5) · 모으면 아무 항구에나 들르기`, target:null,
    onPort:{ any:{ when:() => EmMaps.legends().length >= 5, scene:'e7_ready', next:'e7_seville' } } },
  e7_seville: { chap:7, goal:'세비야의 카사 데 콘트라타시온으로', target:{ port:'seville' },
    onPort:{ seville:{ scene:'e7_seville', next:'e7_mallorca' } } },
  e7_mallorca: { chap:7, goal:'지중해 마요르카 섬 팔마 앞바다로', target:{ pt:{ lon:2.6, lat:39.4, nm:'마요르카 섬 · 팔마' } },
    reach:{ lon:2.6, lat:39.4, r:160, scene:'e7_mallorca', next:'e_end', after:'ending' } },

  e_end:  { chap:7, goal:'엔딩', target:null, ending:true },
  e_free: { chap:'자유 항해', goal:'엔딩 뒤에도 바다는 이어져요', target:null },
});

Object.assign(STORY_RUN, {
  deliverTobaccoE(){ removeCargo('tobacco', 10); addGold(250); },
  bountyE(){ addGold(250); },
  hireMiguel(){ addGold(-300); },
  deliverCochineal(){ removeCargo('cochineal', 10); addGold(600); },
  malaccaE(){ addGold(200); },
  deliverSilkE(){ removeCargo('silk', 15); addGold(1300); },
  wokouE(){ addGold(400); },
  hunterE(){ addGold(500); },
});
