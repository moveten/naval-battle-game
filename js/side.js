// ================= 곁가지 이야기 =================
// · 동료 이야기(mate): 그 동료가 배에 있을 때 start 항구('any'면 아무 항구)에 들어가면 시작
// · 항구 이야기(port): 그 항구 메뉴의 '📜 부탁' 버튼으로 시작
// · 단계(steps) 종류
//     port + when : 그 항구에 들어갈 때 조건이 맞으면 ('any'면 아무 항구)
//     port + action : 그 항구의 버튼으로 금화를 내고 진행
//     reach{lon,lat,r} : 바다의 그 지점에 가면 · south: 그 위도보다 남쪽으로 가면
//     kills : 이야기가 시작된 뒤 해적선을 그만큼 처치 · sites : 탐험지를 그만큼 찾으면 · test : 직접 조건
// · 보상(reward): skill[동료, 능력치] +1 · items · gold · fn

const sideIdx = id => Object.keys(STEPS).indexOf(id);
const SIDE = {
  // ---------- 동료 이야기 ----------
  manuel: { nm:'마누엘의 딸', mate:'manuel', hero:'joao', start:'lisbon', cond:() => sideIdx(save.story.step) >= sideIdx('c2_elmina'),
    intro:[
      ['manuel', '도련님, 부탁이 하나 있습니다. …제게 딸이 하나 있습니다. 레오노르라고.'],
      ['manuel', '20년 전 바다로 나가면서 버려두다시피 했지요. 그 아이가 고아의 병사에게 시집갔다는 편지가 왔습니다.'],
      ['manuel', '고아에 들르면 리스본 포도주 몇 통이라도 전해 주고 싶습니다. 그 아이 어미가 좋아하던 술이라서요.'],
    ],
    steps:[{ goal:() => `포도주 3통을 싣고 고아로 (${need('wine', 3)})`, port:'goa', when:() => cargoQ('wine') >= 3, run:() => removeCargo('wine', 3), scene:[
      ['narr', '고아 성벽 아래 작은 집. 아이를 안은 젊은 여인이 문을 연다.'],
      ['manuel', '…레오노르.'],
      ['narr', '여인은 한참을 말없이 서 있다가, 아이를 마누엘의 품에 안겨 주었다.'],
      ['manuel', '(목이 메어) …이 녀석 이름이 뭐냐?'],
      ['narr', '"마누엘이에요. 할아버지 이름을 따서요."'],
    ] }],
    reward:{ skill:['manuel', 'nav'], items:{ repair:2 } } },

  antonio: { nm:'고려 마을의 사람들', mate:'antonio', hero:'joao', start:'nagasaki',
    intro:[
      ['antonio', '선장님, 나가사키 뒷골목에 조선 사람들이 모여 사는 마을이 있다고 합니다. 저처럼 전쟁 때 끌려온 사람들입니다.'],
      ['antonio', '몸값을 치르지 못해 아직 남의 집에 묶여 있는 사람이 많다고 합니다.'],
    ],
    steps:[{ goal:'나가사키에서 조선 사람들의 몸값 치르기 (금화 400)', port:'nagasaki', action:{ label:'💰 조선 사람들의 몸값 치르기 · 금화 400', cost:400 }, scene:[
      ['narr', '좁은 골목에서 낯익은 말소리가 들린다. 경상도 말, 전라도 말.'],
      ['antonio', '이제 자유입니다. 대마도를 거쳐 고향으로 가는 배가 있다고 합니다.'],
      ['narr', '한 노인이 안토니오의 손을 잡고 오래 놓지 않았다.'],
      ['antonio', '…고맙습니다, 선장님. 제가 받은 자유를 조금은 갚은 것 같습니다.'],
    ] }],
    reward:{ skill:['antonio', 'trd'], items:{ rosary:1 } } },

  cornelis: { nm:'남십자성', mate:'cornelis', hero:'blom', start:'any', cond:() => sideIdx(save.story.step) >= sideIdx('b2_south'),
    intro:[
      ['cornelis', '도련님, 남쪽 바다에 가면 꼭 보고 싶은 별이 있습니다. 남십자성이라고 하지요.'],
      ['cornelis', '얼음 오두막에서 석 달 가까이 해를 못 봤습니다. 그때 다짐했지요. 살아 나가면 남쪽 하늘을 보겠다고.'],
    ],
    steps:[{ goal:'남위 25°보다 남쪽 바다로', south:-25, scene:[
      ['narr', '구름 한 점 없는 밤. 남쪽 하늘에 네 개의 별이 십자가 모양으로 빛난다.'],
      ['cornelis', '…저것이군요. 얀, 자네도 보고 있나.'],
      ['narr', '늙은 갑판장은 오래도록 하늘을 올려다보았다. 그리고 별의 높이를 재는 직각기를 블롬의 손에 쥐여 주었다.'],
    ] }],
    reward:{ skill:['cornelis', 'nav'], items:{ crossstaff:1 } } },

  yasube: { nm:'이즈의 어머니', mate:'yasube', hero:'blom', start:'any',
    intro:[['yasube', '선장, 동쪽으로 가는 길에 이즈 반도에 잠깐 들러 주겠소? 늙은 어머니가 혼자 바다를 보며 기다리오.']],
    steps:[{ goal:'이즈 반도 앞바다로', reach:{ lon:138.9, lat:34.5, r:160, nm:'이즈 반도' }, scene:[
      ['narr', '검은 모래 해변의 작은 어촌. 허리 굽은 노파가 그물을 손질하다 고개를 든다.'],
      ['yasube', '어머니, 저 왔습니다. 서양 배를 타고요.'],
      ['narr', '노파는 아들의 얼굴을 쓰다듬고, 말린 생선 꾸러미를 배에 실어 주었다.'],
    ] }],
    reward:{ skill:['yasube', 'ck'], items:{ medicine:1 } } },

  // ---- 윤해강의 동료 이야기 ----
  nabi: { nm:'나비의 아버지', mate:'nabi', hero:'haegang', start:'any', cond:() => !!save.story.flags.free,
    intro:[
      ['nabi', '해강 씨, 우리 아버지는 류큐 진공선을 몰고 시암을 오가다 돌아오지 못했어요.'],
      ['nabi', '아유타야에 아버지가 묵던 류큐 사람들의 집이 있대요. 거기 가 보고 싶어요.'],
    ],
    steps:[{ goal:'시암 아유타야에 들르기', port:'ayutthaya', scene:[
      ['narr', '아유타야 강가의 류큐 상인 숙소. 늙은 주인이 나비의 얼굴을 보더니 눈시울을 붉힌다.'],
      ['narr', '"자네 아버지가 맡기고 간 것이네. 딸이 오면 주라고." 낡은 나침반 하나가 나비의 손에 쥐어졌다.'],
      ['nabi', '…아버지. 이제 이걸로 해강 씨 배를 끝까지 데려갈게요.'],
    ] }],
    reward:{ skill:['nabi', 'nav'], items:{ compass:1 }, gold:200 } },

  marguerite: { nm:'생말로의 집', mate:'marguerite', hero:'haegang', start:'any', cond:() => sideIdx(save.story.step) >= sideIdx('h6_bordeaux'),
    intro:[
      ['marguerite', '선장님, 내 고향 생말로는 보르도 북쪽이에요. 집을 나온 지 4년… 어머니께 살아 있다고만 말하고 싶어요.'],
      ['marguerite', '생말로는 작은 항구라 배를 댈 순 없으니, 앞바다까지만 가 줘요.'],
    ],
    steps:[{ goal:'프랑스 생말로 앞바다로', reach:{ lon:-2.2, lat:48.85, r:170, nm:'생말로 앞바다' }, scene:[
      ['narr', '성벽으로 둘러싸인 작은 항구 도시. 마르그리트가 작은 배를 타고 부두로 노를 저어 간다.'],
      ['narr', '해 질 무렵 돌아온 그녀의 눈이 빨갛다. 손에는 어머니가 싸 준 빵과 낡은 직각기가 들려 있었다.'],
      ['marguerite', '어머니가 그러셨어요. 「남자 옷이든 여자 옷이든, 살아서 돌아오면 됐다」고요.'],
    ] }],
    reward:{ skill:['marguerite', 'trd'], items:{ crossstaff:1 } } },

  // ---- 에밀리아나의 동료 이야기 ----
  ramon: { nm:'바스크의 고래잡이', mate:'ramon', hero:'emilia', start:'any', cond:() => sideIdx(save.story.step) >= sideIdx('e2_cochineal'),
    intro:[
      ['ramon', '아가씨, 이 늙은이가 젊을 때 무엇을 했는지 아십니까? 바스크 고래잡이였습니다.'],
      ['ramon', '저 북쪽 대구 어장 너머, 붉은 만이라는 곳에서 여름마다 고래를 잡았지요. 형님은 거기 묻혀 있습니다.'],
      ['ramon', '언젠가 북쪽 바다에 가게 되면, 그 만 앞에 잠깐 배를 세워 주시겠습니까?'],
    ],
    steps:[{ goal:'북쪽 대구 어장 너머 붉은 만(래브라도) 앞바다로', reach:{ lon:-56.2, lat:51.4, r:170, nm:'붉은 만' }, scene:[
      ['narr', '차가운 안개 속, 해안에 고래 기름을 끓이던 화덕 자국과 무너진 오두막이 보인다.'],
      ['ramon', '…형님, 라몬이 왔습니다. 이번엔 고래 말고 지도를 찾아서요.'],
      ['narr', '늙은 키잡이는 바다에 포도주 한 잔을 붓고, 오래도록 모자를 벗고 서 있었다.'],
      ['ramon', '고맙습니다, 아가씨. 이건 형님과 쓰던 모래시계입니다. 이제 아가씨 배에서 쓰십시오.'],
    ] }],
    reward:{ skill:['ramon', 'nav'], items:{ hourglass:1 }, gold:200 } },

  miguel: { nm:'인쇄된 세상', mate:'miguel', hero:'emilia', start:'any', cond:() => sideIdx(save.story.step) >= sideIdx('e3_cape'),
    intro:[
      ['miguel', '선장님, 베네치아라는 도시에서는 지도를 종이에 찍어서 판대요. 손으로 그리지 않고요.'],
      ['miguel', '내 눈으로 꼭 보고 싶어요. 세상을 찍어 내는 가게를요.'],
    ],
    steps:[{ goal:'베네치아에 들르기', port:'venice', scene:[
      ['narr', '베네치아 리알토 다리 옆 지도 가게. 벽마다 찍어 낸 세계 지도가 걸려 있다.'],
      ['miguel', '…세상에. 같은 지도가 백 장이나 있어요. 이렇게 하면 누구나 세상을 볼 수 있겠네요.'],
      ['narr', '미겔은 가게 주인과 밤새 이야기했다. 새벽에 돌아온 그의 손에는 놋쇠 직각기가 들려 있었다.'],
      ['miguel', '지도 그림 몇 장이랑 바꿨어요. 이걸로 별을 재면 더 정확하게 그릴 수 있어요.'],
    ] }],
    reward:{ skill:['miguel', 'sur'], items:{ crossstaff:1 } } },

  ines: { nm:'이네스의 잔치', mate:'ines', start:'any',
    intro:[
      ['ines', '선장, 동방에 가면 꼭 써 보고 싶은 향신료가 있어요. 후추와 계피!'],
      ['ines', '다섯 자루씩만 구해 주면, 선원들한테 평생 못 잊을 잔치를 차려 줄게요.'],
    ],
    steps:[{ goal:() => `후추 5개와 계피 5개를 싣고 아무 항구에 (${need('pepper', 5)} / ${need('cinnamon', 5)})`, port:'any',
      when:() => cargoQ('pepper') >= 5 && cargoQ('cinnamon') >= 5, run:() => { removeCargo('pepper', 5); removeCargo('cinnamon', 5); }, scene:[
      ['narr', '그날 밤 갑판 위에 큰 솥이 걸렸다. 후추와 계피 향이 바다 위로 퍼진다.'],
      ['ines', '자, 마데이라식 고기 스튜예요! 배불리들 먹어요!'],
      ['manuel', '(웃으며) 이런 음식이라면 지구 끝까지라도 가겠습니다!'],
    ] }],
    reward:{ skill:['ines', 'ck'], items:{ medicine:1 } } },

  horhe: { nm:'아일랜드의 무적함대', mate:'horhe', start:'any',
    intro:[
      ['horhe', '선장, 부탁이 있소. 1588년 폭풍에 우리 함대 배들이 아일랜드 서쪽 바위에 부서졌지.'],
      ['horhe', '거기 잠든 전우들에게 술 한 잔 따라 주고 싶소.'],
    ],
    steps:[{ goal:'아일랜드 서쪽 바다로', reach:{ lon:-10.6, lat:54.0, r:200, nm:'아일랜드 서쪽 바다' }, scene:[
      ['narr', '잿빛 파도가 검은 바위에 부서진다. 바위 틈에 부서진 배의 늑골이 보인다.'],
      ['horhe', '…라비아호, 훌리아나호… 다들 여기 있었군.'],
      ['narr', '호르헤는 술병을 바다에 비웠다. 선원들이 모자를 벗었다.'],
      ['narr', '물이 빠진 모래톱에서 녹슨 강철 흉갑 하나가 반짝였다.'],
    ] }],
    reward:{ skill:['horhe', 'gun'], items:{ cuirass:1 } } },

  marco: { nm:'세상의 빈칸', mate:'marco', start:'any',
    intro:[['marco', '선장, 내 지도에 빈칸이 아직 너무 많아요. 해안 탐험지를 여섯 곳만 함께 찾아 줘요.']],
    steps:[{ goal:() => `탐험지 6곳 찾기 (지금 ${Object.values(save.sites || {}).filter(x => x.found).length}곳)`, sites:6, scene:[
      ['marco', '다 됐어요! 보세요, 이 해도. 해안선과 바람 길, 물살까지 다 그렸어요.'],
      ['marco', '이건 선장 것이에요. 베네치아 장인들도 이런 해도는 못 그릴걸요.'],
    ] }],
    reward:{ skill:['marco', 'sur'], items:{ portolan:1 } } },

  ibrahim: { nm:'할아버지의 바닷길', mate:'ibrahim', start:'any',
    intro:[
      ['ibrahim', '선장, 백 년 전 할아버지가 포르투갈 배를 이끌고 닿은 인도의 항구가 있소. 캘리컷.'],
      ['ibrahim', '그 바다를 내 눈으로 보고 싶소.'],
    ],
    steps:[{ goal:'인도 캘리컷 앞바다로', reach:{ lon:75.5, lat:11.3, r:160, nm:'캘리컷' }, scene:[
      ['narr', '야자수가 늘어선 말라바르 해안. 항구에 아랍과 인도 배들이 빽빽하다.'],
      ['ibrahim', '할아버지는 여기서 말했다지. "바다는 누구의 것도 아니다. 길을 아는 사람의 것이다."'],
      ['narr', '이브라힘은 할아버지가 쓰던 낡은 아스트롤라베를 선장에게 건넸다.'],
    ] }],
    reward:{ skill:['ibrahim', 'nav'], items:{ astrolabe:1 } } },

  farhad: { nm:'진주 상인의 장부', mate:'farhad', start:'any',
    intro:[['farhad', '선장, 호르무즈의 경쟁 상인이 내 진주 거래를 가로채려 하오. 인도 면직물 15개면 진주 상인들을 내 편으로 만들 수 있소.']],
    steps:[{ goal:() => `면직물 15개를 싣고 호르무즈로 (${need('cotton', 15)})`, port:'hormuz', when:() => cargoQ('cotton') >= 15, run:() => removeCargo('cotton', 15), scene:[
      ['narr', '진주 상인들이 면직물 더미를 보고 고개를 끄덕인다.'],
      ['farhad', '하하, 이제 호르무즈의 진주는 내 장부를 거쳐 가오. 이건 고마움의 표시요.'],
    ] }],
    reward:{ skill:['farhad', 'trd'], items:{ pearl:1 } } },

  aman: { nm:'해협의 해적들', mate:'aman', start:'any',
    intro:[['aman', '선장, 내 고향 마을이 해적들에게 털렸다는 소식이오. 바다의 해적선 세 척만 혼내 줍시다.']],
    steps:[{ goal:s => `해적선 3척 처치 (${Math.min(3, (save.kills || 0) - s.k0)}/3)`, kills:3, scene:[
      ['aman', '이 정도면 한동안 바다가 조용하겠소. 마을 사람들이 고맙다고 이걸 보냈소.'],
      ['narr', '물결 모양 날이 선 크리스 단검. 손잡이에 금박이 입혀져 있다.'],
    ] }],
    reward:{ skill:['aman', 'bat'], items:{ kris:1 }, gold:300 } },

  shinsuke: { nm:'주군의 칼', mate:'shinsuke', start:'any',
    intro:[
      ['shinsuke', '…선장, 들은 이야기가 있소. 세키가하라에서 돌아가신 우리 주군의 칼이 마카오 상인에게 팔려 갔다고.'],
      ['shinsuke', '되찾아서, 사카이에 사시는 주군의 부인께 돌려드리고 싶소.'],
    ],
    steps:[
      { goal:'마카오에서 주군의 칼 되사기 (금화 600)', port:'macau', action:{ label:'💰 주군의 칼 되사기 · 금화 600', cost:600 }, scene:[
        ['narr', '마카오의 골동품 가게. 중국 상인이 비단에 싼 칼을 내준다.'],
        ['shinsuke', '…틀림없소. 이제 사카이로 갑시다.'],
      ] },
      { goal:'칼을 가지고 사카이로', port:'sakai', scene:[
        ['narr', '사카이의 작은 집. 늙은 부인이 칼을 받아 들고 깊이 고개를 숙인다.'],
        ['shinsuke', '주군께서 지키지 못한 것을, 이제야 돌려드립니다.'],
        ['narr', '부인은 남편이 입던 갑옷을 신스케에게 건넸다. "이제 당신이 사람들을 지켜 주세요."'],
      ] },
    ],
    reward:{ skill:['shinsuke', 'bat'], items:{ yoroi:1 } } },

  yara: { nm:'할머니의 섬', mate:'yara', start:'any',
    intro:[
      ['yara', '선장, 부탁이 있어. 우리 할머니는 북쪽 루카요 섬들에서 태어났대. 스페인 사람들이 섬 사람들을 모두 진주 바다로 데려가기 전에.'],
      ['yara', '할머니가 늘 말하던 섬, 과나하니. 콜럼버스가 처음 내린 그 섬을 내 눈으로 보고 싶어.'],
    ],
    steps:[{ goal:'바하마의 과나하니 섬 앞바다로', reach:{ lon:-74.45, lat:24.1, r:160, nm:'과나하니' }, scene:[
      ['narr', '낮은 산호섬 위로 야자나무가 흔들린다. 사람 사는 연기는 보이지 않는다.'],
      ['yara', '…아무도 없네. 그래도 할머니가 말한 그대로야. 하얀 모래, 초록 바다.'],
      ['yara', '고마워, 선장. 이제 어떤 수평선이든 더 잘 보일 것 같아.'],
    ] }],
    reward:{ skill:['yara', 'eye'], items:{ crossstaff:1 }, gold:200 } },

  // ---- v.0008 새 동료 이야기 ----
  murad: { nm:'갤리선의 형', mate:'murad', start:'any',
    intro:[
      ['murad', '선장, 내 형은 3년 전 몰타 기사단 갤리선에 잡혀 노를 젓고 있소. 몰타 앞바다에 가면 그 배를 볼 수 있을지도 모르오.'],
      ['murad', '살아 있는지만이라도 알고 싶소. 몰타 섬 앞바다로 가 주겠소?'],
    ],
    steps:[
      { goal:'몰타 섬 앞바다로', reach:{ lon:14.45, lat:35.75, r:170, nm:'몰타 섬' }, scene:[
        ['narr', '몰타 항구 앞. 노 젓는 갤리선 한 척이 미끄러지듯 지나간다. 무라드가 뱃전에 매달려 이름을 부른다.'],
        ['narr', '노예들 사이에서 누군가 손을 흔든다. 무라드의 형이다. 살아 있었다.'],
        ['murad', '…살아 있었어. 언젠가 몸값을 모아 반드시 데려오겠소.'],
        ['murad', '그 전에, 이 바다에서 사람을 잡아다 노예로 파는 놈들부터 혼내 줍시다. 두 척만.'],
      ] },
      { goal:s => `해적선 2척 처치 (${Math.min(2, (save.kills || 0) - s.k0)}/2)`, kills:2, scene:[
        ['murad', '속이 좀 풀리는군. 선장, 고맙소. 형을 찾은 건 다 당신 덕이오.'],
        ['murad', '이 몸값 주머니의 반은 당신 몫이오. 언젠가 형을 데려올 때 나머지를 쓰겠소.'],
      ] },
    ],
    reward:{ skill:['murad', 'bat'], gold:300 } },

  edward: { nm:'드레이크의 약속', mate:'edward', start:'any',
    intro:[
      ['edward', '선장, 1586년에 드레이크 경과 버지니아의 로어노크 섬에 들렀소. 굶주린 개척민들을 배에 태워 영국으로 데려왔지.'],
      ['edward', '그 뒤에 남은 사람들은 감쪽같이 사라졌다고 하오. 나무 기둥에 「크로아토안」이라는 글자만 남기고.'],
      ['edward', '늙기 전에 그 섬을 다시 보고 싶소. 로어노크 앞바다로 가 주겠소?'],
    ],
    steps:[{ goal:'로어노크 섬 앞바다로', reach:{ lon:-75.5, lat:35.85, r:170, nm:'로어노크 섬' }, scene:[
      ['narr', '모래톱 너머로 무너진 목책이 보인다. 사람의 흔적은 없다.'],
      ['edward', '…저 기둥이오. 「크로아토안」. 남쪽 섬 원주민 마을로 갔다는 뜻일 거요. 살아 있었으면 좋겠소.'],
      ['edward', '고맙소, 선장. 이 아스트롤라베는 골든 하인드호에서 쓰던 거요. 이제 당신 배에서 쓰시오.'],
    ] }],
    reward:{ skill:['edward', 'sur'], items:{ astrolabe:1 } } },

  kannan: { nm:'계피 껍질의 맛', mate:'kannan', start:'any',
    intro:[
      ['kannan', '선장, 내 스승은 실론 콜롬보의 요리사였소. 진짜 계피 껍질 맛을 보려면 거기 가야 한다고 늘 말씀하셨지.'],
      ['kannan', '콜롬보에 들러 스승의 무덤에 인사하고, 고향 코친에 돌아가 새 요리를 만들어 보고 싶소.'],
    ],
    steps:[
      { goal:'실론 콜롬보에 들르기', port:'colombo', scene:[
        ['narr', '콜롬보 언덕 위 작은 무덤. 칸난이 계피 껍질 한 조각을 올려놓는다.'],
        ['kannan', '스승님, 이제야 왔습니다. …이 냄새, 이 맛. 이걸 배 위에서도 낼 수 있을 것 같소.'],
      ] },
      { goal:'칸난의 고향 코친으로', port:'cochin', scene:[
        ['narr', '코친의 부엌. 칸난이 계피와 후추를 볶아 커다란 솥 하나를 끓여 낸다.'],
        ['kannan', '선원들 얼굴을 보시오. 이 냄새 하나로 한 달은 더 버틸 거요.'],
      ] },
    ],
    reward:{ skill:['kannan', 'ck'], gold:250 } },

  taru: { nm:'진공선의 길', mate:'taru', start:'any',
    intro:[
      ['taru', '선장, 우리 아버지는 진공선을 타고 푸젠에 갔다가 돌아오지 못했어. 월항 사람들에게 소식을 물어보고 싶어.'],
    ],
    steps:[
      { goal:'월항에 들르기', port:'yuegang', scene:[
        ['narr', '월항 부두. 늙은 뱃사람이 다루의 아버지를 기억해 낸다.'],
        ['narr', '"그 류큐 키잡이? 폭풍 속에서 다른 배 선원들을 구하고 자기는 돌아오지 못했지. 훌륭한 사람이었네."'],
        ['taru', '…그랬구나. 아버지다워. 이제 류큐로 돌아가 어머니께 말씀드리고 싶어.'],
      ] },
      { goal:'류큐로 돌아가기', port:'ryukyu', scene:[
        ['narr', '나하의 작은 집. 다루의 어머니가 오래 울다가, 아들의 손을 꼭 잡는다.'],
        ['taru', '선장, 고마워. 이건 아버지가 쓰던 나침반이야. 이제 내가 선장 배에서 쓸게.'],
      ] },
    ],
    reward:{ skill:['taru', 'nav'], items:{ compass:1 } } },

  pedro: { nm:'밀림 마을', mate:'pedro', start:'any',
    intro:[
      ['pedro', '선장, 다리엔 밀림 속에 도망친 사람들이 세운 마을이 있소. 내가 자란 곳이지.'],
      ['pedro', '요즘 노예 사냥꾼 배들이 그 해안을 맴돈다고 하오. 한번 가 봐 주겠소?'],
    ],
    steps:[
      { goal:'다리엔 해안으로', reach:{ lon:-77.4, lat:8.75, r:170, nm:'다리엔 해안' }, scene:[
        ['narr', '강어귀에서 북소리가 울린다. 밀림 속에서 사람들이 나와 페드로를 끌어안는다.'],
        ['pedro', '다들 무사하군. …하지만 저 앞바다에 사냥꾼 배가 보인다는군. 쫓아냅시다.'],
      ] },
      { goal:s => `해적선 2척 처치 (${Math.min(2, (save.kills || 0) - s.k0)}/2)`, kills:2, scene:[
        ['pedro', '이제 한동안은 조용하겠지. 마을 사람들이 고맙다며 이걸 보냈소.'],
      ] },
    ],
    reward:{ skill:['pedro', 'bat'], items:{ machete:1 }, gold:200 } },

  linmei: { nm:'아버지의 바다', mate:'linmei', start:'any',
    intro:[['linmei', '선장, 우리 아버지 배는 펑후 섬 앞바다에서 왜구에게 가라앉았어. 거기 가서 아버지께 인사드리고 싶어.']],
    steps:[
      { goal:'펑후 제도 앞바다로', reach:{ lon:119.3, lat:23.5, r:180, nm:'펑후 제도' }, scene:[
        ['narr', '바람 센 펑후 제도. 린메이가 종이돈을 바다에 띄운다.'],
        ['linmei', '아버지, 저 이제 남의 배에서도 잘 지내요.'],
        ['linmei', '…그런데 이 바다엔 아직 해적이 많아. 두 척만 혼내 주자.'],
      ] },
      { goal:s => `해적선 2척 처치 (${Math.min(2, (save.kills || 0) - s.k0)}/2)`, kills:2, scene:[
        ['linmei', '끝났어. 이제 아버지도 편히 쉬시겠지.'],
        ['linmei', '이건 아버지가 명나라 수군에 있을 때 입던 갑옷이야. 선장이 가져.'],
      ] },
    ],
    reward:{ skill:['linmei', 'nav'], items:{ scale:1 } } },

  // ---------- 항구 이야기 ----------
  sebastian: { nm:'안개 낀 아침의 왕', port:'lisbon',
    intro:[
      ['narr', '리스본 항구. 검은 옷의 노파가 안개 낀 바다를 바라보고 있다.'],
      ['narr', '"세바스티앙 왕은 죽지 않았어. 안개 낀 아침에 돌아오실 거야." 노파의 아들은 왕을 따라 모로코에서 사라졌다.'],
      ['narr', '"모로코 알카세르 키비르에 가거든… 그곳이 어떤지 알려 주구려."'],
    ],
    steps:[
      { goal:'모로코 알카세르 키비르 옛 전장을 탐험하기', test:s => !!(save.sites && save.sites.kibir && save.sites.kibir.last >= s.d0), scene:[
        ['narr', '들판에는 녹슨 투구와 부러진 창이 아직 흩어져 있었다. 이 이야기를 리스본의 노파에게 전해야 한다.'],
      ] },
      { goal:'리스본의 노파에게 돌아가기', port:'lisbon', scene:[
        ['narr', '노파는 이야기를 다 듣고 오래 말이 없었다.'],
        ['narr', '"고맙소. 이제 아들을 위해 기도할 수 있겠구려." 노파가 낡은 묵주를 건넨다.'],
      ] },
    ],
    reward:{ items:{ rosary:1 }, gold:200 } },

  eic: { nm:'동인도회사의 편지', port:'london',
    intro:[
      ['londoner', '새로 생긴 동인도회사가 첫 함대를 준비하고 있소. 수마트라의 아체 술탄에게 미리 인사 편지를 보내고 싶은데…'],
      ['londoner', '동쪽으로 가는 배라면 이 편지를 전해 주겠소? 사례는 두둑이 하겠소.'],
    ],
    steps:[{ goal:'편지를 아체 술탄에게', port:'aceh', scene:[
      ['narr', '아체 왕궁. 술탄의 신하가 영국에서 온 편지를 받아 든다.'],
      ['narr', '"멀리서 온 편지로군. 영국 배가 오면 반겨 주겠다고 전하시오."'],
    ] }],
    reward:{ items:{ compass:1 }, gold:500 } },

  coffee: { nm:'검은 음료', port:'venice',
    intro:[
      ['narr', '리알토 다리 옆 상점. 베네치아 상인이 빈 자루를 흔든다.'],
      ['narr', '"아덴에서 왔다는 검은 콩, 끓여 마시면 잠이 안 온다더군. 열 자루만 구해 주면 값을 두둑이 쳐 주겠소."'],
    ],
    steps:[{ goal:() => `커피 10개를 싣고 베네치아로 (${need('coffee', 10)})`, port:'venice', when:() => cargoQ('coffee') >= 10, run:() => removeCargo('coffee', 10), scene:[
      ['narr', '상인이 커피를 끓여 한 모금 마신다. "쓰군! 하지만… 이상하게 또 마시고 싶어."'],
    ] }],
    reward:{ gold:900 } },

  captives: { nm:'바르바리의 포로', port:'algiers',
    intro:[
      ['narr', '알제의 시장 근처. 쇠사슬에 묶인 유럽 선원들이 고개를 숙이고 있다.'],
      ['narr', '"몸값만 내면 풀어 주지." 해적 두목이 웃는다. 선원 다섯 명의 몸값은 금화 400닢.'],
    ],
    steps:[{ goal:'알제에서 선원 다섯 명의 몸값 치르기 (금화 400)', port:'algiers', action:{ label:'💰 포로 선원들의 몸값 · 금화 400', cost:400 }, scene:[
      ['narr', '풀려난 선원들이 무릎을 꿇는다. "선장님 배에서 일하게 해 주십시오!"'],
    ] }],
    reward:{ items:{ medal:1 }, fn:() => { const pl = seaScene().player, n = Math.min(5, pl.maxCrew - pl.crew); Cond.hire(pl.crew, n); pl.crew += n; return `선원 +${n}`; } } },

  deerskin: { nm:'시암의 사슴 가죽', port:'ayutthaya',
    intro:[
      ['narr', '아유타야의 일본인 마을. 일본 상인이 사슴 가죽 더미를 가리킨다.'],
      ['narr', '"일본에선 무사들 갑옷과 신발에 사슴 가죽을 쓰지요. 열다섯 장을 나가사키의 내 동료에게 전해 주시오."'],
    ],
    steps:[{ goal:() => `사슴가죽 15개를 싣고 나가사키로 (${need('deerskin', 15)})`, port:'nagasaki', when:() => cargoQ('deerskin') >= 15, run:() => removeCargo('deerskin', 15), scene:[
      ['narr', '나가사키 상인이 가죽을 펼쳐 보고 웃는다. "좋은 가죽이군! 약속한 값이오."'],
    ] }],
    reward:{ gold:900 } },

  teacup: { nm:'다인의 찻잔', port:'sakai',
    intro:[
      ['narr', '사카이의 다실. 차를 달이던 노인이 한숨을 쉰다.'],
      ['narr', '"돌아가신 스승 리큐 님은 소박한 그릇을 좋아하셨지만, 요즘 손님들은 명나라 도자기만 찾는다오. 다섯 점만 구해 주겠소?"'],
    ],
    steps:[{ goal:() => `도자기 5개를 싣고 사카이로 (${need('porcelain', 5)})`, port:'sakai', when:() => cargoQ('porcelain') >= 5, run:() => removeCargo('porcelain', 5), scene:[
      ['narr', '노인은 도자기를 하나하나 살피더니, 벽에 걸린 칼 한 자루를 내렸다.'],
      ['narr', '"차를 아는 무사가 쓰던 칼이오. 바다에서 쓰시구려."'],
    ] }],
    reward:{ items:{ katana:1 } } },

  galleon: { nm:'은의 배', port:'manila',
    intro:[
      ['narr', '마닐라 부두. 거대한 갤리온이 멕시코 아카풀코로 떠날 준비를 한다.'],
      ['narr', '"비단이 모자라 배를 다 못 채웠소! 열 개만 구해 오면 멕시코 은으로 쳐 주겠소."'],
    ],
    steps:[{ goal:() => `비단 10개를 싣고 마닐라로 (${need('silk', 10)})`, port:'manila', when:() => cargoQ('silk') >= 10, run:() => removeCargo('silk', 10), scene:[
      ['narr', '갤리온 선창에 비단이 실리고, 스페인 상인이 은화 자루를 내민다.'],
    ] }],
    reward:{ gold:1200 } },

  mutapa: { nm:'모노모타파의 금', port:'sofala',
    intro:[
      ['narr', '소팔라 강가의 시장. 내륙 모노모타파 왕국에서 온 상인들이 금가루 주머니를 보여 준다.'],
      ['narr', '"인도 면직물 열 개면 이 금을 넘기겠소."'],
    ],
    steps:[{ goal:() => `면직물 10개를 싣고 소팔라로 (${need('cotton', 10)})`, port:'sofala', when:() => cargoQ('cotton') >= 10, run:() => removeCargo('cotton', 10), scene:[
      ['narr', '상인들이 면직물을 받아 들고 금가루 주머니와 상어 이빨 목걸이를 건넨다.'],
    ] }],
    reward:{ items:{ shark:1 }, fn:() => { const n = Math.min(5, cargoSpace()); if(n > 0) addCargo('gold', n, 0); return n > 0 ? `금 ${n}개` : '(짐칸이 꽉 차 금은 못 실음)'; } } },

  // ---- 신대륙 ----
  flota: { nm:'은 함대의 포도주', port:'havana',
    intro:[
      ['narr', '하바나 부두. 은 함대의 갤리온들이 줄지어 닻을 내리고 있다.'],
      ['narr', '"대서양을 건너려면 선원들 먹일 포도주가 모자라오. 열 통만 구해 주면 제독께서 섭섭지 않게 쳐 주실 거요."'],
    ],
    steps:[{ goal:() => `포도주 10개를 싣고 하바나로 (${need('wine', 10)})`, port:'havana', when:() => cargoQ('wine') >= 10, run:() => removeCargo('wine', 10), scene:[
      ['narr', '포도주 통이 갤리온에 실리자, 부관이 은화 자루와 볏 달린 투구 하나를 내민다.'],
      ['narr', '"제독께서 젊을 때 쓰시던 것이오. 카리브해에선 언제 칼부림이 날지 모르니까."'],
    ] }],
    reward:{ gold:900, items:{ morion:1 } } },

  engenho: { nm:'설탕 방아의 솥', port:'pernambuco',
    intro:[
      ['narr', '페르남부쿠의 설탕 방앗간. 사탕수수 즙을 끓이던 솥에 금이 가 일꾼들이 손을 놓고 있다.'],
      ['narr', '"주석 여덟 개만 있으면 솥을 땜질해 다시 쓸 수 있소. 설탕으로 넉넉히 갚겠소."'],
    ],
    steps:[{ goal:() => `주석 8개를 싣고 페르남부쿠로 (${need('tin', 8)})`, port:'pernambuco', when:() => cargoQ('tin') >= 8, run:() => removeCargo('tin', 8), scene:[
      ['narr', '대장장이가 솥을 땜질해 다시 걸자, 방앗간에 달콤한 연기가 피어오른다.'],
    ] }],
    reward:{ gold:400, fn:() => { const n = Math.min(12, cargoSpace()); if(n > 0) addCargo('sugar', n, 0); return n > 0 ? `설탕 ${n}개` : '(짐칸이 꽉 차 설탕은 못 실음)'; } } },

  wildcoast: { nm:'와일드 코스트의 약속', port:'cayenne',
    intro:[
      ['narr', '카옌 강어귀. 네덜란드 상인 피터르가 원주민 추장과 이야기를 나누다 손짓한다.'],
      ['narr', '"추장이 반짝이는 유리를 원하오. 유리 공예품 여섯 개면 담배를 배 가득 실어 주겠다는군."'],
    ],
    steps:[{ goal:() => `유리 공예품 6개를 싣고 카옌으로 (${need('glass', 6)})`, port:'cayenne', when:() => cargoQ('glass') >= 6, run:() => removeCargo('glass', 6), scene:[
      ['narr', '추장이 유리 공예품을 햇빛에 비춰 보며 웃고, 사람들을 시켜 담배 꾸러미를 나른다.'],
    ] }],
    reward:{ gold:300, fn:() => { const n = Math.min(15, cargoSpace()); if(n > 0) addCargo('tobacco', n, 0); return n > 0 ? `담배 ${n}개` : '(짐칸이 꽉 차 담배는 못 실음)'; } } },
};

const Side = {
  st(id){ return (save.side || (save.side = {}))[id]; },
  on(id){ const s = this.st(id); return !!s && s.s === 'on'; },
  active(){ return Object.keys(SIDE).filter(id => this.on(id)); },
  can(id){ const q = SIDE[id]; return (!q.hero || q.hero === HERO_ID()) && (!q.mate || Crew.has(q.mate)); },
  step(id){ return SIDE[id].steps[this.st(id).i]; },
  goal(id){ const g = this.step(id).goal; return typeof g === 'function' ? g(this.st(id)) : g; },

  begin(id){ save.side[id] = { s:'on', i:0, k0:save.kills || 0, d0:save.day }; persist(); },
  // 지금 단계를 끝내고 다음 단계로 (장면 대사를 돌려줌)
  advance(id){
    const q = SIDE[id], s = this.st(id), stp = q.steps[s.i], out = [...(stp.scene || [])];
    if(stp.run) stp.run();
    s.i++; s.k0 = save.kills || 0; s.d0 = save.day;
    if(s.i >= q.steps.length){ s.s = 'done'; out.push(['sys', `📒 「${q.nm}」 끝 · ${this.reward(q)}`]); }
    else out.push(['sys', `📒 「${q.nm}」 · 다음: ${this.goal(id)}`]);
    persist();
    return out;
  },
  reward(q){
    const r = q.reward || {}, got = [];
    if(r.skill){
      const [m, k] = r.skill, up = save.mateUp || (save.mateUp = {}), u = up[m] || (up[m] = {});
      u[k] = (u[k] || 0) + 1; got.push(`${CHARS[MATES[m].ch].nm} ${SKILLS[k]} +1`);
    }
    for(const [id, n] of Object.entries(r.items || {})){ Items.add(id, n); got.push(`${ITEMS[id].nm}${n > 1 ? ' ×' + n : ''}`); }
    if(r.gold){ addGold(r.gold); got.push(`금화 +${r.gold}`); }
    if(r.fn) got.push(r.fn());
    persist();
    return got.join(' · ');
  },

  // 바다 위 단계가 끝났는지
  ready(id){
    if(!this.can(id)) return false;
    const stp = this.step(id), s = this.st(id), pl = seaScene().player.img;
    if(stp.reach){ const [x, y] = geo(stp.reach.lon, stp.reach.lat); return Math.hypot(x - pl.x, y - pl.y) < ringR(stp.reach.lon, stp.reach.lat, stp.reach.r) + 14; } // 노란 고리 안에 들어가야
    if(stp.south !== undefined) return toLonLat(pl.x, pl.y)[1] < stp.south;
    if(stp.kills) return (save.kills || 0) - s.k0 >= stp.kills;
    if(stp.sites) return Object.values(save.sites || {}).filter(x => x.found).length >= stp.sites;
    if(stp.test) return stp.test(s);
    return false;
  },

  // 항구에 들어갈 때: 동료 이야기 시작 → 항구 단계 진행
  onPort(p, done){
    for(const [id, q] of Object.entries(SIDE)){
      if(!q.mate || this.st(id) || !this.can(id) || (q.start !== 'any' && q.start !== p.id) || (q.cond && !q.cond())) continue;
      this.begin(id);
      return Dialog.playLines([...q.intro, ['sys', `📒 새 이야기 「${q.nm}」 · ${this.goal(id)}`]], () => this.onPort(p, done));
    }
    for(const id of this.active()){
      const stp = this.step(id);
      if(!this.can(id) || !stp.port || stp.action || (stp.port !== 'any' && stp.port !== p.id) || (stp.when && !stp.when())) continue;
      return Dialog.playLines(this.advance(id), () => this.onPort(p, done));
    }
    if(done) done();
  },

  // 바다에서: 지점 도착·처치 수·탐험지 수 (0.5초마다 확인)
  t:0,
  updateSea(sea, dt){
    this.t -= dt; if(this.t > 0) return; this.t = 0.5;
    if(Dialog.open() || !sea.player.alive || sea.boarding) return;
    if(sea.forceStorm || sea.enemies.some(e => e.alive)) return; // 싸움이나 폭풍 중에는 기다렸다가
    for(const id of this.active()){
      const stp = this.step(id);
      if(stp.port) continue;
      if(this.ready(id)){ sea.gasId = null; held.L = held.R = false; Dialog.playLines(this.advance(id)); return; }
    }
  },

  // 항구 버튼: 진행 중인 '돈 내기' 단계가 먼저, 없으면 이 항구의 새 부탁
  offer(p){
    for(const id of this.active()){ const stp = this.step(id); if(this.can(id) && stp.action && stp.port === p.id) return { id, act:true, label:stp.action.label, cost:stp.action.cost }; }
    for(const [id, q] of Object.entries(SIDE)) if(q.port === p.id && !this.st(id) && this.can(id) && (!q.cond || q.cond())) return { id, act:false, label:`📜 부탁 · ${q.nm}` };
    return null;
  },

  // 지도에 표시할 목표들
  marks(){
    const out = [];
    for(const id of this.active()){
      if(!this.can(id)) continue;
      const stp = this.step(id);
      if(stp.reach) out.push({ lon:stp.reach.lon, lat:stp.reach.lat });
      else if(stp.port && stp.port !== 'any'){ const p = PORTS.find(q => q.id === stp.port); if(p) out.push({ lon:p.lon, lat:p.lat }); }
      else if(stp.test && id === 'sebastian'){ const s = SITES.find(x => x.id === 'kibir'); out.push({ lon:s.lon, lat:s.lat }); }
    }
    return out;
  },
};

function renderSideBtn(){
  const p = seaScene().inPort, o = p && Side.offer(p), b = $('pSide');
  b.hidden = !o; if(!o) return;
  b.textContent = o.act && save.gold < o.cost ? `${o.label} · 금화가 모자라요` : o.label;
  b.disabled = o.act && save.gold < o.cost;
}
$('pSide').addEventListener('click', () => {
  const p = seaScene().inPort, o = p && Side.offer(p); if(!o) return;
  const back = () => { portStatus(); $port.hidden = false; };
  $port.hidden = true;
  if(o.act){
    if(save.gold < o.cost){ back(); return; }
    addGold(-o.cost);
    return Dialog.playLines(Side.advance(o.id), back);
  }
  const q = SIDE[o.id];
  Dialog.playLines([...q.intro, { choice:[
    { t:'부탁을 들어준다', reply:[{ run:() => { Side.begin(o.id); return [['sys', `📒 새 이야기 「${q.nm}」 · ${Side.goal(o.id)}`]]; } }] },
    { t:'다음에', reply:[] },
  ]}], back);
});

// ---------- 배 상태창의 📒 이야기 탭 ----------
function renderLog(){
  const act = Side.active(), done = Object.keys(SIDE).filter(id => Side.st(id) && Side.st(id).s === 'done');
  const who = q => q.mate ? `${CHARS[MATES[q.mate].ch].nm}의 이야기` : `${(PORTS.find(p => p.id === q.port) || {}).nm || ''} 부탁`;
  $('rLog').innerHTML =
    `<div class="rMate on"><div class="mi"><div class="mn"><b>본편</b> <small>${typeof Story.step().chap === 'number' ? `제${Story.step().chap}장` : Story.step().chap}</small></div><div class="ms">${Story.goalText()}</div></div></div>` +
    (act.length ? act.map(id => { const q = SIDE[id];
      return `<div class="rMate"><div class="mi"><div class="mn"><b>📒 ${q.nm}</b> <small>${who(q)}</small></div>
        <div class="ms">${Side.can(id) ? Side.goal(id) : '(이 동료가 지금 배에 없어요)'}</div></div></div>`; }).join('')
      : '<p class="rTip">진행 중인 곁가지 이야기가 없어요. 동료를 태우고 항구에 들르거나, 항구 메뉴의 📜 부탁 버튼을 눌러 보세요.</p>') +
    `<p class="rSec">끝낸 이야기 <b>${done.length}/${Object.keys(SIDE).filter(id => !SIDE[id].hero || SIDE[id].hero === HERO_ID()).length}</b></p>` +
    (done.length ? `<p class="rTip">${done.map(id => SIDE[id].nm).join(' · ')}</p>` : '');
}
