// ================= 주점 장면 =================
// '주점 · 소문 듣기'를 누르면 항구 화면 위쪽(지역·항구 이름·설명 자리)이 주점 안 풍경으로 바뀌어요.
//  · 왼쪽 위: 지역 · 항구 이름 / 천장에 매달린 나무 간판: 주점 이름
//  · 말풍선: 주인이 들려주는 소문 / 주인 아래 계산대 앞: '주인 ○○'
//  · 주인은 가만히 있지 않아요(아이들 모션): 숨쉬기, 고개 까딱, 행주로 계산대 닦기, 두건 끝 흔들림, 등불 깜빡임
// 다른 메뉴를 누르거나 항구에 다시 들어오면 원래 화면으로 돌아가요.

// 항구마다 [주점 이름, 주인 이름, 차림, 색]
// 차림: kerchief 두건 · cap 납작 모자 · turban 터번 · kofia 수놓은 둥근 모자 · headcloth 매듭 두건 · skullcap 중국식 둥근 모자 · hachimaki 머리띠와 상투
const TAVERNS = {
  lisbon:       ['황금 닻', '루이사', 'kerchief', '#8a2f2f'],
  madeira:      ['포도나무 그늘', '마르티냐', 'kerchief', '#3f6b4a'],
  seville:      ['은빛 갤리온', '디에고', 'kerchief', '#6b2f5a'],
  algiers:      ['초승달', '무스타파', 'turban', '#d9ccb0'],
  venice:       ['산 마르코의 사자', '조반나', 'kerchief', '#2f4f8a'],
  london:       ['백조와 왕관', '톰', 'cap', '#6b5238'],
  amsterdam:    ['청어 세 마리', '얀티어', 'cap', '#556070'],
  capeverde:    ['소금 바람', '마리아나', 'headcloth', '#c9783a'],
  elmina:       ['성채 아래', '코피', 'kofia', '#e8dcc0'],
  saotome:      ['사탕수수 통', '아마루', 'kerchief', '#9a6a2a'],
  luanda:       ['검은 모래', '안토니아', 'headcloth', '#6b3f8a'],
  sofala:       ['금빛 강', '무함마드', 'kofia', '#e8dcc0'],
  mozambique:   ['섬의 등불', '알리', 'kofia', '#d9c7a0'],
  mombasa:      ['산호 문', '파투마', 'headcloth', '#2f7a7a'],
  mogadishu:    ['유향 바람', '압디', 'kofia', '#e8dcc0'],
  aden:         ['커피 향', '사이드', 'turban', '#e8dcc0'],
  muscat:       ['다우의 돛', '살림', 'turban', '#c9a24a'],
  hormuz:       ['진주 시장', '바흐람', 'turban', '#3f6b8a'],
  diu:          ['성벽 아래', '비크람', 'turban', '#d9822f'],
  goa:          ['성 카타리나', '로자', 'kerchief', '#8a2f2f'],
  cochin:       ['후추 바람', '라만', 'turban', '#f3ecd9'],
  colombo:      ['계피 껍질', '페레라', 'headcloth', '#b8763a'],
  masulipatnam: ['무명 베틀', '벤카트', 'turban', '#c94a4a'],
  bengal:       ['갠지스의 물', '라힘', 'turban', '#e8dcc0'],
  pegu:         ['금탑', '마웅', 'headcloth', '#d9b04a'],
  ayutthaya:    ['코끼리 둥지', '솜찻', 'headcloth', '#8a4a2f'],
  aceh:         ['후추 항구', '이스칸다르', 'headcloth', '#2f5a3f'],
  malacca:      ['해협의 달', '시티', 'headcloth', '#b8763a'],
  banten:       ['정향 꽃', '와양', 'headcloth', '#8a5a2f'],
  brunei:       ['물 위의 집', '하지', 'headcloth', '#c9a24a'],
  ternate:      ['화산 그늘', '바부', 'headcloth', '#8a2f2f'],
  banda:        ['육두구 숲', '렌타', 'headcloth', '#4a7a3f'],
  manila:       ['갤리온 부두', '이사벨', 'kerchief', '#2f4f8a'],
  macau:        ['바다의 여신', '아쏭', 'skullcap', '#2b3b55'],
  yuegang:      ['월항 등불', '린 노인', 'skullcap', '#3a2b55'],
  ryukyu:       ['류큐 거북', '마부이', 'hachimaki', '#f3ecd9'],
  nagasaki:     ['남만 바람', '오센', 'hachimaki', '#f3ecd9'],
  sakai:        ['차 거품', '소베에', 'hachimaki', '#f3ecd9'],
  // 신대륙
  veracruz:     ['은 노새', '파스쿠알', 'kerchief', '#7a3a2a'],
  havana:       ['함대의 닻', '카탈리나', 'kerchief', '#2f6b6b'],
  santodomingo: ['첫 번째 종', '레오노르', 'kerchief', '#6b4a8a'],
  sanjuan:      ['엘 모로의 등불', '후아니코', 'cap', '#5a3a2a'],
  jamaica:      ['올스파이스 나무', '마르티나', 'headcloth', '#3f7a4a'],
  portobelo:    ['노새 행렬', '에스테반', 'kerchief', '#8a6a2a'],
  maracaibo:    ['호수의 불빛', '도로테아', 'headcloth', '#9a4a2a'],
  cayenne:      ['와일드 코스트', '피터르', 'cap', '#4a5a3a'],
  pernambuco:   ['설탕 방아', '베아트리스', 'kerchief', '#7a2f4a'],
};
const tavernOf = id => TAVERNS[id] || ['항구 주점', '주인', 'kerchief', '#8a2f2f'];

// 머리에 쓰는 것 (머리 중심 252, 76 기준)
function keeperHat(look, c){
  const tail = (d, col) => `<path class="kp-tail" d="${d}" fill="${col}"/>`;
  switch(look){
    case 'cap': return `<path d="M233 66 Q234 52 252 50 Q272 51 272 62 L281 66 Q262 63 233 66 Z" fill="${c}"/><path d="M233 66 Q256 61 281 66" stroke="rgba(243,236,217,.25)" stroke-width="1.5" fill="none"/>`;
    case 'turban': return `<path d="M231 67 Q228 45 252 43 Q276 45 273 67 Q262 58 252 58 Q242 58 231 67 Z" fill="${c}"/><path d="M234 58 Q252 49 270 58 M236 50 Q252 44 268 51" stroke="rgba(0,0,0,.22)" stroke-width="2" fill="none"/>`;
    case 'kofia': return `<path d="M237 63 L238 51 Q252 46 266 51 L267 63 Q252 59 237 63 Z" fill="${c}"/><path d="M240 56 L264 56" stroke="#8a5a32" stroke-width="2" stroke-dasharray="3 2"/>`;
    case 'headcloth': return `<path d="M235 65 Q236 54 252 52 Q268 54 269 65 Q252 59 235 65 Z" fill="${c}"/>` + tail('M256 53 L262 38 L268 50 Z', c);
    case 'skullcap': return `<path d="M237 64 Q238 52 252 51 Q266 52 267 64 Q252 60 237 64 Z" fill="${c}"/><circle cx="252" cy="49" r="3.2" fill="#b8423a"/>`;
    case 'hachimaki': return `<path d="M247 59 Q250 48 259 52 L257 60 Z" fill="#10181c"/><rect x="234" y="62" width="36" height="5" rx="2" fill="${c}"/>` + tail('M268 63 L281 59 L279 68 Z', c);
    default: return `<path d="M236 54 Q252 47 268 54 Q271 64 268 66 Q252 60 236 66 Q233 64 236 54 Z" fill="${c}"/>` + tail('M266 58 L278 52 L276 64 Z', c); // kerchief
  }
}

// 주점 안 (360 x 200) — 게임의 실루엣 그림체
function tavernSVG(look, color){
  const planks = Array.from({ length:10 }, (_, i) => `<line x1="${28 + i*34}" y1="0" x2="${28 + i*34}" y2="200"/>`).join('');
  return `<svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <defs>
  <linearGradient id="tvWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a180d"/><stop offset="1" stop-color="#3d2414"/></linearGradient>
  <radialGradient id="tvGlow" cx="0.95" cy="0.2" r="0.75"><stop offset="0" stop-color="#ffc867" stop-opacity=".55"/><stop offset=".45" stop-color="#e08a3a" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <linearGradient id="tvBar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e4325"/><stop offset=".12" stop-color="#4b2b17"/><stop offset="1" stop-color="#2c180c"/></linearGradient>
 </defs>
 <rect width="360" height="200" fill="url(#tvWall)"/>
 <g stroke="#1c0f07" stroke-width="2" opacity=".55">${planks}</g>
 <rect x="150" y="22" width="52" height="40" rx="3" fill="#0f2f3e" stroke="#5a3a20" stroke-width="4"/>
 <circle cx="188" cy="34" r="6" fill="#f3e2a8" opacity=".9"/>
 <path d="M150 52 Q165 47 176 52 T202 52 L202 62 L150 62 Z" fill="#1d5a73"/>
 <line x1="176" y1="22" x2="176" y2="62" stroke="#5a3a20" stroke-width="3"/>
 <rect x="14" y="58" width="122" height="6" fill="#6b4226"/><rect x="14" y="104" width="122" height="6" fill="#6b4226"/>
 <rect x="22" y="36" width="11" height="22" rx="2" fill="#5d7f48"/><rect x="25" y="28" width="5" height="9" fill="#5d7f48"/>
 <rect x="40" y="40" width="13" height="18" rx="3" fill="#8b3b2c"/><rect x="44" y="33" width="5" height="8" fill="#8b3b2c"/>
 <rect x="60" y="34" width="10" height="24" rx="2" fill="#c9a24a" opacity=".85"/><rect x="63" y="26" width="4" height="9" fill="#c9a24a" opacity=".85"/>
 <ellipse cx="88" cy="50" rx="11" ry="8" fill="#a98a5c"/><rect x="85" y="38" width="6" height="6" fill="#a98a5c"/>
 <rect x="106" y="38" width="12" height="20" rx="2" fill="#4c6d7c"/><rect x="109" y="31" width="5" height="8" fill="#4c6d7c"/>
 <rect x="24" y="84" width="14" height="20" rx="3" fill="#7a5a34"/><rect x="44" y="88" width="16" height="16" rx="2" fill="#d9ccb0" opacity=".8"/>
 <rect x="66" y="80" width="11" height="24" rx="2" fill="#8b3b2c"/><rect x="69" y="73" width="5" height="8" fill="#8b3b2c"/>
 <rect x="84" y="86" width="22" height="18" rx="9" fill="#5d7f48"/><rect x="112" y="82" width="12" height="22" rx="2" fill="#c9a24a" opacity=".85"/>
 <line x1="346" y1="0" x2="346" y2="26" stroke="#1c0f07" stroke-width="2"/>
 <path d="M336 26 L356 26 L353 52 L339 52 Z" fill="#1c0f07"/><rect class="tv-lamp" x="340" y="30" width="12" height="18" rx="2" fill="#ffd27a"/>
 <rect class="tv-glow" width="360" height="200" fill="url(#tvGlow)"/>
 <g transform="translate(10,16)">
  <g class="kp-body">
   <path d="M206 150 Q206 104 252 100 Q298 104 298 150 Z" fill="#10181c"/>
   <rect x="244" y="86" width="16" height="18" fill="#10181c"/>
   <path d="M236 108 Q252 104 268 108 L266 150 L238 150 Z" fill="#d9ccb0" opacity=".85"/>
   <line x1="240" y1="108" x2="236" y2="94" stroke="#d9ccb0" stroke-width="3" opacity=".85"/><line x1="264" y1="108" x2="268" y2="94" stroke="#d9ccb0" stroke-width="3" opacity=".85"/>
  </g>
  <g class="kp-head"><ellipse cx="252" cy="76" rx="17" ry="19" fill="#10181c"/>${keeperHat(look, color)}</g>
  <g class="kp-arm">
   <path d="M282 110 Q304 110 308 126 L296 130 Q294 120 280 120 Z" fill="#10181c"/>
   <rect x="292" y="124" width="20" height="6" rx="2" fill="#e8dcc0"/>
  </g>
 </g>
 <g><ellipse cx="44" cy="150" rx="26" ry="9" fill="#5a3a20"/><rect x="18" y="150" width="52" height="34" fill="#4b2b17"/><rect x="18" y="158" width="52" height="4" fill="#2c180c"/><rect x="18" y="174" width="52" height="4" fill="#2c180c"/></g>
 <rect x="0" y="146" width="360" height="54" fill="url(#tvBar)"/>
 <rect x="0" y="146" width="360" height="4" fill="#8a5a32"/>
 <g><rect x="208" y="130" width="14" height="17" rx="2" fill="#a98a5c"/><path d="M222 134 Q230 138 222 143" fill="none" stroke="#a98a5c" stroke-width="3"/><rect x="208" y="128" width="14" height="4" rx="2" fill="#f3ecd9" opacity=".8"/></g>
 <g><rect x="150" y="134" width="11" height="13" rx="2" fill="#a98a5c" opacity=".9"/><rect x="150" y="132" width="11" height="3" rx="1.5" fill="#f3ecd9" opacity=".7"/></g>
</svg>`;
}

const Tavern = {
  on: false,
  // 주점 장면을 보여 주고, 주인이 말풍선으로 소문을 들려줌
  show(p, text){
    const [nm, who, look, color] = tavernOf(p.id), el = $('tavern');
    if(!this.on || el.dataset.port !== p.id){
      el.innerHTML = tavernSVG(look, color) +
        `<span class="tvChip">${p.region} · <b>${p.nm}</b></span>
         <div class="tvSign"><b>주점 「${nm}」</b></div>
         <div class="tvBubble" id="tvBubble"></div>
         <div class="tvOwner"><small>주인 </small>${who}</div>`;
      el.dataset.port = p.id;
    }
    const b = $('tvBubble'); b.textContent = `“${text}”`;
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); // 새 소문마다 살짝 튀어나옴
    ['pRegion', 'pName', 'pOrg', 'pDesc', 'pRumor'].forEach(id => $(id).hidden = true);
    el.hidden = false; this.on = true;
  },
  // 원래 항구 화면으로
  hide(){
    if(!this.on) return;
    $('tavern').hidden = true; this.on = false;
    ['pRegion', 'pName', 'pOrg', 'pDesc'].forEach(id => $(id).hidden = false);
  },
};
