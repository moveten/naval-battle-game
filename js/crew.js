// ================= 동료와 자리 =================
// · 배마다 앉힐 수 있는 자리 수가 다름 (SHIPS의 seats)
// · 자리 6종, 앉은 동료의 능력치만큼 효과가 남
// · 동료는 항구 주점에서 만나 고용 (조건이 있는 동료도 있음)

const SKILLS = { nav:'항해', bat:'전투', gun:'포술', sur:'측량', eye:'관측', trd:'교역', ck:'요리' };
const SEATS = [
  { id:'nav',  nm:'항해사', sk:'nav', ds:n => `속도·회전 +${3*n}%` },
  { id:'bos',  nm:'갑판장', sk:'bat', ds:n => `백병전 아군 +${n}명` },
  { id:'gun',  nm:'포술장', sk:'gun', ds:n => `포탄 피해 +${5*n}% · 장전 ${4*n}% 빠르게` },
  { id:'sur',  nm:'측량사', sk:'sur', ds:n => `배 위치를 ${surStep(n)}° 단위로 앎 · 탐험 성공 +${5*n}%` },
  { id:'look', nm:'파수꾼', sk:'eye', ds:n => `항구·탐험지 찾는 거리 +${10*n}% · 발견 보상 +${25*n}%` },
  { id:'pur',  nm:'주계장', sk:'trd', ds:n => `살 때 ${2*n}% 싸게 · 팔 때 ${2*n}% 비싸게` },
  { id:'cook', nm:'요리사', sk:'ck',  ds:n => `식량·물 ${3*n}% 덜 먹음` },
];
const SEAT = Object.fromEntries(SEATS.map(s => [s.id, s]));
// 측량사 능력이 높을수록 위치를 촘촘히 앎: 측량 n이면 (9-n)/2도 단위 (8 이상은 0.5도, 측량사가 없으면 ???)
const surStep = n => (9 - Math.min(8, Math.max(1, n))) / 2;
// 동료 능력치 = 기본 + 곁가지 이야기 보상으로 오른 만큼 (side.js)
const mateSk = (id, k) => (MATES[id].sk[k] || 0) + (((save.mateUp || {})[id] || {})[k] || 0);

// 동료 능력치 한 줄 (고용 전에 보여 줌)
function mateStatText(id){
  const m = MATES[id], sk = Object.entries(SKILLS).map(([k, nm]) => `${nm} ${mateSk(id, k)}`).join(' · ');
  const best = (SEATS.find(s => s.id === m.best) || {}).nm;
  return `${CHARS[m.ch].nm}의 능력 · ${sk}${best ? ` · 잘 맞는 자리: ${best}` : ''} · 고용비 금화 ${Crew.fee(id)}`;
}
const FIRE_COST = 300; // 해고할 때 주는 돈
const REHIRE_DAYS = 183, REHIRE_FEE = 500; // 해고한 동료: 6개월 뒤 다시 나타남 · 다시 고용비
// 동료 · port: 만나는 항구 · fee: 고용비 · cond: 고용 조건 · best: 처음 앉을 자리
const MATES = {
  manuel:  { ch:'manuel', from:'리스본', best:'nav', sk:{ nav:3, bat:2, gun:2, sur:2, trd:1, ck:1 },
    ds:'아버지의 옛 갑판장. 바다를 손바닥처럼 안다.' },
  cornelis:{ ch:'cornelis', from:'암스테르담', best:'nav', sk:{ nav:3, bat:2, gun:2, sur:3, trd:1, ck:1 },
    ds:'바렌츠 원정에서 살아 돌아온 늙은 갑판장. 얼음 바다도 견딘 사람이다.' },
  yasube:  { ch:'yasube', from:'이즈', best:'sur', sk:{ nav:3, bat:1, gun:1, sur:4, trd:1, ck:3 },
    ds:'이즈 바다의 어부. 검은 해류(구로시오)를 잘 안다.' },
  // 윤해강의 처음 동료 · 이야기 동료
  nabi:    { ch:'nabi', from:'류큐', best:'nav', sk:{ nav:3, bat:1, gun:1, sur:2, trd:2, ck:2 },
    ds:'아버지의 무역선을 따라 명나라와 시암을 오가며 자란 류큐 여인. 사쓰마에서 해강을 숨겨 데려왔다.' },
  marguerite:{ ch:'marguerite', from:'생말로', best:'pur', sk:{ nav:2, bat:2, gun:1, sur:3, trd:4, ck:1 },
    ds:'프랑스 생말로 상인 집안의 딸. 남자 옷을 입고 세상을 돌며 동쪽 끝 바다 지도를 찾는다.' },
  // 에밀리아나의 처음 동료 · 이야기 동료
  ramon:   { ch:'ramon', from:'하바나', best:'nav', sk:{ nav:3, bat:2, gun:2, sur:1, trd:1, ck:2 },
    ds:'디에고 벨레스의 배를 몰던 바스크 출신 늙은 키잡이. 지도는 못 읽어도 바다는 읽는다.' },
  miguel:  { ch:'miguel', from:'베라크루스', best:'sur', sk:{ nav:1, bat:1, gun:1, sur:4, trd:2, ck:2 },
    ds:'디에고와 함께 누에바 에스파냐의 지도를 그린 나우아 화가. 그림 글자와 별 기호를 읽는다.' },
  antonio: { ch:'antonio', from:'고아', best:'pur', sk:{ nav:1, bat:2, gun:1, sur:2, trd:4, ck:2 },
    ds:'조선말·일본말·포르투갈 말을 하는 통역. 흥정을 잘한다.' },
  ines:    { ch:'ines', from:'마데이라', port:'madeira', fee:100, best:'cook', sk:{ nav:1, bat:1, gun:1, sur:1, trd:2, ck:4 },
    ds:'마데이라 주점의 요리사. 절인 고기와 마른 비스킷도 맛있게 만든다.',
    meet:[
      ['narr', '주점 구석에서 큰 솥을 젓던 여인이 국자를 내려놓는다.'],
      ['ines', '배 타는 양반이죠? 바다에서 매일 마른 비스킷만 먹다간 선원들이 다 떠나요.'],
      ['ines', '저를 태워 주면 같은 식량으로도 훨씬 오래 버티게 해 드릴게요.'],
    ] },
  horhe:   { ch:'horhe', from:'세비야', port:'seville', fee:300, best:'gun', sk:{ nav:1, bat:3, gun:4, sur:1, trd:1, ck:1 },
    ds:'1588년 무적함대에서 살아 돌아온 스페인 포수.',
    meet:() => [
      ['narr', '과달키비르 강가의 선술집. 화약 냄새가 밴 사내가 술잔을 내려놓는다.'],
      ['horhe', '1588년, 무적함대에서 영국 대포를 피해 살아 돌아왔지.'],
      save.hero === 'blom'
        ? ['horhe', '네덜란드 놈 밑이라도 상관없어. 스페인 왕한테 받은 건 빈 지갑뿐이었으니까.']
        : save.hero === 'haegang'
        ? ['horhe', '동양 정크선 선장이라고? 하하, 대포를 제대로 쏘게만 해 준다면 어느 배든 상관없지.']
        : save.hero === 'emilia'
        ? ['horhe', '같은 스페인 사람이군. 여자 선장이라도 상관없어. 대포를 제대로 쏘게만 해 준다면.']
        : ['horhe', '포르투갈 배라도 상관없어. 대포를 제대로 쏠 줄 아는 선장 밑이라면.'],
    ] },
  marco:   { ch:'marco', from:'베네치아', port:'venice', fee:500, best:'sur', sk:{ nav:2, bat:1, gun:1, sur:5, trd:2, ck:1 },
    ds:'베네치아의 지도 제작자. 세상의 빈칸을 모두 채우고 싶어 한다.',
    cond:{ t:'항구 8곳 이상 발견', ok:() => Object.keys(save.found).length >= 8 },
    meet:[
      ['narr', '운하가 보이는 창가. 지도를 펼친 젊은이가 컴퍼스를 굴리고 있다.'],
      ['marco', '먼바다에서 왔다고요? 내 지도엔 아직 빈칸이 너무 많아요.'],
    ],
    no:[['marco', '하지만 바다를 많이 본 선장이어야 해요. 항구를 여덟 곳은 다녀오세요.']],
    yes:[['marco', '이 정도면 됐어요. 당신 배에서 세상 끝까지 지도를 그리고 싶어요.']] },
  ibrahim: { ch:'ibrahim', from:'몸바사', port:'mombasa', fee:400, best:'nav', sk:{ nav:4, bat:2, gun:1, sur:3, trd:1, ck:1 },
    ds:'스와힐리 해안의 항해사 집안. 인도양 계절풍을 잘 안다.',
    cond:{ t:'식량·물을 30일치 이상 싣는 배 (선원 가득 기준 · 조선소 공간 나누기)', ok:() => Supply.cap() / (stat.crew() / Admin.get('eatN')) >= 30 },
    meet:[
      ['narr', '몸바사 부두. 흰 모자를 쓴 노련한 뱃사람이 바다를 가리킨다.'],
      ['ibrahim', '우리 할아버지는 백 년 전, 포르투갈 배를 인도까지 이끈 항해사였소.'],
    ],
    no:[['ibrahim', '하지만 그런 조각배로는 인도양을 못 건너오. 더 큰 배를 타고 오시오.']],
    yes:[['ibrahim', '계절풍을 아는 사람이 필요하다면, 내가 키를 잡겠소.']] },
  farhad:  { ch:'farhad', from:'호르무즈', port:'hormuz', fee:400, best:'pur', sk:{ nav:1, bat:1, gun:1, sur:2, trd:5, ck:2 },
    ds:'페르시아 상인. 같은 물건도 더 싸게 사고 더 비싸게 판다.',
    cond:{ t:'금화 1500닢 이상 가진 선장', ok:() => save.gold >= 1500 },
    meet:[
      ['narr', '호르무즈의 시장. 비단옷을 입은 상인이 주판알을 튕긴다.'],
      ['farhad', '나는 파르하드. 같은 물건도 나는 더 싸게 사고 더 비싸게 팔지.'],
    ],
    no:[['farhad', '하지만 가난한 선장 밑에선 일하지 않소. 금화 1500닢은 있어야지.']],
    yes:[['farhad', '그 정도 재산이면 장부를 맡아 볼 만하군.']] },
  aman:    { ch:'aman', from:'말라카', port:'malacca', fee:400, best:'bos', sk:{ nav:3, bat:3, gun:2, sur:2, trd:1, ck:2 },
    ds:'말라카 해협의 물길과 해적 소굴을 다 아는 말레이 뱃사람.',
    meet:[
      ['narr', '해협이 내려다보이는 부두. 머리에 천을 두른 사내가 웃는다.'],
      ['aman', '이 해협의 물길은 내 손바닥이오. 해적이 어디 숨는지도 알지.'],
      ['aman', '칼 쓰는 것도 자신 있소. 갑판을 맡길 사람이 필요하지 않소?'],
    ] },
  shinsuke:{ ch:'shinsuke', from:'나가사키', port:'nagasaki', fee:600, best:'bos', sk:{ nav:1, bat:5, gun:2, sur:1, trd:1, ck:1 },
    ds:'세키가하라에서 진 쪽의 떠돌이 무사. 칼솜씨가 뛰어나다.',
    cond:{ t:'세키가하라 전투(1600년 10월) 뒤', ok:() => !!(save.hist && save.hist.sekigahara) },
    meet:[['narr', '나가사키 주점. 칼을 찬 무사 몇이 동쪽에서 오는 소식에 귀를 기울이고 있다.']],
    no:[['sys', '아직은 아무도 배에 타려 하지 않는다. (일본에 큰 전쟁이 난 뒤에 다시 와 보세요)']],
    yes:[
      ['narr', '주점 구석, 낡은 칼을 품은 무사가 홀로 술을 마시고 있다.'],
      ['shinsuke', '세키가하라에서 우리 편이 졌소. 이제 섬길 주군도, 돌아갈 곳도 없지.'],
      ['shinsuke', '바다 건너 어디라도 좋소. 이 칼을 쓸 곳이 있다면.'],
    ] },
  linmei:  { ch:'linmei', from:'월항', port:'yuegang', fee:500, best:'nav', sk:{ nav:3, bat:2, gun:2, sur:3, trd:3, ck:1 },
    ds:'아버지의 정크선을 물려받은 월항의 여선장. 동쪽 바다를 잘 안다.',
    cond:{ get t(){ return save.hero === 'haegang' ? '임씨 상단에서 독립한 선장' : save.hero === 'emilia' ? '류큐 앞바다에서 사쓰마 배를 물리친 선장' : save.hero === 'blom' ? '포르투갈 선장 주앙을 한 번이라도 이긴 선장' : '네덜란드 선장 블롬을 한 번이라도 이긴 선장'; }, ok:() => { const f = save.story.flags; if(save.hero === 'haegang') return !!f.free; if(save.hero === 'emilia') return !!f.down_esatsuma; const k = save.hero === 'blom' ? 'joao' : 'blom'; return !!(f['down_' + k + '1'] || f['down_' + k + '2'] || f['down_' + k + '3']); } }, // 3장이든 4장이든 한 번 이기면 됨
    meet:[
      ['narr', '월항의 정크선 부두. 붉은 돛 아래 젊은 여인이 선원들에게 지시를 내린다.'],
      ['linmei', '아버지 배를 물려받아 이 바다를 오간 지 5년이야.'],
    ],
    no:() => save.hero === 'haegang'
      ? [['linmei', '임씨 상단 배를 빌려 모는 선장이라고? 남의 배 선장한테는 안 타. 독립하면 다시 와.']]
      : save.hero === 'emilia'
      ? [['linmei', '난 아무 배에나 타지 않아. 류큐 바다에서 사쓰마 무사들을 혼내 준 선장이라면 모를까.']]
      : save.hero === 'blom'
      ? [['linmei', '난 아무 배에나 타지 않아. 요즘 이 바다를 휘젓는 포르투갈 선장 주앙, 그 사람을 이긴 선장이라면 모를까.']]
      : [['linmei', '난 아무 배에나 타지 않아. 요즘 이 바다를 휘젓는 네덜란드 선장 블롬, 그 사람을 이긴 선장이라면 모를까.']],
    yes:() => [['linmei', save.hero === 'haegang' ? '임 대인한테서 독립했다고? 대단하네. 좋아, 당신 배라면 타 줄게.' : save.hero === 'emilia' ? '사쓰마 놈들을 쫓아냈다고? 좋아, 당신 배라면 타 줄게. 동쪽 바다는 내가 안내하지.' : `${save.hero === 'blom' ? '주앙' : '블롬'}을 이겼다고? 좋아, 당신 배라면 타 줄게. 동쪽 바다는 내가 안내하지.`]] },
  // 신대륙: 산토도밍고의 타이노 여인 · 관측이 뛰어남
  yara:    { ch:'yara', from:'산토도밍고', port:'santodomingo', fee:450, best:'look', sk:{ nav:2, bat:1, gun:1, sur:2, trd:1, ck:2 },
    ds:'에스파뇰라에서 자란 타이노 여인. 진주 바다에서 잠수하며 자라 누구보다 먼 수평선을 본다.',
    meet:[
      ['narr', '산토도밍고 부두 끝. 맨발의 젊은 여인이 수평선을 가리킨다.'],
      ['yara', '저기, 돛이 셋. 아직 당신들 눈엔 안 보이겠지만.'],
      ['yara', '나는 야라. 마르가리타 진주 바다에서 잠수하며 자랐어. 망대에 올려 주면 누구보다 먼저 땅과 배를 찾아 줄게.'],
    ] },
  // ---- v.0008 새 동료 5명 ----
  murad:   { ch:'murad', from:'알제', port:'algiers', fee:550, best:'bos', sk:{ nav:2, bat:5, gun:2, sur:1, trd:1, ck:1 },
    ds:'알제의 바르바리 해적선에서 잔뼈가 굵은 사내. 갤리선 위 칼싸움이라면 누구에게도 지지 않는다.',
    meet:[
      ['narr', '초승달 간판 아래, 팔뚝에 흉터가 가득한 사내가 칼날을 숫돌에 갈고 있다.'],
      ['murad', '나는 무라드. 열두 살부터 해적선 갑판에서 자랐소.'],
      ['murad', '해적질은 이제 지겹소. 정직한 배에서 칼을 쓰고 싶군. 단, 품삯은 두둑이.'],
    ] },
  edward:  { ch:'edward', from:'런던', port:'london', fee:500, best:'sur', sk:{ nav:3, bat:1, gun:3, sur:4, trd:1, ck:1 },
    ds:'드레이크 함대에서 세상을 한 바퀴 돈 영국 항해사. 별을 재는 솜씨가 뛰어나다.',
    cond:{ t:'해적선 10척 이상 처치한 선장', ok:() => (save.kills || 0) >= 10 },
    meet:[
      ['narr', '백조와 왕관 주점. 낡은 직각기를 만지작거리던 노신사가 고개를 든다.'],
      ['edward', '에드워드요. 젊을 때 드레이크 경의 골든 하인드호를 타고 세상을 한 바퀴 돌았지.'],
    ],
    no:[['edward', '하지만 늙은 몸을 아무 배에나 맡길 순 없소. 해적선 열 척쯤은 혼내 준 선장이라면 모를까.']],
    yes:[['edward', '소문 들었소. 해적들이 당신 돛만 보면 달아난다지. 좋소, 내 직각기를 당신 배에서 쓰겠소.']] },
  kannan:  { ch:'kannan', from:'코친', port:'cochin', fee:350, best:'cook', sk:{ nav:1, bat:1, gun:1, sur:1, trd:3, ck:5 },
    ds:'말라바르 해안의 요리사. 후추와 계피 한 줌으로 상한 고기도 먹을 만하게 만든다.',
    meet:[
      ['narr', '후추 냄새가 진동하는 부엌. 땀을 닦던 사내가 국자를 내민다.'],
      ['kannan', '한 숟갈 드셔 보시오. …어떻소? 나는 칸난, 이 해안에서 제일가는 요리사요.'],
      ['kannan', '배 위에서도 이 맛을 낼 수 있소. 향신료만 조금 실어 준다면.'],
    ] },
  taru:    { ch:'taru', from:'류큐', port:'ryukyu', fee:500, best:'nav', sk:{ nav:4, bat:1, gun:1, sur:3, trd:2, ck:2 },
    ds:'명나라와 시암을 오가는 류큐 무역선의 키잡이. 섬과 섬 사이 물길을 별처럼 외운다.',
    cond:{ t:'항구 15곳 이상 발견', ok:() => Object.keys(save.found).length >= 15 },
    meet:[
      ['narr', '나하 항구. 붉은 기와 지붕 아래, 햇볕에 그을린 젊은이가 해도를 접고 있다.'],
      ['taru', '나는 다루. 진공선을 타고 푸젠과 시암을 몇 번이나 오갔지.'],
    ],
    no:[['taru', '그런데 바다를 많이 모르는 선장이라면 곤란해. 항구를 열다섯 곳은 다녀 보고 와.']],
    yes:[['taru', '이만큼 다녔으면 진짜 뱃사람이네. 좋아, 키는 내게 맡겨.']] },
  pedro:   { ch:'pedro', from:'포르투벨류', port:'portobelo', fee:450, best:'bos', sk:{ nav:2, bat:4, gun:3, sur:1, trd:1, ck:1 },
    ds:'스페인 노예 농장에서 도망쳐 밀림 마을에서 자란 시마론. 밀림과 바다 양쪽 싸움을 다 안다.',
    meet:[
      ['narr', '노새 행렬이 지나는 부두 뒷골목. 키 큰 사내가 벽에 기대 바다를 보고 있다.'],
      ['pedro', '페드로라고 하오. 이 도시 사람들은 나를 도망친 노예라고 부르지.'],
      ['pedro', '난 누구의 것도 아니오. 다만 바다로 나가고 싶소. 싸움이라면 자신 있소.'],
    ] },
};

// 관측(파수꾼): 먼 수평선의 돛과 해안을 먼저 알아보는 눈
const EYE = { nabi:3, marguerite:2, ramon:2, miguel:3, manuel:3, cornelis:3, yasube:4, antonio:1, ines:1, horhe:2, marco:2, ibrahim:3, farhad:1, aman:4, shinsuke:3, linmei:3, yara:5, murad:2, edward:3, kannan:1, taru:3, pedro:4 };
for(const [id, v] of Object.entries(EYE)) if(MATES[id]) MATES[id].sk.eye = v;

// 주점 주인이 먼저 알려 주는 말 (이 말을 들어야 그 동료와 이야기할 수 있음)
const MATE_TV = {
  ines:    '혹시 이네스를 아시오? 저기 큰 솥 젓는 여자요. 마른 비스킷도 그 손을 거치면 잔칫상이 된다니까.',
  horhe:   '혹시 호르헤라는 포수 아시오? 무적함대에서 살아 돌아온 사람이라오. 저 구석에서 화약 냄새 풍기는 사내요.',
  marco:   '베네치아의 지도쟁이 마르코를 아시오? 창가에서 컴퍼스 굴리는 젊은이요. 먼바다 이야기라면 눈을 반짝이지.',
  ibrahim: '이브라힘 영감을 아시오? 할아버지가 바스쿠 다 가마의 배를 인도까지 이끌었다는 집안이오.',
  farhad:  '파르하드라는 상인 아시오? 주판알 튕기는 소리만 들어도 금화가 불어난다는 사람이오. 다만 콧대가 높지.',
  aman:    '아만을 아시오? 해협 물길이며 해적 소굴이며 모르는 게 없는 사람이오. 저기 머리에 천 두른 사내요.',
  shinsuke:'요즘 칼 찬 떠돌이 무사들이 자주 오는데… 신스케라는 무사를 아시오? 칼솜씨가 대단하다더군.',
  linmei:  '린메이 선장을 아시오? 아버지 정크선을 물려받은 여선장이오. 웬만한 선장은 눈에도 안 차 한다오.',
  yara:    '야라라는 아가씨를 아시오? 부두 끝에서 늘 수평선을 보는 타이노 여인이오. 그 눈은 매보다 밝다오.',
  murad:   '무라드를 아시오? 해적선에서 자란 사내인데, 이제 손 씻고 정직한 배를 찾는다오. 칼 하나는 알제 최고지.',
  edward:  '에드워드 영감을 아시오? 드레이크 경과 세상을 한 바퀴 돈 항해사라오. 별 재는 솜씨가 런던 제일이지.',
  kannan:  '칸난을 아시오? 이 동네 제일가는 요리사요. 그 사람 카레 한 그릇이면 뱃멀미도 낫는다니까.',
  taru:    '다루를 아시오? 진공선 키를 잡던 젊은이요. 섬과 섬 사이 물길을 별처럼 외운다오.',
  pedro:   '페드로를 아시오? 농장에서 도망쳐 밀림에서 자란 사내요. 싸움이라면 이 도시 병사들도 피해 다니지.',
};
const Crew = {
  init(){
    const H = HEROES[HERO_ID()];
    if(!Array.isArray(save.mates)) save.mates = [...H.mates];
    if(!save.seats) save.seats = { ...H.seats };
    this.sync();
  },
  has: id => save.mates.includes(id),
  idle: () => save.mates.filter(id => !Object.values(save.seats || {}).includes(id)).length, // 자리 없이 쉬는 동료 수
  max: () => SHIP().seats + ((save.roomLv || 0) >= 2 ? 1 : 0), // 선창을 두 단계 모두 넓히면 자리 +1
  used: () => SEATS.filter(s => save.seats[s.id]).length,
  seatOf: mateId => (SEATS.find(s => save.seats[s.id] === mateId) || {}).id,
  // 자리 효과 = 앉은 동료의 그 자리 능력치
  val(seatId){ const m = save.seats[seatId]; return m && this.has(m) ? mateSk(m, SEAT[seatId].sk) : 0; },

  // 이야기에 따라 동료가 들어오고 나감
  //  · 안토니오: 주앙 3장 고아에서 합류, 5장에서 제주에 남으면 떠남
  //  · 야스베에: 블롬 5장 사카이에서 합류
  sync(){
    const idx = id => Object.keys(STEPS).indexOf(id), cur = idx(save.story.step);
    const STORY_MATES = [
      { id:'antonio', hero:'joao', after:'c3_goa', gone:() => save.story.flags.antonioStays === true },
      { id:'yasube',  hero:'blom', after:'b5_sakai' },
      { id:'miguel',  hero:'emilia', after:'e2_hire' }, // 에밀리아나 2장 베라크루스에서 고용
      { id:'marguerite', hero:'haegang', after:'h4_hire' }, // 윤해강 4장 아덴에서 고용
    ];
    for(const sm of STORY_MATES){
      const want = HERO_ID() === sm.hero && cur > idx(sm.after) && !(sm.gone && sm.gone());
      if(want && !this.has(sm.id)) this.join(sm.id, true);
      if(!want && this.has(sm.id)){ save.mates = save.mates.filter(m => m !== sm.id); this.clearMate(sm.id); }
    }
    this.fit(); persist();
  },
  // 배가 작아지면 자리 순서대로 넘치는 동료를 쉬게 함
  fit(){
    let n = 0, off = [];
    for(const s of SEATS) if(save.seats[s.id]){ if(++n > this.max()){ off.push(MATES[save.seats[s.id]]); delete save.seats[s.id]; } }
    return off;
  },
  clearMate(id){ for(const s of SEATS) if(save.seats[s.id] === id) delete save.seats[s.id]; },

  // 자리에 앉히기 (다른 자리에 있던 동료면 옮김, 자리가 없으면 false)
  seat(seatId, mateId){
    const from = this.seatOf(mateId);
    if(!save.seats[seatId] && !from && this.used() >= this.max()) return false;
    this.clearMate(mateId);
    save.seats[seatId] = mateId; persist(); return true;
  },
  unseat(seatId){ delete save.seats[seatId]; persist(); },

  // 동료 합류 + 빈자리에 자동으로 앉힘
  join(id, quiet){
    if(this.has(id)) return;
    save.mates.push(id);
    const m = MATES[id], nm = CHARS[m.ch].nm;
    let at = null;
    if(this.used() < this.max()){
      const free = SEATS.filter(s => !save.seats[s.id]);
      const pick = free.find(s => s.id === m.best) || free.sort((a, b) => (m.sk[b.sk] || 0) - (m.sk[a.sk] || 0))[0];
      if(pick){ save.seats[pick.id] = id; at = pick.nm; }
    }
    persist();
    if(!quiet) toast(at ? `${nm} 합류! ${at} 자리에 앉았어요` : `${nm} 합류! 자리가 꽉 차서 쉬는 중이에요 (⚓ 배에서 바꿀 수 있어요)`);
  },

  // 처음부터 함께한 동료와 이야기 동료(안토니오·야스베에)는 고용 수 제한·해고에서 빠짐
  core(id){ return HEROES[HERO_ID()].mates.includes(id) || ['antonio', 'yasube', 'miguel', 'marguerite'].includes(id); },
  others(){ return save.mates.filter(id => !this.core(id)); },
  canHire(){ return this.others().length < this.max() + 3; }, // 나머지 동료는 자리 + 3명보다 적을 때만 더 태움 (이미 많아도 내보내지는 않음)
  fire(id){
    if(this.core(id) || !this.has(id) || save.gold < FIRE_COST) return false;
    addGold(-FIRE_COST); save.mates = save.mates.filter(m => m !== id); this.clearMate(id); (save.fired || (save.fired = {}))[id] = save.day; persist(); return true;
  },
  // 이 항구 주점에 있는, 아직 태우지 않은 동료
  here(portId){ const e = Object.entries(MATES).find(([id, m]) => m.port === portId && !this.has(id) && !(save.dead || []).includes(id) && !this.away(id)); return e ? e[0] : null; }, // 죽은 동료는 다시 못 만남
  // 해고한 동료는 6개월(183일) 뒤에 원래 도시 주점에 다시 나타남 · 다시 고용하려면 금화 500
  away(id){ const d = (save.fired || {})[id]; return d !== undefined && save.day < d + REHIRE_DAYS; },
  fee(id){ return (save.fired || {})[id] !== undefined ? REHIRE_FEE : MATES[id].fee; },
};

// ---------- 주점에서 만나기 ----------
// 주점 주인이 먼저 그 사람 이야기를 해 줘야(MATE_TV) 이야기를 나눌 수 있음
const tvHeard = id => !!(save.tvHeard || {})[id];
function renderMeetBtn(){
  const p = seaScene().inPort, id = p && Crew.here(p.id), b = $('pMeet');
  b.hidden = !id || (!tvHeard(id) && !!MATE_TV[id]); if(b.hidden) return;
  const nm = CHARS[MATES[id].ch].nm;
  b.textContent = `👤 ${nm}${josa(nm, '과', '와')} 이야기하기`;
}
$('pMeet').addEventListener('click', () => {
  const p = seaScene().inPort, id = p && Crew.here(p.id); if(!id) return;
  const m = MATES[id], nm = CHARS[m.ch].nm, ok = !m.cond || m.cond.ok();
  const val = v => typeof v === 'function' ? v() : (v || []); // 주인공에 따라 대사가 다른 동료
  const lines = [...val(m.meet)];
  lines.push(['sys', mateStatText(id)]); // 고용하기 전에 능력치 보여 주기
  if(!ok){ lines.push(...val(m.no), ['sys', `고용 조건: ${m.cond.t}`]); }
  else if(!Crew.canHire()){ // 동료가 너무 많음 → 처음부터 함께한 동료가 말림
    const core = HEROES[HERO_ID()].mates[0];
    lines.push(...val(m.yes), [core, `선장, 지금 배에 동료가 너무 많아요. 자리는 ${Crew.max()}개뿐인데 쉬는 사람만 늘면 다툼이 납니다.`],
      [core, '새 사람을 태우려면 먼저 누군가와 작별하셔야겠어요. (⚓ 배 화면에서 해고할 수 있어요)'],
      ['sys', `처음 동료·이야기 동료를 뺀 동료가 자리 수 + 3 (${Crew.max() + 3}명)보다 적어야 더 고용할 수 있어요 · 지금 ${Crew.others().length}명`]);
  }
  else {
    lines.push(...val(m.yes));
    lines.push({ choice:[
      save.gold >= Crew.fee(id)
        ? { t:`${nm}${eul(nm)} 고용한다 · 금화 ${Crew.fee(id)}`, reply:[{ run:() => { addGold(-Crew.fee(id)); if(save.fired) delete save.fired[id]; Crew.join(id); return [['sys', `${nm}${ga(nm)} 배에 올랐다`]]; } }] }
        : { t:`(금화 ${Crew.fee(id)}닢이 모자라다)`, reply:[['sys', `고용비 금화 ${Crew.fee(id)}닢을 모아서 다시 오세요.`]] },
      { t:'다음에 오겠다', reply:[] },
    ]});
  }
  $port.hidden = true;
  Dialog.playLines(lines, () => { portStatus(); $port.hidden = false; });
});

// ---------- 배 상태창 ----------
let roomSeat = null; // 고른 자리
let roomFire = null; // 해고 확인 중인 동료
const face = ch => `<span class="rFace">${portrait(CHARS[ch])}</span>`;
const skillLine = (id, hi) => Object.entries(SKILLS).map(([k, nm]) => `<span class="${k === hi ? 'hi' : ''}">${nm} ${mateSk(id, k)}</span>`).join('');

function openRoom(){
  const sea = seaScene(); if(!sea) return;
  sea.roomOpen = true; sea.gasId = null; held.L = held.R = false;
  roomSeat = null; roomFire = null; renderRoom(); showRoomTab('seats');
  $('shipRoom').hidden = false;
}
function closeRoom(){
  $('shipRoom').hidden = true;
  const sea = seaScene(); sea.roomOpen = false;
  if(sea.inPort) portStatus();
}
function renderRoom(){
  const sea = seaScene(), pl = sea.player, sh = SHIP(), lat = sea.inPort ? sea.inPort.lat : toLonLat(pl.img.x, pl.img.y)[1];
  $('rShip').textContent = `${sh.nm} (${sh.org})`;
  // 첫 줄: 배 상태 · 둘째 줄: 짐 (많이 실은 교역품 2가지까지)
  const goods = cargoSummary();
  $('rStats').innerHTML = [
    `선체 <b>${Math.ceil(pl.hull)}/${pl.maxHull}</b>`, `선원 <b>${pl.crew}/${pl.maxCrew}</b>`, `대포 <b>${stat.guns()}문</b>`,
    `보급 <b>${Supply.daysLeft(pl.crew, lat)}일</b>`, `속도 <b>${Math.round(stat.speedMul()*100)}%</b>`,
  ].join(' · ') + `<br><span class="rCargo">선장 체력 <b>${Cap.v()}/${Cap.max()}</b> · 짐 <b>${cargoUsed()}/${stat.hold()}</b>${goods ? ` · ${goods}` : ' · 비어 있음'}</span>`;
  $('rUsed').textContent = `${Crew.used()}/${Crew.max()}`;
  // 자리 카드
  const hero = `<div class="rSeat cap">${face('hero')}<div><span class="sn">선장</span><b>${HERO()}</b><small>배 전체를 이끈다</small></div></div>`;
  $('rSeats').innerHTML = hero + SEATS.map(s => {
    const id = save.seats[s.id], v = Crew.val(s.id), sel = roomSeat === s.id;
    const full = !id && Crew.used() >= Crew.max();
    return `<button class="rSeat${sel ? ' sel' : ''}${id ? '' : ' empty'}${full ? ' locked' : ''}" data-seat="${s.id}">
      ${id ? face(MATES[id].ch) : '<span class="rFace none">＋</span>'}
      <div><span class="sn">${s.nm}</span><b>${id ? CHARS[MATES[id].ch].nm : (full ? '자리 없음' : '비어 있음')}</b>
      <small>${id ? s.ds(v) : `${SKILLS[s.sk]} 능력치가 높을수록 좋음`}</small></div></button>`;
  }).join('');
  // 동료 목록
  const s = roomSeat && SEAT[roomSeat];
  $('rHint').textContent = s ? `${s.nm} 자리에 앉힐 동료를 고르세요 · ${SKILLS[s.sk]} 능력치가 효과를 정해요` : '자리를 누르면 동료를 앉히거나 바꿀 수 있어요';
  $('rMateN').textContent = `${save.mates.length}명`;
  $('rMates').innerHTML = save.mates.map(id => {
    const m = MATES[id], at = Crew.seatOf(id);
    let btn = '';
    if(!s && !Crew.core(id)) btn = `<button class="fire" data-fire="${id}">${roomFire === id ? `정말 해고? · 금화 ${FIRE_COST}` : '해고'}</button>`; // 두 번 눌러야 해고
    if(s){
      if(at === s.id) btn = `<button data-off="${s.id}">자리 비우기</button>`;
      else btn = `<button class="primary" data-put="${id}">여기 앉히기${s ? ` (${s.ds(mateSk(id, s.sk)).split(' · ')[0]})` : ''}</button>`;
    }
    return `<div class="rMate${at ? ' on' : ''}">${face(m.ch)}
      <div class="mi"><div class="mn"><b>${CHARS[m.ch].nm}</b> <small>${m.from} · ${at ? SEAT[at].nm : '쉬는 중'}</small></div>
      <div class="ms">${m.ds}</div><div class="sk">${skillLine(id, s && s.sk)}</div></div>${btn}</div>`;
  }).join('') + `<p class="rTip">새 동료는 항구 주점 주인에게 소개를 받아 만날 수 있어요. 처음 동료·이야기 동료를 뺀 동료는 자리 수 + 3명보다 적어야 더 태울 수 있어요 (지금 ${Crew.others().length}명 · 자리 ${Crew.max()}개) · 해고하면 금화 ${FIRE_COST}닢을 줘요.</p>`;
}
$('rSeats').addEventListener('click', e => {
  const b = e.target.closest('[data-seat]'); if(!b) return;
  const id = b.dataset.seat;
  if(!save.seats[id] && Crew.used() >= Crew.max()){ toast(`${SHIP().nm}에는 자리가 ${Crew.max()}개뿐이에요. 다른 자리를 비우거나 더 큰 배로 바꾸세요`); }
  roomSeat = roomSeat === id ? null : id; renderRoom();
});
$('rMates').addEventListener('click', e => {
  const fire = e.target.closest('[data-fire]');
  if(fire){
    const id = fire.dataset.fire, nm = CHARS[MATES[id].ch].nm;
    if(roomFire !== id){ roomFire = id; renderRoom(); return; } // 한 번 더 눌러야 해고
    roomFire = null;
    if(save.gold < FIRE_COST){ toast(`해고하려면 금화 ${FIRE_COST}닢이 필요해요`); renderRoom(); return; }
    Crew.fire(id); toast(`${nm}${josa(nm, '과', '와')} 작별했어요 · 금화 -${FIRE_COST} (6개월 뒤 ${MATES[id].from} 주점에서 금화 ${REHIRE_FEE}닢에 다시 만날 수 있어요)`);
    renderRoom(); return;
  }
  roomFire = null;
  const put = e.target.closest('[data-put]'), off = e.target.closest('[data-off]');
  if(put && roomSeat){
    if(!Crew.seat(roomSeat, put.dataset.put)){ toast(`자리가 ${Crew.max()}개뿐이에요. 먼저 다른 자리를 비우세요`); return; }
    toast(`${CHARS[MATES[put.dataset.put].ch].nm} → ${SEAT[roomSeat].nm}`);
  }
  if(off){ Crew.unseat(off.dataset.off); }
  renderRoom();
});
$('rClose').addEventListener('click', closeRoom);
$('roomBtn').addEventListener('click', () => { const sea = seaScene(); if(sea && !sea.boarding && !Dialog.open() && !sea.mapOpen) openRoom(); });
$('pMates').addEventListener('click', openRoom);

Crew.init();
