// ================= 이야기 데이터 =================
// 대사·인물·의뢰는 모두 이 파일에서 고치면 돼요.

// 주인공 이름은 여기서만 정해요. (나중에 직접 입력으로 바꿀 때 이 줄만 고치면 됨)
const HERO = () => save.heroName || (save.hero === 'blom' ? '블롬' : save.hero === 'emilia' ? '에밀리아나' : save.hero === 'haegang' ? '해강' : '주앙');

// ---------- 인물 ----------
// look: 실루엣 모양 (dialog.js의 portrait()가 그림)
const CHARS = {
  narr:    { nm:'' },
  sys:     { nm:'' },
  hero:    { nm:() => HERO(), look:'hero',     bg:'#3d6b7d' },
  father:  { nm:'페르낭의 글', look:'hero', bg:'#7a6440', old:true },
  manuel:  { nm:'마누엘',        look:'sailor',   bg:'#5c4a3a' },
  rodrigo: { nm:'세관원 로드리고', look:'official', bg:'#6b3a3a' },
  beatriz: { nm:'상인 베아트리스', look:'merchant', bg:'#5d6b45' },
  deputy:  { nm:'카보베르데 부관', look:'officer',  bg:'#4a5568' },
  hamid:   { nm:'하미드 선장',    look:'corsair',  bg:'#7a3b2a' },
  diogo:   { nm:'엘미나 사령관',   look:'officer',  bg:'#5a4a2a' },
  blom:    { nm:'아드리안 블롬',   look:'dutch',    bg:'#a8642a' },
  aide:    { nm:'루안다 총독 비서', look:'merchant', bg:'#4a5a6b' },
  andre:   { nm:'안드레 신부',     look:'priest',   bg:'#3a3a4a' },
  antonio: { nm:'안토니오',        look:'joseon',   bg:'#3d5a6b' },
  raju:    { nm:'구자라트 상인 라주', look:'raju',   bg:'#7a4a2a' },
  agent:   { nm:'라주 상회 대리인', look:'merchant', bg:'#5a4a3a' },
  mcap:    { nm:'말라카 요새 사령관', look:'officer', bg:'#4a4a5a' },
  tiago:   { nm:'티아구 노인',     look:'sailor',   bg:'#5a5a4a', old:true },
  rodrigues:{ nm:'로드리게스 신부', look:'priest',   bg:'#2e3a4a' },
  sundeok: { nm:'해녀 순덕',      look:'haenyeo',  bg:'#3d6b6b' },
  kim:     { nm:'김 역관',        look:'gat',      bg:'#5a5a6b' },
  moksa:   { nm:'제주 목사',      look:'samo',     bg:'#6b3a3a' },
  halmang: { nm:'순덕의 할망',    look:'halmang',  bg:'#6b5a3a', old:true },
  // 주점에서 만나는 동료 (crew.js)
  ines:    { nm:'이네스',   look:'kerchief',  bg:'#6b4a3a' },
  horhe:   { nm:'호르헤',   look:'gunner',    bg:'#4a3a5a' },
  marco:   { nm:'마르코',   look:'beret',     bg:'#3a4a5a' },
  ibrahim: { nm:'이브라힘', look:'kofia',     bg:'#3a5a4a' },
  farhad:  { nm:'파르하드', look:'persian',   bg:'#6b5a2a' },
  aman:    { nm:'아만',     look:'tengkolok', bg:'#5a4a2a' },
  shinsuke:{ nm:'신스케',   look:'samurai',   bg:'#3a3a4a' },
  linmei:  { nm:'린메이',   look:'bun',       bg:'#7a3a3a' },
  yara:    { nm:'야라',     look:'taino',     bg:'#2f6b5a' },
  murad:   { nm:'무라드',   look:'corsair',   bg:'#7a5a2a' },
  edward:  { nm:'에드워드', look:'officer',   bg:'#3a4a6b' },
  kannan:  { nm:'칸난',     look:'raju',      bg:'#8a5a2a' },
  taru:    { nm:'다루',     look:'ryukyu',    bg:'#2f5a6b' },
  pedro:   { nm:'페드로',   look:'pedro',     bg:'#4a6b3a' },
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
    ['manuel', '엘미나까지는 먼 길입니다. 수리를 마치고, 식량과 물을 채우고, 남는 짐칸엔 팔 물건을 실으시지요.'],
    { run:() => save.ship === 'barca' ? [['manuel', '그리고 도련님, 이 작은 바르카로는 희망봉을 도는 긴 바닷길에 식량과 물을 다 싣지 못합니다. 엘미나나 루안다 조선소에서 카라벨로 바꾸시지요.']] : [] },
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
    ['sys', '3장에는 실존 인물 \'안토니오 코레아\'를 바탕으로 한 인물이 나와요. 게임 속 이야기는 지어낸 것이에요.'],
    ['manuel', '고아로 가시지요, 도련님. 동방의 로마라 불리는 곳입니다.'],
  ],

  // ===== 3장 · 향신료의 바다 =====
  c3_goa: [
    ['narr', '고아. 성당 종소리와 시장의 외침이 뒤섞인, 포르투갈령 인도의 수도.'],
    ['narr', '부두 시장에서, 짐을 나르던 동양인 청년이 주앙의 반지를 보고 걸음을 멈춘다.'],
    ['antonio', '…실례합니다. 그 반지의 문장, 알메이다 가문의 것 아닙니까?'],
    ['hero', '그렇소. 당신은 누구요?'],
    ['antonio', '저는 안토니오라고 합니다. 원래 이름은 따로 있지만… 이제는 다들 그렇게 부릅니다.'],
    ['antonio', '조선이라는 나라에서 왔습니다. 전쟁 때 일본군에게 끌려가 나가사키에서 팔렸지요.'],
    ['antonio', '피렌체 상인이 저를 사서 이곳까지 데려왔다가, 얼마 전 풀어 주었습니다.'],
    ['antonio', '구자라트 상인 라주 어른 댁에서 일하는데, 그분이 알메이다라는 이름을 자주 말씀하셨습니다.'],
    ['manuel', '라주! 안드레 신부가 말한 그 사람이로군요.'],
    ['antonio', '라주 어른께 안내해 드리지요. …그리고 부탁이 하나 있습니다.'],
    ['antonio', '동쪽으로 가신다면 저를 데려가 주십시오. 조선말과 일본말, 포르투갈 말을 할 줄 압니다. 언젠가 고향에 돌아가고 싶습니다.'],
    { choice:[
      { t:'좋소. 함께 갑시다.', reply:[['antonio', '고맙습니다, 선장님. 이 은혜는 잊지 않겠습니다.']] },
      { t:'먼 길이오. 각오는 되어 있소?', reply:[['antonio', '나가사키에서 고아까지 왔습니다. 고향으로 가는 길이 이보다 험하겠습니까.'], ['hero', '…좋소. 함께 갑시다.']] },
    ]},
    ['sys', '안토니오가 동료가 되었다.'],
    ['narr', '향신료 냄새가 가득한 창고에서, 흰 수염의 상인이 주앙을 맞는다.'],
    ['raju', '오오… 페르낭의 아들이 정말 왔구나. 반지를 보여 주게.'],
    ['raju', '틀림없군. 자네 아버지는 1585년 가을 이곳에 와서 나와 함께 장사를 했지. 좋은 친구였어.'],
    ['raju', '그가 맡긴 조각은 내가 가지고 있네. 하지만 먼저 늙은 장사꾼의 부탁 하나만 들어주게.'],
    ['raju', '호르무즈의 내 상회에 후추 20개가 급히 필요하네. 후추는 여기 고아나 남쪽 코친에서 살 수 있지.'],
    ['raju', '후추를 호르무즈에 전해 주면, 돌아왔을 때 조각을 내어 주겠네.'],
    ['sys', '의뢰: 후추 20개를 사서 호르무즈의 라주 상회로'],
  ],

  c3_hormuz: [
    ['narr', '호르무즈. 페르시아만 입구의 작은 섬에 온 세상의 부가 모여 있다.'],
    ['agent', '라주 어른이 보낸 후추로군요! 마침 페르시아 상인들이 기다리고 있었습니다.'],
    ['sys', '후추 20개 전달 · +400 금화'],
    ['agent', '어른께 편지를 전해 주십시오. \'일이 잘 끝났으니 약속을 지키시라\'고 써 두었습니다.'],
    ['antonio', '이곳 말은 인도로 가면 아주 비싸게 팔린다고 합니다. 다음에 기억해 두시지요.'],
  ],

  c3_raju: [
    ['raju', '호르무즈에서 편지가 왔더군. 약속은 약속이지.'],
    ['raju', '자, 받게. 페르낭이 1586년에 내게 맡긴 조각일세.'],
    ['sys', '해도 조각 3을 얻었다.'],
    ['raju', '페르낭은 1590년, 상 미겔호를 타고 말라카로 떠났네. 그런데 그 배가 해협 북쪽 입구에서 폭풍을 만나 가라앉았다는 소식이 왔지.'],
    ['hero', '그럼 아버지는…'],
    ['raju', '살아남아 말라카로 갔다는 소문은 들었네. 하지만 다음 조각은 선장실 궤짝에 넣어 두었다고 했으니, 배와 함께 가라앉았을 걸세.'],
    ['antonio', '그 바다라면 깊지 않습니다. 잠수를 잘하는 선원이 있으면 건질 수 있을지도 모릅니다.'],
    ['raju', '서두르게. 요즘 네덜란드 배 한 척이 그 해협을 맴돈다는 소문이 있네.'],
    ['manuel', '블롬 그자로군요…'],
    ['sys', '의뢰: 말라카 해협 북쪽 입구에서 상 미겔호의 잔해 찾기'],
  ],

  c3_wreck: [
    ['narr', '맑은 물 아래로 부서진 선체가 희미하게 보인다. 뱃머리에 \'S. MIGUEL\'이라는 글자가 남아 있다.'],
    ['narr', '선원들이 몇 번이고 잠수한 끝에, 녹슨 궤짝 하나를 끌어올렸다.'],
    ['antonio', '열렸습니다! 기름 먹인 가죽에 싸여 있어서 젖지 않았습니다.'],
    ['sys', '해도 조각 4를 얻었다. 궤짝 안의 금화 150닢도 챙겼다.'],
    ['narr', '그때, 수평선 너머로 주황·흰색·파랑 깃발이 나타났다.'],
  ],

  c3_blom_appear: [
    ['blom', '또 만났군, 포르투갈 친구. 그 궤짝, 내가 먼저 건지려던 참이었소.'],
    ['blom', '얌전히 넘기면 목숨은 살려 주겠소. 바다에서 쓸데없이 피를 볼 필요는 없지 않소?'],
    { choice:[
      { t:'아버지의 것이오. 줄 수 없소.', reply:[['blom', '그렇다면 어쩔 수 없지. 포문을 열어라!']] },
      { t:'원한다면 와서 가져가 보시오.', reply:[['blom', '하하! 그 배짱, 마음에 드는군. 하지만 바다는 배짱만으로 이기는 곳이 아니오!']] },
    ]},
  ],

  c3_blom_down: [
    ['narr', '블롬의 배가 기울며 연기를 내뿜는다.'],
    ['narr', '블롬은 작은 보트로 옮겨 타고, 멀찍이 떨어져 외친다.'],
    ['blom', '오늘은 당신이 이겼소! 하지만 남은 조각이 어디 있는지는 나도 알고 있소. 마카오에서 봅시다!'],
    ['manuel', '도망치는군요. 저자가 마카오를 말했습니다…'],
    ['antonio', '말라카 요새가 가깝습니다. 일단 그리로 가시지요.'],
  ],

  c3_end: [
    ['mcap', '네덜란드 배를 쫓아냈다고? 해협을 지키는 우리로서는 고마운 일이군.'],
    ['mcap', '요새에서 상금을 내리겠네. 300 금화일세.'],
    ['sys', '상금 · +300 금화'],
    ['mcap', '마카오에 간다면 계절풍을 잘 보게. 남서 계절풍이 부는 5월부터 9월이 좋지.'],
    ['antonio', '마카오에서 일본은 가깝습니다. 그리고 일본에서 조선도… 멀지 않지요.'],
    ['narr', '제3장 · 향신료의 바다 — 끝'],
    ['title', '제4장 · 은과 비단'],
    ['manuel', '마카오로 가시지요. 남서 계절풍이 불 때 가면 한결 수월합니다.'],
  ],

  // ===== 4장 · 은과 비단 =====
  c4_tiago: [
    ['narr', '마카오. 명나라 땅 끝의 작은 반도에 포르투갈 상관과 성당이 빼곡하다.'],
    ['narr', '부둣가 선술집 구석, 한쪽 눈에 붕대를 감은 노인이 술잔을 비우고 있다.'],
    ['antonio', '저 노인입니다. 티아구라는 사람이에요. 황금의 섬을 봤다고 떠든다는.'],
    ['tiago', '…알메이다? 페르낭의 아들이라고? 하, 이 무슨 운명의 장난인가.'],
    ['tiago', '나는 상 미겔호가 가라앉을 때 페르낭과 함께 살아남은 사람이네. 그 뒤로 함께 동쪽 바다를 떠돌았지.'],
    ['tiago', '그 섬… 나는 딱 한 번, 안개 너머로 봤네. 산허리가 햇빛에 금빛으로 번쩍였지.'],
    ['tiago', '페르낭은 다섯 번째 조각을 내게 맡겼네. 그런데…'],
    ['tiago', '열흘 전, 네덜란드 놈 하나가 찾아와 내 눈을 이렇게 만들고 조각을 빼앗아 갔어. 일본으로 간다더군.'],
    ['hero', '블롬…!'],
    ['manuel', '일본에서 그자를 찾으려면 연줄이 필요합니다. 나가사키의 예수회 신부들이라면 모르는 게 없지요.'],
    ['tiago', '그렇다면 로드리게스 신부를 찾게. 일본말을 일본 사람보다 잘하는 양반이야.'],
    ['tiago', '빈손으로 가진 말게. 신부들도 비단 장사로 살림을 꾸리니, 비단을 실어 가면 반길 걸세.'],
    ['sys', '의뢰: 비단 15개를 싣고 나가사키의 로드리게스 신부에게'],
  ],

  c4_rodrigues: [
    ['narr', '나가사키. 언덕 위 성당과 부두의 검은 배, 일본 상인들의 외침이 뒤섞여 있다.'],
    ['rodrigues', '마카오에서 비단을 싣고 왔다고? 마침 잘 왔네. 올해는 흑선이 늦어 모두 애가 탔지.'],
    ['sys', '비단 15개를 넘기고 대금을 받았다 · +1300 금화'],
    ['rodrigues', '일본은 지금 어수선하네. 지난가을 세키가하라에서 도쿠가와 이에야스 공이 이기고 천하를 쥐었지.'],
    ['rodrigues', '그분 곁에는 작년에 분고에 닿은 네덜란드 배의 잉글랜드 항해사가 있다네. 우리 예수회로서는 걱정이 이만저만이 아니야.'],
    ['antonio', '신부님, 네덜란드 선장 블롬이라는 자를 아십니까?'],
    ['rodrigues', '…자네, 일본말 솜씨가 보통이 아니군. 조선 사람인가?'],
    ['antonio', '네. 전쟁 때 이곳에서 팔려 갔습니다.'],
    ['rodrigues', '…미안하네. 그 일엔 우리 포르투갈 상인들도 손이 깨끗하지 않지.'],
    ['rodrigues', '블롬이라면 사흘 전 이 항구에 왔다가 쫓겨났네. 지금은 서쪽 고토 열도 앞바다에서 바람을 기다리고 있다더군.'],
    ['manuel', '조각을 지닌 채 배가 가라앉으면 끝입니다. 대포로 멈춰 세운 다음 올라타야 합니다, 도련님.'],
    ['sys', '목표: 블롬의 배를 대포로 멈춰 세운 뒤, 바짝 붙어 올라타서 조각을 되찾기'],
  ],

  c4_blom_appear: [
    ['blom', '역시 쫓아왔군, 알메이다! 이 조각 하나에 목숨을 걸 셈이오?'],
    ['blom', '이번엔 말라카처럼 되지 않을 거요. 배를 새로 손봤고, 선원도 늘렸으니!'],
    { choice:[
      { t:'아버지의 조각을 돌려받으러 왔소.', reply:[['blom', '돌려받고 싶으면 직접 와서 가져가시오!']] },
      { t:'티아구 노인의 눈값도 받아 가겠소.', reply:[['blom', '…그 늙은이가 먼저 칼을 뽑았소. 하지만 변명은 않겠소. 덤비시오!']] },
    ]},
  ],

  c4_blom_down: [
    ['narr', '칼이 갑판에 떨어지고, 블롬이 무릎을 꿇는다.'],
    ['blom', '…졌소. 조각은 당신 것이오.'],
    ['sys', '해도 조각 5를 되찾았다.'],
    ['blom', '뒷면을 보시오. 당신 아버지가 남긴 글이 있지. 나는 끝내 그 뜻을 알 수 없었소.'],
    ['narr', '조각 뒷면에 아버지의 글씨가 적혀 있다. \'마지막 조각은 탐라에.\''],
    ['antonio', '탐라…! 제주입니다. 조선 남쪽의 큰 섬이에요!'],
    ['blom', '조선이라… 외국 배를 들이지 않는 나라 아니오? 그럼 이번엔 당신 차례로군. 행운을 비오, 알메이다.'],
    ['narr', '블롬은 남은 선원들과 보트를 타고 안개 속으로 사라졌다.'],
    ['manuel', '또 놓쳤군요. 하지만 조각은 되찾았습니다. 나가사키로 돌아갑시다.'],
  ],

  c4_end: [
    ['rodrigues', '조선의 제주라… 그 나라는 바다를 굳게 닫았네. 몇 해 전 전쟁 뒤로는 더하지.'],
    ['rodrigues', '외국 배가 다가가면 붙잡거나 쫓아낼 걸세. 표류한 사람도 쉽게 돌려보내지 않는다고 들었네.'],
    ['antonio', '…그래도 가야 합니다. 저에게는 고향이고, 선장님께는 아버지의 마지막 조각이 있는 곳이니까요.'],
    ['hero', '몰래 다가가 보겠소. 밤에, 남쪽 바다로.'],
    ['manuel', '이 늙은이 뼈마디가 쑤십니다. 큰 폭풍이 올 징조지요… 그래도 가시겠다면, 따르겠습니다.'],
    ['narr', '제4장 · 은과 비단 — 끝'],
    ['title', '제5장 · 탐라 표류'],
    ['manuel', '제주는 나가사키에서 서쪽입니다. 밤을 틈타 남쪽 바다로 다가가시지요.'],
  ],

  // ===== 5장 · 탐라 표류 (마을 대화는 village.js) =====
  c5_storm: [
    ['narr', '제주 남쪽 바다. 섬의 검은 그림자가 보일 무렵, 바람이 갑자기 방향을 바꾼다.'],
    ['manuel', '도련님, 바람이 심상치 않습니다! 돛을 내려야…!'],
    ['narr', '하늘이 찢어지는 듯한 번개와 함께, 집채만 한 파도가 갑판을 덮친다.'],
    ['narr', '배가 바위에 부딪히는 소리. 누군가 외치는 소리. 그리고 어둠.'],
    ['sys', '배가 부서졌다. 선원 절반과 짐 절반을 잃었다.'],
    ['narr', '…'],
    ['narr', '눈을 뜨자, 햇볕에 그을린 얼굴의 처녀가 들여다보고 있다.'],
    ['sundeok', '정신 들었수꽈? 바당에서 겨우 건져 올렸수다.'],
    ['antonio', '\'바다에서 건져 올렸다\'는 뜻입니다. 이곳 말은 육지 말과 조금 다르군요… 선장님, 무사하셔서 다행입니다.'],
    ['narr', '그러나 곧 창을 든 관원들이 몰려와 일행을 에워쌌다.'],
  ],

  // ===== 6장 · 황금의 섬 =====
  c6_fog: [
    ['narr', '동쪽으로 갈수록 바다 빛이 짙어지고, 하얀 안개가 배를 감싸기 시작한다.'],
    ['manuel', '해류가 빨라졌습니다. 북동쪽으로… 일지에 적힌 그대로입니다.'],
    ['narr', '그때, 안개 너머로 커다란 그림자들이 떠오른다. 주황·하양·파랑 깃발.'],
    ['manuel', '네덜란드 배입니다! 하나, 둘… 세 척이나!'],
  ],
  c6_blom_appear: [
    ['blom', '기다리고 있었소, 알메이다. 이 안개 속에서 꼬박 사흘을.'],
    ['blom', '나도 북위 35도까지는 알아냈지. 하지만 섬은 끝내 보이지 않더군. 마지막 조각이 필요했소.'],
    ['blom', '이번엔 장사꾼으로 온 게 아니오. 이 섬이 누구 것이 될지, 여기서 끝을 냅시다!'],
    { choice:[
      { t:'아버지의 섬은 누구의 것도 아니오.', reply:[['blom', '그렇다면 더더욱, 먼저 깃발을 꽂는 자의 것이겠지!']] },
      { t:'물러나시오. 당신과는 싸우고 싶지 않소.', reply:[['blom', '…나도 마찬가지요. 하지만 암스테르담에는 내 배에 돈을 건 사람들이 있소. 물러설 수 없소!']] },
    ]},
    ['sys', '호위선 2척과 기함이 나타났다. 기함을 멈춰 세우고 올라타세요.'],
  ],
  c6_blom_down: [
    ['narr', '블롬의 칼이 갑판 위로 떨어진다. 양쪽 선원들 모두 숨을 죽인다.'],
    ['blom', '…또 졌군. 이번엔 변명할 거리도 없소.'],
    ['blom', '끝을 내시오, 알메이다. 그게 바다의 법이오.'],
    { choice:[
      { t:'칼을 거두고 그를 보내 준다', reply:[
        { run:() => { save.story.flags.spareBlom = true; persist(); return []; } },
        ['blom', '…어째서?'],
        ['hero', '아버지였다면 그렇게 하셨을 거요. 다시는 이 바다에 오지 마시오.'],
        ['blom', '…빚을 졌군. 이 빚은 언젠가 꼭 갚겠소, 알메이다.'],
        ['narr', '블롬은 작은 배에 옮겨 타고, 호위선들과 함께 안개 속으로 사라졌다.'],
      ]},
      { t:'그를 묶어 마카오 관헌에 넘기기로 한다', reply:[
        { run:() => { save.story.flags.spareBlom = false; persist(); return []; } },
        ['blom', '…좋소. 그게 당신의 정의라면 따르지.'],
        ['narr', '기함이 무너지자 호위선들은 깃발을 내리고 안개 속으로 달아났다.'],
      ]},
    ]},
    ['manuel', '도련님, 안개가… 안개가 걷힙니다! 저기, 저기를 보십시오!'],
    ['narr', '갈라진 안개 사이로 섬 하나가 떠오른다. 산허리가 햇빛을 받아 금빛으로 번쩍인다.'],
    ['sys', '섬 서쪽의 작은 만으로 다가가 상륙하세요.'],
  ],
  c6_island: [
    ['narr', '작은 만에 배를 대고 모래톱에 내린다. 발밑의 모래가 햇빛에 반짝인다. 금가루다.'],
    ['manuel', '세상에… 모래에 금이 섞여 있습니다!'],
    ['narr', '맑은 시냇물을 따라 골짜기를 오르자, 물 밑바닥이 온통 금빛으로 일렁인다.'],
    ['narr', '골짜기 끝, 바다가 내려다보이는 언덕에 작은 오두막 하나가 서 있다.'],
    ['narr', '문을 열자 먼지 쌓인 탁자 위에 낡은 일지 한 권. 표지에 낯익은 글씨가 적혀 있다. “페르낭 드 알메이다”'],
    ['father', '1597년 여름. 드디어 섬에 닿았다. 티아구와 함께 안개 너머로 보았던 그 금빛 산허리가 눈앞에 있다.'],
    ['father', '1598년 봄. 이곳의 금이면 가문을 열 번은 일으키겠지. 그런데 이상하다. 금을 볼수록 마음이 텅 빈다.'],
    ['father', '알카세르 키비르에서, 엘미나에서, 말라카에서 나는 보았다. 금을 좇는 배들이 무엇을 남기는지를.'],
    ['father', '1599년 가을. 열이 내리지 않는다. 바다가 보이는 언덕에 내 자리를 정해 두었다.'],
    ['father', '아들아. 이 섬을 찾아낸 것은 너의 용기다. 그러니 무엇을 할지도 네가 정해라.'],
    ['father', '다만 내 바람을 하나 적는다. 해도를 불태워 다오. 이 섬은 바다에 남겨 두고, 너는 너의 삶으로 돌아가거라.'],
    ['narr', '오두막 뒤 언덕. 바다가 보이는 자리에 돌무덤 하나와 나무 십자가가 서 있다. 칼로 새긴 글자 “F. de A.”'],
    ['hero', '아버지… 너무 늦게 왔습니다.'],
    { run:() => save.story.flags.antonioStays ? [] : [['antonio', '선장님의 아버님은 마지막까지 선장님을 생각하셨군요.']] },
    ['manuel', '…도련님. 이제 어떻게 하시겠습니까?'],
    { choice:[
      { t:'금을 싣고 리스본으로 돌아가 가문을 되살린다', reply:[{ run:() => { save.story.flags.ending = 'gold'; persist(); return []; } }] },
      { t:'아버지의 뜻대로 해도를 불태운다', reply:[{ run:() => { save.story.flags.ending = 'legend'; persist(); return []; } }] },
    ]},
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
  moor: { nm:'검은 초승달호', lon:-22.5, lat:18.8, hull:210, crew:24, lvl:3, dmg:11, appear:'c1_boss_appear' },
  blom1: { nm:'블롬의 흐로터 레이우호', lon:97.4, lat:7.3, hull:340, crew:30, lvl:5, dmg:13, key:'dutch', appear:'c3_blom_appear' },
  // noSink: 가라앉지 않고 멈춤 → 올라타서 이겨야 함 · capHp/capName: 백병전 적 선장
  blom2: { nm:'블롬의 흐로터 레이우호', lon:127.0, lat:32.0, hull:420, crew:34, lvl:7, dmg:14, key:'dutch', appear:'c4_blom_appear', noSink:true, capHp:130, capName:'블롬' },
  // escorts: 호위선 수
  blom3: { nm:'블롬의 흐로터 레이우호', lon:145.6, lat:35.0, hull:520, crew:38, lvl:8, dmg:15, key:'dutch', appear:'c6_blom_appear', noSink:true, capHp:160, capName:'블롬', escorts:2 },
};

// ---------- 진행 단계 ----------
// goal: 화면 위 목표 · target: 금색 화살표가 가리킬 곳 (port 또는 boss)
// onPort: 그 항구에 들어가면 · onBoss: 그 보스를 이기면 · action: 항구에 생기는 특별 버튼
const STEPS = {
  c1_intro: { chap:1, goal:'리스본에서 이야기가 시작돼요', target:{ port:'lisbon' },
    onPort:{ any:{ scene:'c1_intro', piece:1, next:'c1_madeira' } } },

  c1_madeira: { chap:1, goal:'마데이라에 입항하기', target:{ port:'madeira' },
    onPort:{ madeira:{ scene:'c1_madeira', next:'c1_sugar' } } },

  c1_sugar: { chap:1, goal:() => `설탕 12개를 리스본으로 (${need('sugar', 12)})`, target:{ port:'lisbon' },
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
    onPort:{ mozambique:{ scene:'c2_priest', piece:2, next:'c3_goa' } } },

  c3_goa: { chap:3, goal:'고아에 입항하기', target:{ port:'goa' },
    onPort:{ goa:{ scene:'c3_goa', next:'c3_pepper' } } },

  c3_pepper: { chap:3, goal:() => `후추 20개를 호르무즈의 라주 상회로 (${need('pepper', 20)})`,
    target:() => ({ port: cargoQ('pepper') >= 20 ? 'hormuz' : 'goa' }),
    onPort:{ hormuz:{ when:() => cargoQ('pepper') >= 20, run:'deliverPepper', scene:'c3_hormuz', next:'c3_raju' } } },

  c3_raju: { chap:3, goal:'고아의 라주에게 돌아가기', target:{ port:'goa' },
    onPort:{ goa:{ scene:'c3_raju', piece:3, next:'c3_wreck' } } },

  c3_wreck: { chap:3, goal:'말라카 해협 북쪽 입구에서 상 미겔호 잔해 찾기', target:{ pt:{ lon:97.4, lat:7.3, nm:'상 미겔호 침몰 해역' } },
    reach:{ lon:97.4, lat:7.3, r:220, run:'wreckGold', scene:'c3_wreck', piece:4, next:'c3_blom' } },

  c3_blom: { chap:3, goal:'블롬의 배 \'흐로터 레이우호\' 물리치기', target:{ boss:'blom1' }, boss:'blom1',
    onBoss:{ blom1:{ scene:'c3_blom_down', next:'c3_malacca' } } },

  c3_malacca: { chap:3, goal:'말라카에 입항하기', target:{ port:'malacca' },
    onPort:{ malacca:{ run:'malaccaReward', scene:'c3_end', next:'c4_macau' } } },

  c4_macau: { chap:4, goal:'마카오에 입항하기', target:{ port:'macau' },
    onPort:{ macau:{ scene:'c4_tiago', next:'c4_silk' } } },

  c4_silk: { chap:4, goal:() => `비단 15개를 나가사키의 로드리게스 신부에게 (${need('silk', 15)})`,
    target:() => ({ port: cargoQ('silk') >= 15 ? 'nagasaki' : 'macau' }),
    onPort:{ nagasaki:{ when:() => cargoQ('silk') >= 15, run:'deliverSilk', scene:'c4_rodrigues', next:'c4_blom' } } },

  c4_blom: { chap:4, goal:'고토 열도 앞바다의 블롬 배를 멈춰 세우고 올라타기', target:{ boss:'blom2' }, boss:'blom2',
    onBoss:{ blom2:{ piece:5, scene:'c4_blom_down', next:'c4_back' } } },

  c4_back: { chap:4, goal:'나가사키로 돌아가기', target:{ port:'nagasaki' },
    onPort:{ nagasaki:{ scene:'c4_end', next:'c5_sail' } } },

  c5_sail: { chap:5, goal:'밤을 틈타 제주 남쪽 바다로 다가가기', target:{ pt:{ lon:126.55, lat:32.9, nm:'탐라(제주) 남쪽 바다' } },
    reach:{ lon:126.55, lat:32.9, r:160, run:'shipwreck', scene:'c5_storm', next:'c5_village', after:'openVillage' } },

  // 제주 마을: 바다 대신 마을 화면에서 진행 (village.js)
  // flowNext: 마을 화면이 끝나면 이어지는 단계 (village.js의 leave에서 넘어감)
  c5_village: { chap:5, goal:() => Village.goalText(), target:null, village:true, flowNext:'c6_east' },

  // fog: 황금의 섬 둘레의 안개 (r: 퍼진 거리(도), max: 가장 짙을 때)
  c6_east: { chap:6, goal:'일지를 따라 북위 35°, 일본 동쪽 바다로', target:{ pt:{ lon:146.4, lat:35.0, nm:'황금의 섬' } },
    fog:{ lon:146.4, lat:35.0, r:8, max:0.8 },
    reach:{ lon:146.4, lat:35.0, r:320, scene:'c6_fog', next:'c6_battle' } },

  c6_battle: { chap:6, goal:'블롬 함대를 물리치기 · 기함을 멈춰 세우고 올라타기', target:{ boss:'blom3' }, boss:'blom3',
    fog:{ lon:146.4, lat:35.0, r:8, max:0.5 },
    onBoss:{ blom3:{ run:'escortsLeave', scene:'c6_blom_down', next:'c6_land' } } },

  c6_land: { chap:6, goal:'황금의 섬 서쪽 만에 상륙하기', target:{ pt:{ lon:145.75, lat:35.0, nm:'황금의 섬 · 서쪽 만' } },
    reach:{ lon:145.75, lat:35.0, r:150, scene:'c6_island', next:'c6_end', after:'ending' } },

  // 엔딩을 보는 중 (다시 켜면 엔딩 화면으로)
  c6_end: { chap:6, goal:'엔딩', target:null, ending:true },
  free:   { chap:'자유 항해', goal:'엔딩 뒤에도 바다는 이어져요', target:null },
};

// 이야기 속 동작
const STORY_RUN = {
  startFunds(){ if(!save.story.funds){ save.story.funds = true; addGold(150); } },
  deliverSugar(){ removeCargo('sugar', 12); addGold(300); },
  bounty(){ addGold(200); },
  payDebt(){ addGold(-500); },
  deliverChest(){ addGold(250); },
  deliverPepper(){ removeCargo('pepper', 20); addGold(400); },
  wreckGold(){ addGold(150); },
  malaccaReward(){ addGold(300); },
  deliverSilk(){ removeCargo('silk', 15); addGold(1300); },
  shipwreck(){ Village.wreck(); },
  openVillage(){ Village.open(); },
  // 기함이 무너지면 호위선은 물러남
  escortsLeave(){
    const sea = seaScene();
    for(const e of sea.enemies.filter(e => e.escortOf && e.alive)){
      e.alive = false;
      sea.tweens.add({ targets:e.img, alpha:0, duration:1800, onComplete:() => sea.removeEnemy(e) });
    }
  },
  ending(){ Ending.play(); },
};
