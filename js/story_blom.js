// ================= 블롬 이야기 (6장 + 엔딩) =================
// 네덜란드 상인 아드리안 블롬. 아버지는 1596~97년 바렌츠의 북쪽 원정에서 돌아오지 못했다.
// 자기 이야기(동인도·향료·리프더호) 속에서 주앙과 세 번 부딪힌다: 말라카 해협 → 나가사키 앞바다 → 황금의 섬.
// 실제 역사: 린스호턴의 여행기(1596), 하우트만의 반탐 도착(1596), 모리셔스 이름 붙임(1598),
//            리프더호 일본 도착(1600), 동인도회사 설립(1602), 크바스트의 금은도 탐색 실패(1639)
// 블롬·코르넬리스·판 데르 베이크·야스베에와 블롬 가족 이야기는 지어낸 것

// 블롬으로 할 때: '선장'은 블롬, 주앙은 상대 인물
if(save.hero === 'blom') CHARS.hero = { nm:() => HERO(), look:'dutch', bg:'#a8642a' };
Object.assign(CHARS, {
  joao:      { nm:'주앙 드 알메이다', look:'hero',     bg:'#3d6b7d' },
  cornelis:  { nm:'코르넬리스',       look:'sailor',   bg:'#4a5a6b', old:true },
  vdbeek:    { nm:'상인 판 데르 베이크', look:'dutch', bg:'#5a4a3a', old:true },
  linschoten:{ nm:'린스호턴',         look:'beret',    bg:'#4a3a5a', old:true },
  londoner:  { nm:'런던 상인',        look:'merchant', bg:'#5a3a3a' },
  dunkirker: { nm:'됭케르크 선장',    look:'official', bg:'#3a3a3a' },
  factor:    { nm:'반탐 상관장 헤이르트', look:'dutch', bg:'#3a5a4a' },
  joosten:   { nm:'얀 요스턴',        look:'dutch',    bg:'#4a4a6b' },
  yasube:    { nm:'야스베에',         look:'samurai',  bg:'#3a5a6b' },
  spaniard:  { nm:'스페인 선장',      look:'official', bg:'#6b2a2a' },
  janblom:   { nm:'얀 블롬의 편지',   look:'dutch',    bg:'#7a6440', old:true },
});

// 블롬의 단서 6개
const BLOM_PIECES = {
  1: { place:'암스테르담', clue:'린스호턴의 메모: 일본 동쪽 금의 섬, 해도를 가진 알메이다 가문' },
  2: { place:'남대서양', clue:'주앙의 손가락에 끼워진 알메이다 가문의 반지' },
  3: { place:'말라카 해협', clue:'주앙의 해도에서 베낀 해류 그림' },
  4: { place:'마카오', clue:'티아구의 해도 조각: 뒷면에 "마지막 조각은 탐라에"' },
  5: { place:'일본 남쪽 바다', clue:'야스베에: 북위 35°, 검은 해류 너머' },
  6: { place:'안개 바다', clue:'주앙의 마지막 조각: 섬의 정확한 위치' },
};

const blomFather = [
  ['father', '1597년 여름. 드디어 섬에 닿았다. 티아구와 함께 안개 너머로 보았던 그 금빛 산허리가 눈앞에 있다.'],
  ['father', '1598년 봄. 이곳의 금이면 가문을 열 번은 일으키겠지. 그런데 이상하다. 금을 볼수록 마음이 텅 빈다.'],
  ['father', '1599년 가을. 열이 내리지 않는다. 바다가 보이는 언덕에 내 자리를 정해 두었다.'],
  ['father', '이 일지를 읽는 사람이 누구든 부탁한다. 해도를 불태워 다오. 이 섬은 바다에 남겨 두고, 너는 너의 삶으로 돌아가거라.'],
];

Object.assign(SCENES, {
  // ===== 1장 · 암스테르담의 아들 =====
  b1_intro: [
    ['title', '제1장 · 암스테르담의 아들'],
    ['narr', '1600년 봄, 암스테르담. 운하마다 돛대가 숲처럼 늘어서 있다. 네덜란드는 30년 넘게 스페인과 싸우는 중이다.'],
    ['narr', '4년 전, 바렌츠의 배가 북쪽 얼음 바다로 인도 가는 길을 찾아 떠났다. 배는 노바야제믈랴의 얼음에 갇혔고, 이듬해 돌아오는 길에 바렌츠와 여러 선원이 숨을 거두었다.'],
    ['narr', '그 선원 가운데 얀 블롬이 있었다. 아드리안 블롬의 아버지였다.'],
    ['cornelis', '도련님, 배는 준비됐습니다. 작지만 빠른 야흐트지요. 아버님과 얼음 오두막에서 겨울을 난 이 늙은이가 키를 잡겠습니다.'],
    ['hero', '코르넬리스, 아버지는 북쪽 길에서 실패했소. 나는 남쪽 길로 인도에 가겠소.'],
    ['narr', '상인 판 데르 베이크의 상관. 두툼한 장부 너머로 상인이 눈을 가늘게 뜬다.'],
    ['vdbeek', '동인도 항해에 돈을 대 달라? 자네 같은 애송이한테?'],
    ['vdbeek', '좋아. 먼저 장사 솜씨를 보여 주게. 절인 청어 12통을 런던에 팔아 오게.'],
    { run:'startFunds' },
    ['sys', '금화 150닢으로 시작해요. 암스테르담 교역소에서 절인 청어를 사서 런던으로 가세요.'],
  ],
  b1_london: [
    ['narr', '템스강 부두. 영국 상인이 청어 통을 두드려 본다.'],
    ['londoner', '좋은 청어로군. 값은 넉넉히 쳐 주지.'],
    ['sys', '청어 12통을 넘기고 금화 220닢을 받았다.'],
    ['londoner', '조심하게, 네덜란드 친구. 됭케르크 사략선이 해협에서 너희 배를 노리고 있어. 스페인 왕의 허가장을 받은 해적들이지.'],
    ['londoner', '그중 \'검은 독수리호\'에는 현상금이 걸려 있다네.'],
  ],
  b1_dunkirk_appear: [
    ['narr', '해협의 잿빛 물결 위로 검은 돛이 다가온다.'],
    ['dunkirker', '네덜란드 반란군의 배로군! 스페인 왕의 이름으로 너희 짐을 가져가겠다!'],
    ['hero', '우리는 반란군이 아니라 자유로운 상인이오. 덤벼 보시오!'],
  ],
  b1_dunkirk_down: [
    ['narr', '검은 독수리호가 기울며 잿빛 바다로 가라앉는다.'],
    ['sys', '현상금 금화 250닢을 받았다.'],
    ['cornelis', '아버님이 보셨다면 기뻐하셨을 겁니다. 이제 판 데르 베이크 영감에게 가시지요.'],
  ],
  b1_end: [
    ['vdbeek', '400닢을 벌어 오다니. 좋아, 계약하지. 상관 목수들이 자네 배를 손봐 줄 걸세.'],
    ['narr', '그날 밤, 상관에 낯선 노인이 찾아왔다. 엔크하위젠에서 왔다는 그는 낡은 공책을 내밀었다.'],
    ['linschoten', '나는 린스호턴이라 하오. 젊을 때 고아에서 포르투갈 사람들 밑에서 일했지.'],
    ['linschoten', '그들이 감추던 바닷길은 모두 책에 적었소. 하지만 한 가지는 적지 않았지.'],
    ['linschoten', '일본 동쪽 바다에 금의 섬이 있다는 소문. 그리고 그 섬의 해도를 가진 포르투갈 가문, 알메이다.'],
    ['sys', '단서 1: 린스호턴의 메모를 얻었다.'],
    ['hero', '금의 섬…'],
    ['cornelis', '도련님, 떠나기 전에 하나만. 노바야제믈랴에서 돌아오지 못한 선원들의 가족이 아직 어렵게 삽니다.'],
    { choice:[
      { t:'금화 100닢을 가족들에게 나눠 준다', reply:[{ run:() => {
        if(save.gold < 100) return [['sys', '금화가 모자라다.']];
        addGold(-100); save.story.flags.widows = true; persist();
        return [['cornelis', '…고맙습니다, 도련님. 아버님도 그러셨을 겁니다.'], ['sys', '금화 -100']];
      } }] },
      { t:'지금은 여유가 없다', reply:[['cornelis', '…알겠습니다.']] },
    ]},
    ['narr', '제1장 · 암스테르담의 아들 — 끝'],
    ['title', '제2장 · 남쪽 길'],
    ['cornelis', '희망봉까지는 멉니다. 식량과 물을 가득 채우고 남쪽으로 가시지요.'],
    { run:() => save.ship === 'jacht' ? [['cornelis', '그리고 이 작은 야흐트로는 희망봉 너머까지 버티기 어렵습니다. 돈이 모이면 마데이라나 엘미나에서 카라벨로 바꾸시지요.']] : [] },
  ],

  // ===== 2장 · 남쪽 길 =====
  b2_joao: [
    ['narr', '남대서양. 포르투갈 깃발을 단 카라벨 한 척이 나란히 다가온다.'],
    ['joao', '네덜란드 배가 이 바다까지? 여긴 포르투갈 왕의 바다요.'],
    ['hero', '바다는 누구의 것도 아니오. 나는 아드리안 블롬, 암스테르담의 상인이오.'],
    ['narr', '젊은 포르투갈 선장의 손가락에서 반지가 반짝인다. 린스호턴의 공책에 그려진 바로 그 문장이다.'],
    ['hero', '(알메이다 가문의 문장… 저 사람이 해도를 가진 사람이군.)'],
    ['joao', '나는 주앙 드 알메이다. 갈 길이 바쁘니 이만.'],
    { run:() => { Story.addPiece(2); return []; } },
    ['sys', '단서 2: 알메이다 가문의 반지를 보았다.'],
  ],
  b2_storm_done: [
    ['narr', '마침내 구름이 갈라지고, 따뜻한 인도양의 바람이 불어온다.'],
    ['cornelis', '폭풍의 곶을 넘었습니다! 이제 네덜란드 배들이 가는 길대로, 모리셔스 섬에서 물을 채우고 자바로 갑시다.'],
  ],
  b2_mauritius: [
    ['narr', '숲이 우거진 화산섬. 2년 전 네덜란드 함대가 이 섬에 닿아 마우리츠 공의 이름을 붙였다.'],
    ['narr', '해변을 뒤뚱뒤뚱 걸어 다니는 커다란 새들이 사람을 보고도 도망가지 않는다.'],
    ['cornelis', '도도라는 새입니다. 하하, 겁이 없군요. 맑은 샘도 있습니다!'],
    ['sys', '식량과 물을 가득 채웠다.'],
    ['narr', '제2장 · 남쪽 길 — 끝'],
    ['title', '제3장 · 반탐과 향료'],
    ['cornelis', '이제 북동쪽, 자바의 반탐으로 갑니다. 4년 전 하우트만의 배가 처음 닿은 항구지요.'],
  ],

  // ===== 3장 · 반탐과 향료 =====
  b3_banten: [
    ['narr', '자바 반탐. 후추 자루가 산처럼 쌓인 시장에 중국, 구자라트, 포르투갈, 그리고 네덜란드 상인들이 뒤섞여 있다.'],
    ['factor', '블롬이라고? 판 데르 베이크 영감의 편지를 받았네.'],
    ['factor', '후추는 여기서도 사지만, 진짜 돈은 향료 제도에 있지. 반다 섬의 육두구 말일세.'],
    ['factor', '반다에서 육두구 10개를 가져오게. 암스테르담에선 같은 무게의 은보다 비싸다네.'],
  ],
  b3_nutmeg_done: [
    ['factor', '훌륭해! 이 향이면 암스테르담 상인들이 줄을 서겠군.'],
    ['sys', '육두구 10개를 넘기고 금화 1200닢을 받았다.'],
    ['factor', '그런데 소식이 있네. 포르투갈 카라벨 한 척이 말라카 해협에서 옛 난파선을 뒤지고 있다더군. 알메이다라는 선장이야.'],
    ['hero', '주앙…! 해도의 다른 조각을 찾는 거요.'],
  ],
  b3_joao_appear: [
    ['narr', '해협의 난파선 위에서 포르투갈 선원들이 무언가를 끌어 올리고 있다.'],
    ['joao', '블롬! 남대서양에서 본 그 네덜란드 사람이군.'],
    ['hero', '그 해도, 혼자 가질 생각이오? 한번 봐야겠소.'],
    ['joao', '아버지의 해도는 아무에게도 넘기지 않소!'],
    ['sys', '주앙의 배를 멈춰 세우고 올라타 결투에서 이기세요.'],
  ],
  b3_joao_down: [
    ['narr', '칼끝이 주앙의 목 앞에서 멈춘다.'],
    ['joao', '…끝을 내시오.'],
    ['hero', '나는 해적이 아니오. 해도만 보면 되오.'],
    ['narr', '블롬은 주앙의 해도 조각을 촛불 아래 베껴 그렸다. 일본 남쪽에서 북동쪽으로 휘어지는 해류.'],
    ['sys', '단서 3: 해류가 그려진 해도를 베꼈다.'],
    ['joao', '다음에 만나면 이렇게 끝나지 않을 거요.'],
    ['narr', '제3장 · 반탐과 향료 — 끝'],
    ['title', '제4장 · 마카오의 노인'],
    ['cornelis', '주앙이 가는 곳은 마카오와 일본일 겁니다. 포르투갈 사람들의 동쪽 끝이지요.'],
  ],

  // ===== 4장 · 마카오의 노인 =====
  b4_macau: [
    ['narr', '마카오. 포르투갈 사람들의 동쪽 끝 항구. 네덜란드 배를 반기는 사람은 없다.'],
    ['cornelis', '조심하십시오. 얼마 전 반 넥 제독의 선원들이 이곳에서 붙잡혔다는 소문입니다.'],
    ['narr', '부두 뒷골목 선술집. 늙은 포르투갈 선원이 사채업자들에게 멱살을 잡혀 있다.'],
    ['tiago', '돈은 갚는다니까! 조금만 더…'],
    ['cornelis', '저 노인, 알메이다라는 이름을 중얼거립니다. 페르낭 선장의 옛 선원 같습니다.'],
    ['hero', '…그 빚, 얼마요?'],
    ['sys', '티아구의 빚은 금화 1000닢이다.'],
  ],
  b4_tiago: [
    ['tiago', '…네덜란드 사람이 왜 내 빚을?'],
    ['hero', '페르낭 드 알메이다의 해도 조각, 당신이 가지고 있지 않소?'],
    ['tiago', '어떻게 그걸…! 그건 주앙 도련님께 드릴 물건이오.'],
    ['hero', '빚은 이미 갚았소. 조각을 넘기면 당신은 자유요. 싫다면 저 사람들이 다시 오겠지.'],
    ['tiago', '…네덜란드 놈한테 빼앗겼다고 해야겠군.'],
    ['hero', '그렇게 말해도 좋소.'],
    ['sys', '단서 4: 페르낭의 해도 조각을 얻었다.'],
    ['narr', '조각 뒷면에 낯선 글씨가 적혀 있다. "마지막 조각은 탐라에."'],
    ['cornelis', '탐라… 조선의 섬입니다. 조선은 외국 배를 받아 주지 않습니다.'],
    ['hero', '그렇다면 주앙이 가겠지. 우리는 일본으로 가서 이 바다 이야기를 더 듣자.'],
  ],
  b4_nagasaki: [
    ['narr', '나가사키. 포르투갈 상인과 예수회 신부들의 항구. 네덜란드 사람을 보는 눈길이 차갑다.'],
    ['narr', '부두 상인이 소문을 전한다. 작년 봄 \'리프더호\'라는 네덜란드 배가 분고 해안에 닿았고, 살아남은 선원들은 동쪽으로 갔다고.'],
    ['cornelis', '같은 네덜란드 사람들입니다! 사카이 쪽으로 가면 소식을 들을 수 있을 겁니다.'],
    ['sys', '그런데 항구 밖에서 포르투갈 카라벨이 기다리고 있다는 소식이 들려온다.'],
  ],
  b4_joao_appear: [
    ['joao', '블롬! 티아구 노인의 조각을 빼앗았다지!'],
    ['hero', '빼앗은 게 아니라 샀소. 노인의 목숨값으로.'],
    ['joao', '말장난은 그만두시오. 돌려받겠소!'],
    ['sys', '주앙의 배를 멈춰 세우고 올라타 결투에서 이기세요.'],
  ],
  b4_joao_down: [
    ['narr', '두 번째 결투도 블롬의 승리로 끝났다.'],
    ['joao', '…당신은 왜 그 섬을 찾소? 돈 때문이오?'],
    ['hero', '내 아버지는 북쪽 얼음 바다에서 인도 가는 길을 찾다가 죽었소. 나는 아버지가 못 간 곳까지 가 보고 싶소.'],
    ['joao', '…내 아버지도 그 섬을 찾다가 사라졌소.'],
    ['narr', '두 선장은 한동안 말없이 서로를 바라보았다.'],
    ['joao', '다음엔 그 섬에서 만납시다. 그때는 지지 않겠소.'],
    ['narr', '주앙의 배는 북서쪽, 조선 쪽으로 사라졌다.'],
    ['narr', '제4장 · 마카오의 노인 — 끝'],
    ['title', '제5장 · 리프더호의 사람들'],
    ['cornelis', '사카이로 가시지요. 리프더호 선원들이 그쪽에 있다고 합니다.'],
  ],

  // ===== 5장 · 리프더호의 사람들 =====
  b5_sakai: [
    ['narr', '사카이. 일본에서 손꼽히는 상인 도시. 부두에서 낯익은 네덜란드 말이 들린다.'],
    ['joosten', '네덜란드 사람이라고? 나는 얀 요스턴, 리프더호의 선원이오!'],
    ['joosten', '다섯 척이 함께 떠났는데 일본에 닿은 건 리프더호 한 척뿐이었소. 살아남은 사람도 스물 남짓이지.'],
    ['joosten', '항해사 윌리엄 애덤스는 이에야스 공 곁에 있소. 우리가 고향에 돌아갈 날이 올지…'],
    ['hero', '금의 섬 이야기를 들은 적 있소?'],
    ['joosten', '하하, 그 이야기라면 이 사람에게 물어보시오.'],
    ['narr', '그을린 얼굴의 일본 어부가 고개를 숙인다.'],
    ['yasube', '야스베에라 하오. 이즈 바다에서 고기를 잡았지.'],
    ['yasube', '검은 해류를 타고 동쪽으로 사흘을 가면, 안개 속에 금빛 산이 보인다는 이야기가 있소. 우리 할아버지가 봤다고 했지.'],
    ['yasube', '데려가 주면 길을 안내하겠소.'],
    ['sys', '야스베에가 동료가 되었다.'],
    ['joosten', '조심하시오. 마닐라의 스페인 갤리온이 그 섬을 찾는다며 일본 남쪽 바다를 돌고 있소. 네덜란드 배를 보면 가만두지 않을 거요.'],
  ],
  b5_spain_appear: [
    ['narr', '남쪽 수평선에 높은 선루를 단 갤리온이 나타난다. 흰 바탕에 붉은 X자 깃발.'],
    ['spaniard', '네덜란드 반란군 놈들! 이 바다는 스페인 왕의 것이다!'],
    ['hero', '또 그 소리군. 포문을 열어라!'],
  ],
  b5_spain_down: [
    ['narr', '갤리온이 가라앉기 전, 선원들이 선장실에서 해도 한 장을 건져 왔다.'],
    ['narr', '스페인 해도에는 일본 동쪽 바다에 \'리카 데 오로(금이 많은 섬)\'가 그려져 있다. 하지만 위치가 제각각이다.'],
    ['yasube', '하하, 거기엔 아무것도 없소. 섬은 북위 35도, 검은 해류 너머요.'],
    ['sys', '단서 5: 섬은 북위 35°, 해류 너머에 있다.'],
    ['narr', '제5장 · 리프더호의 사람들 — 끝'],
    ['title', '제6장 · 황금의 섬'],
    ['hero', '주앙은 탐라로 갔소. 마지막 조각을 가지고 섬으로 올 거요.'],
    ['cornelis', '그렇다면 안개 바다에서 기다리지요. 이번이 마지막입니다, 도련님.'],
  ],

  // ===== 6장 · 황금의 섬 =====
  b6_fog: [
    ['narr', '동쪽으로 갈수록 안개가 짙어진다. 야스베에의 말대로 해류가 북동쪽으로 배를 민다.'],
    ['yasube', '이 근처요. 하지만 안개가 걷히지 않으면 섬은 보이지 않소.'],
    ['narr', '사흘을 기다렸다. 나흘째 새벽, 안개 너머로 포르투갈 깃발이 보였다.'],
    ['cornelis', '주앙의 배입니다!'],
  ],
  b6_joao_appear: [
    ['joao', '블롬. 결국 여기까지 왔군.'],
    ['hero', '마지막 조각, 가져왔소?'],
    ['joao', '아버지의 일지와 함께. 하지만 당신에게는 넘기지 않소.'],
    ['hero', '그럼 바다에게 묻지. 이번이 마지막이오, 알메이다!'],
    ['sys', '주앙의 배를 멈춰 세우고 올라타 마지막 결투에서 이기세요.'],
  ],
  b6_joao_down: [
    ['narr', '주앙의 칼이 갑판 위로 떨어진다.'],
    ['joao', '…세 번 다 졌군. 끝을 내시오.'],
    { choice:[
      { t:'칼을 거두고 그와 함께 섬으로 간다', reply:[
        { run:() => { save.story.flags.spareJoao = true; persist(); return []; } },
        ['hero', '당신 아버지의 섬이오. 함께 갑시다.'],
        ['joao', '…네덜란드 사람이 이럴 줄은 몰랐소.'],
      ]},
      { t:'그를 묶고 마지막 조각을 가져간다', reply:[
        { run:() => { save.story.flags.spareJoao = false; persist(); return []; } },
        ['joao', '…좋소. 그것이 당신의 정의라면.'],
      ]},
    ]},
    ['narr', '마지막 조각을 맞추자 섬의 정확한 위치가 드러났다.'],
    ['sys', '단서 6: 섬의 정확한 위치'],
    ['narr', '그 순간 안개가 갈라지고, 금빛 산허리가 햇빛에 번쩍였다.'],
    ['sys', '섬 서쪽의 작은 만으로 다가가 상륙하세요.'],
  ],
  b6_island: [
    ['narr', '작은 만에 배를 대자 발밑의 모래가 햇빛에 반짝인다. 금가루다.'],
    ['cornelis', '도련님… 모래에 금이 섞여 있습니다!'],
    ['narr', '골짜기 끝 언덕에 작은 오두막이 서 있다. 탁자 위에 포르투갈 말로 쓰인 낡은 일지 한 권.'],
    { run:() => save.story.flags.spareJoao
      ? [['joao', '아버지의 글씨요… 내가 읽겠소.']]
      : [['hero', '포르투갈 글이군. 린스호턴에게 배운 것으로 읽을 수 있겠소.']] },
    ...blomFather,
    ['narr', '오두막 뒤 언덕에 돌무덤과 나무 십자가가 서 있다. 칼로 새긴 글자 "F. de A."'],
    { run:() => save.story.flags.spareJoao ? [['joao', '아버지…'], ['narr', '블롬은 말없이 모자를 벗었다.']] : [] },
    ['hero', '(아버지는 얼음 속에서, 이 사람은 금 속에서… 둘 다 끝내 집에 돌아가지 못했구나.)'],
    ['cornelis', '도련님, 이제 어떻게 하시겠습니까?'],
    { choice:[
      { t:'금을 싣고 가서 회사에 섬을 알린다', reply:[{ run:() => { save.story.flags.ending = 'voc'; persist(); return []; } }] },
      { t:'페르낭의 뜻대로 해도를 태운다', reply:[{ run:() => { save.story.flags.ending = 'secret'; persist(); return []; } }] },
    ]},
  ],
});

Object.assign(BOSSES, {
  dunkirk: { nm:'됭케르크 사략선 \'검은 독수리호\'', lon:2.3, lat:51.4, hull:190, crew:22, lvl:3, dmg:10, appear:'b1_dunkirk_appear' },
  joao1:   { nm:'주앙의 카라벨', lon:97.4, lat:7.3, hull:300, crew:26, lvl:5, dmg:12, key:'ship_caravel', appear:'b3_joao_appear', noSink:true, capHp:110, capName:'주앙' },
  joao2:   { nm:'주앙의 카라벨', lon:127.0, lat:32.0, hull:420, crew:32, lvl:7, dmg:14, key:'ship_caravel', appear:'b4_joao_appear', noSink:true, capHp:130, capName:'주앙' },
  spain:   { nm:'스페인 갤리온 산티아고호', lon:133.5, lat:30.5, hull:460, crew:40, lvl:7, dmg:14, key:'ship_galleon', appear:'b5_spain_appear' },
  joao3:   { nm:'주앙의 카라벨', lon:145.6, lat:35.0, hull:520, crew:38, lvl:8, dmg:15, key:'ship_caravel', appear:'b6_joao_appear', noSink:true, capHp:160, capName:'주앙' },
});

Object.assign(STEPS, {
  b1_intro: { chap:1, goal:'암스테르담에서 이야기가 시작돼요', target:{ port:'amsterdam' },
    onPort:{ any:{ scene:'b1_intro', next:'b1_herring' } } },
  b1_herring: { chap:1, goal:() => `절인 청어 12통을 런던으로 (실은 청어 ${cargoQ('herring')}/12)`,
    target:() => ({ port: cargoQ('herring') >= 12 ? 'london' : 'amsterdam' }),
    onPort:{ london:{ when:() => cargoQ('herring') >= 12, run:'deliverHerring', scene:'b1_london', next:'b1_dunkirk' } } },
  b1_dunkirk: { chap:1, goal:'됭케르크 사략선 \'검은 독수리호\' 처치', target:{ boss:'dunkirk' }, boss:'dunkirk',
    onBoss:{ dunkirk:{ run:'bountyB', scene:'b1_dunkirk_down', next:'b1_invest' } } },
  b1_invest: { chap:1, goal:() => `판 데르 베이크 상관에 금화 400 맡기기 (보유 ${save.gold})`, target:{ port:'amsterdam' },
    action:{ port:'amsterdam', label:'📜 판 데르 베이크 상관 · 투자 계약 (금화 400)', when:() => save.gold >= 400, run:'investB', scene:'b1_end', piece:1, next:'b2_south' } },

  b2_south: { chap:2, goal:'남쪽으로 · 희망봉을 돌아 인도양으로 (폭풍 주의)', target:{ pt:{ lon:20, lat:-37, nm:'희망봉 앞바다' } },
    // 남대서양에서 주앙의 배와 처음 만남
    seaEvent:{ id:'joao_meet', when:sea => toLonLat(sea.player.img.x, sea.player.img.y)[1] < -6, ship:'ship_caravel', shipName:'주앙의 카라벨', scene:'b2_joao' },
    storm:{ zone:(lon, lat) => lat < -31 && lon > 11 && lon < 30, passLon:28, start:'c2_storm_start', scene:'b2_storm_done', next:'b2_mauritius' } },
  b2_mauritius: { chap:2, goal:'모리셔스 섬에 들러 물과 식량 얻기', target:{ pt:{ lon:57.2, lat:-20.3, nm:'모리셔스 섬' } },
    reach:{ lon:57.2, lat:-20.3, r:180, run:'mauritius', scene:'b2_mauritius', next:'b3_banten' } },

  b3_banten: { chap:3, goal:'자바의 반탐에 입항하기', target:{ port:'banten' },
    onPort:{ banten:{ scene:'b3_banten', next:'b3_nutmeg' } } },
  b3_nutmeg: { chap:3, goal:() => `반다의 육두구 10개를 반탐 상관으로 (실은 육두구 ${cargoQ('nutmeg')}/10)`,
    target:() => ({ port: cargoQ('nutmeg') >= 10 ? 'banten' : 'banda' }),
    onPort:{ banten:{ when:() => cargoQ('nutmeg') >= 10, run:'deliverNutmeg', scene:'b3_nutmeg_done', next:'b3_joao' } } },
  b3_joao: { chap:3, goal:'말라카 해협에서 주앙의 배 멈춰 세우기', target:{ boss:'joao1' }, boss:'joao1',
    onBoss:{ joao1:{ scene:'b3_joao_down', piece:3, next:'b4_macau' } } },

  b4_macau: { chap:4, goal:'마카오에 입항하기', target:{ port:'macau' },
    onPort:{ macau:{ scene:'b4_macau', next:'b4_tiago' } } },
  b4_tiago: { chap:4, goal:() => `티아구의 빚 금화 1000 갚아 주기 (보유 ${save.gold})`, target:{ port:'macau' },
    action:{ port:'macau', label:'💰 티아구의 빚 갚아 주기 · 금화 1000', when:() => save.gold >= 1000, run:'payTiago', scene:'b4_tiago', piece:4, next:'b4_nagasaki' } },
  b4_nagasaki: { chap:4, goal:'나가사키에 입항하기', target:{ port:'nagasaki' },
    onPort:{ nagasaki:{ scene:'b4_nagasaki', next:'b4_joao' } } },
  b4_joao: { chap:4, goal:'나가사키 앞바다에서 주앙과 2차전', target:{ boss:'joao2' }, boss:'joao2',
    onBoss:{ joao2:{ scene:'b4_joao_down', next:'b5_sakai' } } },

  b5_sakai: { chap:5, goal:'사카이에서 리프더호 선원 찾기', target:{ port:'sakai' },
    onPort:{ sakai:{ scene:'b5_sakai', next:'b5_spain' } } },
  b5_spain: { chap:5, goal:'일본 남쪽 바다의 스페인 갤리온 물리치기', target:{ boss:'spain' }, boss:'spain',
    onBoss:{ spain:{ scene:'b5_spain_down', piece:5, next:'b6_east' } } },

  b6_east: { chap:6, goal:'북위 35°, 일본 동쪽 안개 바다에서 주앙 기다리기', target:{ pt:{ lon:146.4, lat:35.0, nm:'황금의 섬' } },
    fog:{ lon:146.4, lat:35.0, r:8, max:0.8 },
    reach:{ lon:146.4, lat:35.0, r:320, scene:'b6_fog', next:'b6_battle' } },
  b6_battle: { chap:6, goal:'안개 속에서 주앙과 마지막 결전', target:{ boss:'joao3' }, boss:'joao3',
    fog:{ lon:146.4, lat:35.0, r:8, max:0.5 },
    onBoss:{ joao3:{ scene:'b6_joao_down', piece:6, next:'b6_land' } } },
  b6_land: { chap:6, goal:'황금의 섬 서쪽 만에 상륙하기', target:{ pt:{ lon:145.75, lat:35.0, nm:'황금의 섬 · 서쪽 만' } },
    reach:{ lon:145.75, lat:35.0, r:150, scene:'b6_island', next:'b_end', after:'ending' } },

  b_end:  { chap:6, goal:'엔딩', target:null, ending:true },
  b_free: { chap:'항해 중', goal:'자유 항해 · 엔딩 뒤에도 바다는 이어져요', target:null },
});

Object.assign(STORY_RUN, {
  deliverHerring(){ removeCargo('herring', 12); addGold(220); },
  bountyB(){ addGold(250); },
  investB(){
    addGold(-400);
    const sea = seaScene();
    if(save.up.hull < MAX_LV){ save.up.hull++; if(sea && sea.applyUpgrades) sea.applyUpgrades(); toast('투자 계약 · 선체 강화 +1'); }
    else { addGold(300); toast('투자 계약 · 금화 +300'); }
    persist();
  },
  mauritius(){ save.sup.food = save.sup.water = Supply.cap(); persist(); },
  deliverNutmeg(){ removeCargo('nutmeg', 10); addGold(1200); },
  payTiago(){ addGold(-1000); },
});
