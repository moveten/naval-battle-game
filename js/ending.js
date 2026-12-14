// ================= 엔딩 =================
// 섬에서 고른 선택(금을 싣기 / 해도 태우기)이 결말을 정하고,
// 앞에서 한 선택이 숨은 장면을 열어요.
//  · 귀향: 5장 신뢰가 높고 안토니오가 함께 왔다
//  · 라이벌: 마지막 결투에서 블롬을 살려 보냈다

const ENDING_KEY = 'naval-endings-v1'; // 본 엔딩 모음 (처음부터 다시 해도 남음)

// hero: 어느 주인공의 엔딩인지 · 엔딩 모음은 두 주인공 합쳐 8개
const ENDINGS = {
  gold:   { hero:'joao', nm:'황금의 귀환', desc:'가문을 되살렸지만, 해도는 왕실에 빼앗겼다. 스페인 탐험대는 끝내 섬을 찾지 못했다.' },
  legend: { hero:'joao', nm:'지켜진 전설', desc:'해도는 재가 되었고, 섬은 전설로 남았다. 그 뒤로 누구도 섬을 찾지 못했다.' },
  home:   { hero:'joao', nm:'숨은 장면 · 귀향' },
  rival:  { hero:'joao', nm:'숨은 장면 · 라이벌' },
  voc:    { hero:'blom', nm:'회사의 깃발', desc:'동인도회사의 지휘관이 되었지만, 해도는 회사 금고에 잠겼다. 1639년 회사 탐험대도 끝내 섬을 찾지 못했다.' },
  secret: { hero:'blom', nm:'두 아버지의 바다', desc:'린스호턴의 메모와 해도는 재가 되었다. 섬은 다시 안개 속으로 사라졌다.' },
  jrival: { hero:'blom', nm:'숨은 장면 · 두 선장' },
  north:  { hero:'blom', nm:'숨은 장면 · 북쪽의 오두막' },
  royal:  { hero:'emilia', nm:'왕실의 지도책', desc:'첫 여성 우주지학자가 되었지만, 「놀라운 바다의 책」은 카사의 비밀 금고에 잠겼다.' },
  open:   { hero:'emilia', nm:'모두의 바다', desc:'「놀라운 바다의 책」은 수백 부로 찍혀 세상의 항구로 흩어졌다. 왕실은 그녀를 반역자라 불렀다.' },
  east:   { hero:'emilia', nm:'숨은 장면 · 동쪽에서 온 배' },
  codex:  { hero:'emilia', nm:'숨은 장면 · 토나티우의 그림책' },
  west:   { hero:'haegang', nm:'두 바다의 상단', desc:'보르도에서 세운 대상단은 동쪽과 서쪽 바다를 잇는 가장 큰 상단이 되었다.' },
  homesea:{ hero:'haegang', nm:'조선으로 가는 깃발', desc:'대상단의 깃발을 단 배들이 조선 바다로 돌아갔다. 끌려갔던 사람들이 그 배를 타고 고향에 닿았다.' },
  noryang:{ hero:'haegang', nm:'숨은 장면 · 노량의 바다' },
  doyun:  { hero:'haegang', nm:'숨은 장면 · 고아의 소년' },
  // 공통 엔딩 (어느 주인공이든) · 보고 나면 그 주인공 저장이 지워짐
  bad_sea:    { hero:'all', nm:'바다에 잠든 꿈', desc:'배를 잃고 다시 일어설 밑천도 남지 않았다. 선장의 이름은 부두의 소문 속에서 잊혔다.' },
  bad_hunger: { hero:'all', nm:'굶주린 바다', desc:'마지막 선원이 쓰러진 뒤, 배는 주인 없이 바다를 떠돌았다.' },
  bad_time:   { hero:'all', nm:'늦어 버린 항해', desc:'1625년. 스물다섯 해가 흘렀지만 황금의 섬은 끝내 찾지 못했다.' },
  bad_broke:  { hero:'all', nm:'빈털터리 선장', desc:'급료도 줄 수 없게 된 배에서 선원들이 하나둘 떠났다. 남은 것은 빈 금고와 빈 배뿐이었다.' },
  retire:     { hero:'all', nm:'부자 선장의 은퇴', desc:'금화 10만 닢을 모아 고향 항구에 닻을 내렸다. 황금의 섬은 다른 이의 꿈으로 남겨 두었다.' },
};
const ENDING_ROWS = [['joao', '주앙'], ['blom', '블롬'], ['emilia', '에밀리아나'], ['haegang', '윤해강'], ['all', '공통']];
// 공통 엔딩 대사
const COMMON_LINES = {
  bad_sea:    () => [['narr', '배는 가라앉았고, 다시 일어설 밑천도 남지 않았다.'], ['narr', `${HERO()}${josa(HERO(), '은', '는')} 항구의 싸구려 여관에서 다른 배의 선원 자리를 알아보았지만, 아무도 침몰한 선장을 태우려 하지 않았다.`], ['narr', '해도 조각은 낡은 궤짝 바닥에서 바래 갔다.']],
  bad_hunger: () => [['narr', '식량도 물도 떨어진 지 오래였다. 선원들은 하나둘 갑판에 쓰러졌다.'], ['narr', `마지막까지 키를 잡던 ${HERO()}도 끝내 눈을 감았다.`], ['narr', '몇 달 뒤, 주인 없는 배 한 척이 먼 해안에서 발견되었다.']],
  bad_time:   () => [['narr', '1625년 새해. 처음 바다에 나선 지 스물다섯 해가 흘렀다.'], ['narr', `${HERO()}의 머리는 하얗게 세었고, 해도 조각을 맞추던 손은 떨렸다.`], ['narr', '황금의 섬은 끝내 수평선 너머에 있었다. 이제는 젊은 선장들의 이야기다.']],
  bad_broke:  () => [['narr', '밀린 급료를 줄 금화도, 팔 짐도 남지 않았다.'], ['narr', `선원들은 하나둘 배를 떠났고, ${HERO()}${josa(HERO(), '은', '는')} 부두에 홀로 남았다.`], ['narr', '빚쟁이들이 배를 끌어가던 날, 바다는 여느 때처럼 반짝였다.']],
  retire:     () => [['narr', `${HERO()}${josa(HERO(), '은', '는')} ${portName(HEROES[HERO_ID()].start)} 언덕 위에 큰 집을 짓고, 다시는 배에 오르지 않았다.`], ['narr', '저녁마다 창가에 앉아 들어오는 배들을 세었다. 가끔은 황금의 섬 생각도 났다.'], ['narr', '…그래도 금화 10만 닢이면, 충분히 좋은 항해였다.']],
};
const portName = id => (PORTS.find(p => p.id === id) || {}).nm || id;
const ENDING_NOTE = {
  joao:'안토니오 코레아는 실존 인물을 바탕으로 했지만, 게임 속 이야기는 지어낸 것이에요. 실제 안토니오는 이탈리아로 건너간 것으로 전해져요.',
  haegang:'윤해강, 나비, 마르그리트, 임씨 상단, 도윤은 지어낸 인물이에요. 칠천량(1597)·노량(1598) 해전, 일본에 끌려간 조선 사람들과 고아·마카오로 팔려 간 조선 포로, 류큐의 중계 무역, 낭트 칙령(1598)은 실제 역사예요.',
  emilia:'에밀리아나와 그 가족, 라몬, 미겔, 아라나, 윤해강·나비·마르그리트는 지어낸 인물이에요. 카사 데 콘트라타시온(1503), 펠리페 2세의 지리 보고서와 원주민 화가들의 지도(1577~86), 마요르카의 카탈루냐 지도(1375), 마닐라 갤리온 무역은 실제 역사예요.',
  blom:'블롬과 그 가족, 코르넬리스, 야스베에, 편지는 지어낸 이야기예요. 바렌츠 원정(1596~97), 리프더호(1600), 동인도회사(1602), 바렌츠 오두막 발견(1871), 크바스트의 금은도 탐색(1639)은 실제 역사예요.',
};

// 실제 역사: 1611년 스페인 왕실이 비스카이노를 일본에 보냈고, 1612년 그는 일본 동쪽에서
// 전설의 '금의 섬'을 찾다가 실패했다.
const VIZCAINO = ['narr', '1611년, 스페인 왕실은 탐험가 비스카이노를 일본으로 보냈다. 이듬해 그는 일본 동쪽 바다를 몇 달 동안 뒤졌지만, 끝내 섬을 찾지 못했다.'];

// 실제 역사: 1639년 동인도회사가 크바스트와 타스만을 보내 일본 동쪽의 금의 섬·은의 섬을 찾게 했지만 그해 10월 포기했다.
const QUAST = ['narr', '1639년, 동인도회사는 크바스트와 타스만을 보내 일본 동쪽 바다에서 금의 섬과 은의 섬을 찾게 했다. 넉 달 넘게 헤맨 끝에, 그해 10월 크바스트는 빈손으로 뱃머리를 돌렸다.'];

const ENDING_LINES = {
  // ---- 윤해강 ----
  west: () => [
    ['hero', '나는 여기 남겠소. 동쪽 바다에서 배운 것과 서쪽 바다에서 배운 것을 하나로 엮어 보겠소.'],
    ['sys', Ending.reward],
    ['narr', '1605년, 보르도. 정크선 깃발과 백합 문장을 함께 단 「두 바다 상단」이 세워졌다.'],
    ['narr', '상단의 배들은 보르도 포도주를 싣고 희망봉을 돌아 말라카와 월항까지 갔고, 비단과 차를 싣고 돌아왔다.'],
    ['marguerite', '총수님, 이번 달 장부예요. 또 올랐어요!'],
    ['nabi', '해강 씨, 오늘은 바다 보러 가요. 장부는 내일 봐도 돼요.'],
    ['narr', '사람들은 그를 「동쪽에서 온 총수」라 불렀다. 그는 끝내 조선 바다로 돌아가지 못했지만, 상단의 배는 해마다 동쪽으로 떠났다.'],
  ],
  homesea: () => [
    ['hero', '총수 자리는 받겠소. 하지만 이 상단의 깃발은 조선 바다로 가야 하오.'],
    ['sys', Ending.reward],
    ['narr', '1607년, 상단의 배 여섯 척이 희망봉을 돌아 동쪽으로 떠났다.'],
    ['narr', '그해 조선과 일본 사이에 다시 사신이 오가기 시작했다. 끌려갔던 사람들이 하나둘 고향으로 돌아왔다.'],
    ['narr', '해강의 배들은 나가사키와 사쓰마의 포구를 돌며 조선 사람들을 찾아 태웠다. 돈은 상단이 치렀다.'],
    ['marguerite', '드디어 조선 바다 지도를 내 눈으로 그리게 됐네요!'],
    ['nabi', '해강 씨, 저기… 저 산이 고향이에요?'],
    ['hero', '…그렇소. 10년 만이오.'],
  ],
  noryang: () => [
    ['title', '숨은 장면 · 노량의 바다'],
    ['narr', '몇 해 뒤, 조선 남해 노량 앞바다. 해강은 작은 배를 띄우고 술 한 잔을 바다에 부었다.'],
    ['hero', '칠천량에서 함께 싸운 동료들, 그리고 이 바다에서 돌아가신 통제사 어른. 저는 살아서 돌아왔습니다.'],
    ['narr', '나하에서 노로가 불러 준 노래를 나비가 나지막이 따라 불렀다.'],
    ['nabi', '바다는 다 이어져 있으니까, 류큐 노래도 들리실 거예요.'],
  ],
  doyun: () => [
    ['title', '숨은 장면 · 고아의 소년'],
    ['narr', '고아의 성당 학교. 키가 훌쩍 큰 청년이 포르투갈 말과 라틴 말로 쓴 편지를 들고 부두로 달려온다.'],
    ['doyun', '선장님! 아니, 총수님! 저 이제 통역사가 됐어요. 조선 말, 포르투갈 말, 라틴 말 다 해요!'],
    ['doyun', '상단 배를 타게 해 주세요. 조선으로 돌아가는 사람들 말을 제가 옮길게요.'],
    ['hero', '…진주의 도윤이가 이렇게 컸구나. 그래, 같이 가자.'],
  ],
  // ---- 에밀리아나 ----
  royal: () => [
    ['narr', '에밀리아나는 완성된 책과 전설 다섯 가지를 아라나에게 건넸다.'],
    ['arana', '현명한 선택이다. 폐하께서 기뻐하실 것이다.'],
    ['sys', Ending.reward],
    ['narr', '1602년, 세비야. 에밀리아나 벨레스는 카사 데 콘트라타시온의 첫 여성 우주지학자가 되었다.'],
    ['narr', '「놀라운 바다의 책」은 왕실의 비밀 지도와 함께 카사 깊은 금고에 잠겼다. 그 책을 본 사람은 몇 되지 않았다.'],
    ['miguel', '선장님… 아니, 우주지학자님. 선생님의 책은 이제 안전한 거죠?'],
    ['hero', '안전하지. 너무 안전해서 아무도 못 보지만. …그래도 언젠가 이 금고가 열리는 날이 오겠지.'],
    ['narr', '200년 가까이 지난 1785년, 카사의 문서들은 세비야의 「인디아스 문서고」로 옮겨졌다. 그러나 그 책은 목록에 없었다.'],
  ],
  open: () => [
    ['hero', '이 책은 아버지 것도, 왕의 것도 아니에요. 바다를 건너는 모든 사람의 것이에요.'],
    ['arana', '…반역이다! 폐하께 알리겠다!'],
    ['narr', '그날 밤, 크레스케스 노인의 공방에서 인쇄기가 돌기 시작했다.'],
    ['sys', Ending.reward],
    ['narr', '「놀라운 바다의 책」은 수백 부로 찍혀 리스본, 암스테르담, 베네치아, 고아, 나가사키의 항구로 흩어졌다.'],
    ['narr', '에밀리아나는 스페인으로 돌아가지 못했다. 그러나 바다 어디서든 그 책을 펼친 뱃사람들이 그녀의 이름을 알았다.'],
    ['ramon', '아가씨, 이제 어디로 가시렵니까?'],
    ['hero', '책에 아직 빈 바다가 많아, 라몬. 그걸 채우러 가야지.'],
  ],
  east: () => [
    ['title', '숨은 장면 · 동쪽에서 온 배'],
    ['narr', '몇 해 뒤, 팔마 항구. 낯선 모양의 돛을 단 배 한 척이 닻을 내렸다.'],
    ['nabi', '선장님! 정말로 여기 계셨네요!'],
    ['haegang', '그때 구해 준 배로 여기까지 왔소. 조선 바다에서 시작해, 세상을 한 바퀴 돌아서.'],
    ['marguerite', '약속했잖아요. 우리 이야기도 책에 넣어 준다고. 이번 이야기는… 꽤 길어요.'],
    ['narr', '그날 밤 공방에서는 동쪽 바다의 새 이야기가 그려지기 시작했다.'],
  ],
  codex: () => [
    ['title', '숨은 장면 · 토나티우의 그림책'],
    ['narr', '미겔은 할머니의 그림책을 품에 안고 누에바 에스파냐로 돌아갔다.'],
    ['miguel', '할머니, 이제 이 책에 바다 그림도 넣을게요. 선장님과 함께 본 세상을요.'],
    ['narr', '그의 그림책에는 나우아 그림 글자로 그린 세상의 바다와 다섯 가지 전설, 그리고 모자 쓴 여자 선장이 있었다.'],
    ['narr', '그 책은 오늘날까지 어딘가에 남아 있다고 한다.'],
  ],
  // ---- 블롬 ----
  voc: () => [
    ['narr', '블롬은 사금을 퍼 담아 배를 가득 채웠다.'],
    ['sys', Ending.reward],
    ['narr', '1602년, 암스테르담. 여러 상인 회사가 하나로 합쳐 \'네덜란드 동인도회사\'가 세워졌다.'],
    ['narr', '블롬은 금과 해도를 회사에 바쳤고, 젊은 나이에 함대 지휘관이 되었다. 해도는 회사 금고 깊숙이 잠겼다.'],
    ['cornelis', '도련님, 아니 지휘관님. 그 섬은 이제 회사의 것입니까?'],
    ['hero', '해도는 회사 것이지. 하지만 그 섬은 안개가 길을 열어 줘야 보이오.'],
    QUAST,
  ],
  secret: () => [
    ['narr', '블롬은 무덤 앞에서 단서와 해도를 모두 꺼냈다.'],
    ['hero', '페르낭 선장, 당신의 바람대로 하겠소.'],
    ['narr', '불꽃이 린스호턴의 메모와 해도 조각을 차례로 삼켰다.'],
    ['sys', Ending.reward],
    ['narr', '블롬은 금 주머니 하나만 챙겨 암스테르담으로 돌아갔다. 회사 사람들이 섬에 대해 물을 때마다 그는 웃기만 했다.'],
    QUAST,
    ['narr', '그 뒤로도 아무도, 다시는 그 섬을 보지 못했다.'],
  ],
  jrival: () => [
    ['title', '숨은 장면 · 두 선장'],
    ['narr', '몇 해 뒤, 나가사키 앞바다. 포르투갈 카라벨과 네덜란드 배가 나란히 닻을 내렸다.'],
    ['joao', '빚을 갚으러 왔소, 블롬. 리스본 포도주 한 통이오.'],
    ['hero', '하하, 그 빚은 벌써 잊었소.'],
    ['joao', '나는 잊지 않소. 그날 당신이 칼을 거두지 않았다면, 아버지의 무덤을 보지 못했을 거요.'],
    ['narr', '그날 밤, 적이었던 두 선장은 같은 잔으로 술을 마셨다.'],
  ],
  north: () => [
    ['title', '숨은 장면 · 북쪽의 오두막'],
    ['narr', '1871년, 노르웨이의 뱃사람 칼센이 노바야제믈랴의 얼음 속에서 바렌츠 일행의 오두막을 찾아냈다.'],
    ['narr', '5년 뒤에는 오두막의 화약통 안에서 바렌츠가 남긴 쪽지가 나왔다.'],
    ['narr', '그 곁에는 누구에게도 전해지지 못한 짧은 편지 한 장이 있었다.'],
    ['janblom', '아드리안, 북쪽 길은 얼음뿐이구나. 너는 남쪽 길로 가거라. 그리고 사람을 아끼는 선장이 되어라. — 아버지'],
    ['narr', '270년 늦게 닿은 편지였다. 하지만 아들은 이미 그 길을 다 간 뒤였다.'],
  ],
  // ---- 주앙 ----
  gold: () => [
    ['narr', `${HERO()}은 사금이 흐르는 골짜기에서 금을 퍼 담았다. 배가 무거워질 만큼.`],
    ['sys', Ending.reward],
    ['narr', '아버지의 무덤에 마지막 인사를 하고, 배는 서쪽으로 뱃머리를 돌렸다.'],
    ['narr', '1602년 가을, 리스본. 알메이다 가문의 문장이 다시 대문 위에 걸렸다.'],
    ['narr', '그러나 소문은 빨랐다. 스페인 왕의 관리들이 찾아와 해도를 “왕실의 것”이라며 가져갔다.'],
    ['manuel', '도련님, 해도를 빼앗겨도 괜찮으십니까?'],
    ['hero', '괜찮소. 그 섬은 해도만으로는 찾을 수 없소. 안개가 길을 열어 주어야 하니까.'],
    VIZCAINO,
  ],
  legend: () => [
    ['narr', `${HERO()}은 아버지의 무덤 앞에서 해도 여섯 조각을 꺼냈다.`],
    ['hero', '아버지, 약속하겠습니다.'],
    ['narr', '불꽃이 조각을 하나씩 삼켰다. 리스본의 다락, 모잠비크의 요새, 고아, 말라카의 바다, 나가사키, 그리고 제주.'],
    ['sys', Ending.reward],
    ['narr', '배가 서쪽으로 떠날 때 뒤를 돌아보니, 섬은 벌써 안개 속에 잠겨 있었다.'],
    VIZCAINO,
    ['narr', '그 뒤로도 많은 배가 황금의 섬을 찾아 나섰다. 그러나 아무도, 다시는 그 섬을 보지 못했다.'],
  ],
  // 안토니오가 제주에 남았을 때 (숨은 장면은 아님)
  stayed: () => [
    ['narr', '몇 해 뒤, 나가사키를 오가는 상인에게서 소식이 왔다. 제주에 남은 안토니오가 동래로 건너가 어머니를 찾았다고.'],
  ],
  home: () => [
    ['title', '숨은 장면 · 귀향'],
    ['narr', '돌아가는 길, 배는 다시 한 번 제주 남쪽 바다에 닻을 내렸다.'],
    ['sundeok', '혼저 옵서예! 정말로 다시 왔수다!'],
    ['antonio', '선장님… 여기서 내리겠습니다. 이제는 제가 집에 돌아갈 차례인 것 같습니다.'],
    ['hero', '그동안 고마웠소, 안토니오. 아니… 이제는 본래 이름으로 불러야겠군.'],
    ['antonio', '그 이름은 동래에 가서 어머니께 먼저 듣고 싶습니다.'],
    ['narr', `${HERO()}은 마을에 금 한 자루를 남겼다. 새 그물과 새 배를 위해.`],
    ['sundeok', '바다는 사람을 데려가기도 하고, 데려오기도 하수다. 할망 말이 맞았수다.'],
  ],
  rival: () => [
    ['title', '숨은 장면 · 라이벌'],
    ['narr', '1602년 봄, 암스테르담. 여러 상인 회사가 하나로 합쳐 “네덜란드 동인도회사”가 세워졌다.'],
    ['narr', '그해 동방으로 떠나는 함대의 깃발 아래, 낯익은 얼굴이 서 있었다.'],
    ['blom', '알메이다에게 전해 주시오. 그날 진 빚은 잊지 않았다고.'],
    ['blom', '다음에 만나면 대포가 아니라 장부로 겨루자고. 이제 바다는 회사들의 것이 될 테니.'],
    ['narr', '두 사람이 다시 만났는지는, 아무도 모른다.'],
  ],
};

const Ending = {
  reward: '',

  seen(){ try { return JSON.parse(localStorage.getItem(ENDING_KEY)) || {}; } catch(e) { return {}; } },
  mark(keys){ const s = this.seen(); for(const k of keys) s[k] = true; try { localStorage.setItem(ENDING_KEY, JSON.stringify(s)); } catch(e) {} },

  kind(){
    const e = save.story.flags.ending;
    if(save.hero === 'blom') return e === 'voc' ? 'voc' : 'secret';
    if(save.hero === 'emilia') return e === 'royal' ? 'royal' : 'open';
    if(save.hero === 'haegang') return e === 'west' ? 'west' : 'homesea';
    return e === 'gold' ? 'gold' : 'legend';
  },
  endStep: () => ({ blom:'b_end', emilia:'e_end', haegang:'h_end' })[save.hero] || 'c6_end',
  freeStep: () => ({ blom:'b_free', emilia:'e_free', haegang:'h_free' })[save.hero] || 'free',
  // 이번 판에 열린 숨은 장면
  hidden(){
    const f = save.story.flags, v = save.story.v || {}, out = [];
    if(save.hero === 'haegang'){
      if(f.memorial) out.push('noryang'); // 1장 나하에서 동료들의 넋을 위로함
      if(f.doyun) out.push('doyun');      // 3장 고아에서 조선 소년 도윤을 풀어 줌
      return out;
    }
    if(save.hero === 'emilia'){
      if(f.helpHaegang) out.push('east'); // 4장 류큐에서 윤해강에게 배를 구해 줌
      if(f.codex) out.push('codex');      // 2장 세비야에서 미겔 할머니의 그림책을 찾아 줌
      return out;
    }
    if(save.hero === 'blom'){
      if(f.spareJoao) out.push('jrival');   // 마지막 결투에서 주앙을 살려 줌
      if(f.widows) out.push('north');       // 1장에서 노바야제믈랴 선원 가족을 도움
      return out;
    }
    if(f.antonioStays === false && v.trust >= 80) out.push('home');
    if(f.spareBlom) out.push('rival');
    return out;
  },

  // 섬에서 선택한 뒤: 보상 → 결말 대화 → 숨은 장면 → 엔딩 화면
  play(){
    const kind = this.kind(), hid = this.hidden();
    Story.setStep(this.endStep());
    if(kind === 'west' || kind === 'homesea'){ addGold(5000); this.reward = '대상단의 총수 · 금화 +5000'; }
    else if(kind === 'gold' || kind === 'voc' || kind === 'royal'){
      const q = Math.min(20, cargoSpace());
      if(q > 0) addCargo('gold', q, 0);
      addGold(3000);
      this.reward = `금화 +3000${q > 0 ? ` · 금 ${q}상자를 실었다` : ''}`;
    } else {
      addGold(800);
      this.reward = '금은 주머니 하나만큼만 챙겼다 · 금화 +800';
    }
    persist();
    const lines = [...ENDING_LINES[kind]()];
    if(save.hero === 'joao' && save.story.flags.antonioStays === true) lines.push(...ENDING_LINES.stayed());
    for(const h of hid) lines.push(...ENDING_LINES[h]());
    Dialog.playLines(lines, () => this.show());
  },

  // 엔딩 화면: 결말 이름, 항해 기록, 엔딩 모음
  show(){
    const kind = this.kind(), hid = this.hidden();
    this.mark([kind, ...hid]);
    const seen = this.seen(), sea = seaScene();
    if(sea){ sea.gasId = null; held.L = held.R = false; sea.mapOpen = true; } // 엔딩 화면 동안 바다를 멈춤
    $('eTitle').textContent = ENDINGS[kind].nm;
    $('eDesc').textContent = ENDINGS[kind].desc;
    const days = save.day - dayOf(1600, 3, 1);
    $('eStats').innerHTML = [
      ['날짜', Calendar.fmt()], ['항해한 날', `${days}일`], ['금화', save.gold.toLocaleString()], ['배', SHIP().nm],
    ].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    const chip = ([k, e]) => `<span class="eChip${seen[k] ? ' on' : ''}${(k === kind || hid.includes(k)) ? ' now' : ''}">${seen[k] ? e.nm : '???'}</span>`;
    $('eFound').innerHTML = ENDING_ROWS.map(([h, nm]) => `<div class="eRow"><small>${nm}</small>${Object.entries(ENDINGS).filter(([, e]) => e.hero === h).map(chip).join('')}</div>`).join('');
    const n = Object.keys(ENDINGS).filter(k => seen[k]).length, all = Object.keys(ENDINGS).length;
    $('eCount').textContent = `엔딩 모음 ${n}/${all}` + (n < all ? ' · 다른 선택이나 다른 주인공으로 새 장면이 열려요' : ' · 모두 모았어요!');
    $('eNote').textContent = ENDING_NOTE[HERO_ID()];
    resetEnd(false); $('eGo').hidden = false; this.over = false;
    $('ending').hidden = false;
  },

  // 공통 엔딩: 대사 → 엔딩 화면 → 그 주인공 저장을 지움
  common(id){
    if(this.over) return; this.over = true;
    const sea = seaScene(); if(sea){ sea.gasId = null; held.L = held.R = false; sea.mapOpen = true; }
    $over.hidden = true; $port.hidden = true;
    Dialog.playLines(COMMON_LINES[id](), () => this.showCommon(id));
  },
  showCommon(id){
    this.mark([id]);
    const seen = this.seen();
    $('eTitle').textContent = ENDINGS[id].nm;
    $('eDesc').textContent = ENDINGS[id].desc;
    const days = save.day - dayOf(1600, 3, 1);
    $('eStats').innerHTML = [['날짜', Calendar.fmt()], ['항해한 날', `${days}일`], ['금화', save.gold.toLocaleString()], ['주인공', HEROES[HERO_ID()].nm]]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    const chip = ([k, e]) => `<span class="eChip${seen[k] ? ' on' : ''}${k === id ? ' now' : ''}">${seen[k] ? e.nm : '???'}</span>`;
    $('eFound').innerHTML = ENDING_ROWS.map(([h, nm]) => `<div class="eRow"><small>${nm}</small>${Object.entries(ENDINGS).filter(([, e]) => e.hero === h).map(chip).join('')}</div>`).join('');
    const n = Object.keys(ENDINGS).filter(k => seen[k]).length, all = Object.keys(ENDINGS).length;
    $('eCount').textContent = `엔딩 모음 ${n}/${all}`;
    $('eNote').textContent = `${HEROES[HERO_ID()].nm}의 이번 항해 기록은 지워졌어요. 처음 화면에서 새로 시작할 수 있어요.`;
    // 저장 지우기 (다른 주인공 저장과 엔딩 모음은 남음)
    saveLocked = true; store.del(SAVE_KEY);
    $('eGo').hidden = true; endArmed = true; $('eRestart').textContent = '처음 화면으로'; $('eRestart').classList.remove('danger');
    $('ending').hidden = false;
  },
};

// ---------- 패배·굶주림 뒤 · 1625년 · 은퇴 ----------
// 해전 패배(침몰·백병전) 또는 선원이 모두 쓰러지면:
//  · 자유 항해 중(이야기를 다 끝낸 뒤)이거나, 금화의 10% + 장착한 장비 4가지 판 값이 800 이하면 → 공통 배드 엔딩
//  · 아니면 1년 뒤 시작 도시에서 다시: 금화 10%, 장착한 장비 4가지만 남음. 배·짐·물건을 잃고,
//    처음부터 함께한 동료와 이야기 동료 말고는 모두 죽음
const Fate = {
  free: () => ['free', 'b_free', 'e_free', 'h_free', 'c6_end', 'b_end', 'e_end', 'h_end'].includes(save.story.step),
  keepGold: () => Math.floor(save.gold * 0.1),
  worth(){ return this.keepGold() + Object.values(save.eq).filter(Boolean).reduce((a, id) => a + Items.sellPrice(id), 0); },
  keepMates(){ const H = HEROES[HERO_ID()]; return save.mates.filter(id => H.mates.includes(id) || id === 'antonio' || id === 'yasube' || id === 'miguel' || id === 'marguerite'); },
  lost(kind, title){
    if(this.busy || Ending.over) return; this.busy = true;
    const sea = seaScene(); if(sea && sea.player) sea.player.alive = false;
    const bad = kind === 'hunger' ? 'bad_hunger' : 'bad_sea';
    if(this.free() || this.worth() <= 800){ setTimeout(() => Ending.common(bad), 900); return; }
    const dead = save.mates.filter(id => !this.keepMates().includes(id)).map(id => CHARS[MATES[id].ch].nm);
    $('overTitle').textContent = title || (kind === 'hunger' ? '선원이 모두 쓰러졌습니다' : '침몰했습니다');
    $('overSub').innerHTML = `배와 짐, 가진 물건을 모두 잃었어요.${dead.length ? `<br>${dead.join(', ')}은(는) 돌아오지 못했어요.` : ''}
      <br>1년 뒤 ${portName(HEROES[HERO_ID()].start)}에서 금화 ${this.keepGold()}와 장착한 장비만으로 다시 시작해요.`;
    $over.hidden = false;
  },
  regroup(){
    const H = HEROES[HERO_ID()], keep = this.keepMates();
    save.dead = [...new Set([...(save.dead || []), ...save.mates.filter(id => !keep.includes(id))])];
    save.mates = keep;
    for(const [k, v] of Object.entries(save.seats)) if(!keep.includes(v)) delete save.seats[k];
    const lostMaps = Maps.ids().filter(id => save.inv[id]); // 잃은 보물지도는 다시 아무 항구 잡화점·탐험지로
    save.gold = this.keepGold(); save.inv = {}; clearCargo(); save.hurt = 0;
    Maps.lost(lostMaps);
    save.sup = { food:0, water:0, w:0, h:0 };
    save.noShip = !save.rental; save.up.hull = 0; save.roomLv = 0; // 빌린 정크는 상단이 다시 빌려줌
    save.lastPort = H.start; save.day += 365; save.cond = 80; Cap.full(); save.wageDue = 0; Econ.check({ pay:false }); // 쉬는 1년 동안 급료는 없음 // 1년 쉬고 다시 시작: 선장 체력도 회복
    const sea = seaScene(); if(sea && sea.player) sea.player.crew = 0;
    save.crewN = 0; persist();
    this.busy = false; $over.hidden = true;
    sea.scene.restart();
    setTimeout(() => this.checkTime(), 1500);
  },
  // 1625년이 되면 끝
  checkTime(){
    if(this.timeUp || Ending.over || save.day < dayOf(1625, 1, 1)) return;
    this.timeUp = true;
    const go = () => Dialog.open() ? setTimeout(go, 500) : Ending.common('bad_time');
    setTimeout(go, 300);
  },
  // 시작 도시에서 금화 10만이면 은퇴를 물어봄 (한 번 거절하면 다시 묻지 않음)
  retireAsk(p){
    if(save.retireNo || Ending.over || p.id !== HEROES[HERO_ID()].start || save.gold < 100000) return false;
    Dialog.playLines([
      ['narr', `금고의 금화가 10만 닢을 넘었다. ${p.nm} 부두에 서니, 이제 바다를 내려놓아도 되겠다는 생각이 든다.`],
      { choice:[
        { t:'은퇴한다', reply:[{ run:() => { setTimeout(() => Ending.common('retire'), 50); return []; } }] },
        { t:'아직 바다가 부른다', reply:[{ run:() => { save.retireNo = true; persist(); return [['narr', '…아직은 아니다. 수평선 너머에 볼 것이 남아 있다.']]; } }] },
      ] },
    ]);
    return true;
  },
};

let endArmed = false;
function resetEnd(on){ endArmed = on; $('eRestart').textContent = on ? '정말 지울까요? 한 번 더 누르면 처음부터' : '처음부터 다시'; $('eRestart').classList.toggle('danger', on); }

// 계속 항해하기: 엔딩 뒤 자유 항해
$('eGo').addEventListener('click', () => {
  $('ending').hidden = true;
  const sea = seaScene(); if(sea) sea.mapOpen = false;
  Story.setStep(Ending.freeStep());
});
$('eRestart').addEventListener('click', () => {
  if(!endArmed){ resetEnd(true); return; }
  if(Ending.over){ location.hash = ''; location.reload(); return; } // 공통 엔딩: 저장은 이미 지움
  location.hash = 'reset=' + HERO_ID(); location.reload(); // 이 주인공 저장만 지우고 제목 화면으로
});
