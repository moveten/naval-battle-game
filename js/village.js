// ================= 5장 · 제주 마을 =================
// 배가 부서져 바다 대신 마을에서 진행해요.
// 장소(관아·해녀 마을·역관 집·포구)를 골라 대화하고, '마을의 신뢰'를 모아요.

const TRUST_KIM = 25;    // 역관이 서양인 이야기를 해 주는 신뢰
const TRUST_HALMANG = 60; // 할망이 일지를 내어 주는 신뢰

const Village = {
  // 진행 상태 (저장됨)
  v(){ return save.story.v || (save.story.v = { trust:0, intro:false, lang:false, nets:false, wako:false, kim:false, journal:false }); },

  addTrust(n){ const v = this.v(); v.trust = Math.min(100, v.trust + n); persist(); },

  goalText(){
    const v = this.v();
    if(v.journal) return '밤이 되면 포구로 가서 몰래 떠나기';
    if(v.kim && v.trust >= TRUST_HALMANG) return '해녀 마을의 할망을 찾아가기';
    return `마을의 신뢰 얻기 (신뢰 ${v.trust}/${TRUST_HALMANG})`;
  },

  // 폭풍에 난파: 선원 절반, 짐 절반을 잃고 배가 부서짐
  wreck(){
    const sea = seaScene(), pl = sea.player;
    pl.crew = Math.max(6, Math.floor(pl.crew / 2));
    for(const [id, c] of Object.entries(save.cargo)) removeCargo(id, Math.ceil(c.q / 2));
    pl.hull = Math.max(1, Math.round(pl.maxHull * 0.25)); pl.sail = 40;
    save.sup.food = Math.floor(save.sup.food / 2); save.sup.water = Math.floor(save.sup.water / 2);
    if(!pl.torn){ pl.torn = true; pl.img.setTexture(pl.key + '_torn'); }
    sea.cameras.main.flash(300, 220, 230, 255); sea.cameras.main.shake(600, 0.012);
    persist();
  },

  open(){
    const sea = seaScene();
    sea.inVillage = true; sea.gasId = null; held.L = held.R = false;
    $('dockBtn').hidden = true;
    // 배는 제주 남쪽 바다에 묶어 둠 (떠날 때 이곳에서 출발)
    const [x, y] = geo(126.55, 32.95);
    sea.player.img.x = x; sea.player.img.y = y; sea.player.st.vx = sea.player.st.vy = sea.player.st.speed = 0;
    sea.cameras.main.centerOn(x, y);
    $('village').hidden = false;
    this.render();
    if(!this.v().intro) this.go('gwana');
  },

  close(){
    const sea = seaScene();
    sea.inVillage = false;
    $('village').hidden = true;
  },

  render(){
    const v = this.v();
    $('vDate').textContent = Calendar.fmt();
    $('vGoal').textContent = this.goalText();
    $('vTrust').style.width = v.trust + '%';
    $('vTrustN').textContent = v.trust;
    Story.refreshGoal();
    const card = (id, nm, sub, state, hot) => `<button class="vPlace${hot ? ' hot' : ''}" data-p="${id}"><b>${nm}</b><span class="sub">${sub}</span><span class="st">${state}</span></button>`;
    const gwana = !v.wako ? '왜구 토벌 의뢰가 있다' : '목사에게 상을 받았다';
    const haenyeo = !v.nets ? '순덕이 도움을 청한다'
                  : (v.kim && v.trust >= TRUST_HALMANG && !v.journal) ? '할망이 기다리고 있다'
                  : v.journal ? '마을 사람들이 배를 손보고 있다' : '해녀들이 물질을 나간다';
    const kim = !v.lang ? '제주말을 배울 수 있다'
              : !v.kim ? (v.trust >= TRUST_KIM ? '서양인 이야기를 들을 수 있다' : `아직 경계한다 (신뢰 ${TRUST_KIM} 필요)`)
              : '옛이야기를 들었다';
    const port = v.journal ? '오늘 밤 떠날 수 있다' : '배 바닥이 깨져 있다';
    $('vPlaces').innerHTML =
      card('gwana', '제주목 관아', '목사가 머무는 관청', gwana, !v.wako) +
      card('haenyeo', '해녀 마을', '바닷가 돌담 마을', haenyeo, !v.nets || (v.kim && v.trust >= TRUST_HALMANG && !v.journal)) +
      card('kim', '김 역관의 집', '일본말을 하는 늙은 역관', kim, !v.lang || (!v.kim && v.trust >= TRUST_KIM)) +
      card('port', '포구', '부서진 배가 묶여 있다', port, v.journal);
  },

  // 장소에 가기 → 상황에 맞는 대화
  go(place){
    const v = this.v(), lines = this.talk[place].call(this, v);
    $('village').classList.add('talking');
    Dialog.playLines(lines, () => { $('village').classList.remove('talking'); this.render(); });
  },

  talk:{
    // ---------- 관아 ----------
    gwana(v){
      if(!v.intro) return [
        ['narr', '제주목 관아. 붉은 기둥 아래, 관복에 사모를 쓴 목사가 일행을 내려다본다.'],
        ['kim', '목사 나리께서 묻는다. 너희는 어디서 온 자들이냐?'],
        ['antonio', '역관이 일본말로 묻고 있습니다. 제가 조선말로 직접 대답해도 되겠습니까?'],
        { choice:[
          { t:'포르투갈이라는 먼 나라의 상인이라고 한다', reply:[{ run:() => { this.addTrust(5); return [['moksa', '…포르투갈? 남만 사람이로구나. 거짓을 말하는 눈은 아니군.'], ['sys', '마을의 신뢰 +5']]; } }] },
          { t:'길을 잃은 어부라고 한다', reply:[['moksa', '어부의 배에 대포가 달려 있더냐? 나를 바보로 아는구나.'], ['antonio', '…목사님이 믿지 않는 눈치입니다.']] },
        ]},
        ['moksa', '이 바다에는 왜 왔느냐?'],
        { choice:[
          { t:'아버지의 흔적을 찾아왔다', reply:[{ run:() => { this.addTrust(5); return [['moksa', '아비를 찾는다… 그 마음은 조선이나 남만이나 다르지 않겠지.'], ['sys', '마을의 신뢰 +5']]; } }] },
          { t:'폭풍에 떠밀려 왔을 뿐이다', reply:[['moksa', '그래, 바다가 너희를 이리로 던졌겠지.']] },
        ]},
        ['moksa', '조정의 명이 내려오기 전까지 너희는 이 섬을 떠날 수 없다. 그리 알라.'],
        ['manuel', '(작게) 이 나라는 바다에서 온 사람을 쉽게 내보내지 않는다더니…'],
        ['antonio', '선장님, 우선 사람들의 마음을 얻어야 합니다. 마을을 돌아다녀 보시지요.'],
        { run:() => { v.intro = true; persist(); } },
        ['sys', '장소를 골라 사람들과 이야기하고, 마을의 신뢰를 모으세요.'],
      ];
      if(!v.wako) return [
        ['moksa', '마침 잘 왔다. 섬 동쪽 포구에 왜구 잔당이 숨어들어 마을을 털고 있다.'],
        ['moksa', '전쟁 뒤로 군사가 모자라 손을 쓰지 못했다. 너희가 칼을 쓸 줄 안다면…'],
        { choice:[
          { t:'왜구를 토벌하러 간다 (백병전)', reply:[{ run:() => { this.fight(); return []; } }] },
          { t:'준비가 더 필요하다', reply:[['moksa', '서두르는 게 좋을 게다. 그놈들은 기다려 주지 않으니.']] },
        ]},
      ];
      return [
        ['moksa', '왜구를 물리친 공은 잊지 않았다. 그러나 조정의 명 없이 섬을 떠나는 일은 허락할 수 없다.'],
        ['antonio', '…목사님도 마음으로는 우리를 보내 주고 싶어 하는 것 같습니다.'],
      ];
    },

    // ---------- 해녀 마을 ----------
    haenyeo(v){
      if(!v.nets) {
        const choices = [
          { t:'선원들과 함께 그물을 고친다 (하루)', reply:[{ run:() => { Calendar.add(1); this.addTrust(15); v.nets = true; persist(); return [['narr', '하루 종일 바닷바람을 맞으며 그물을 기웠다. 해녀들이 웃으며 보리밥을 나눠 준다.'], ['sundeok', '고맙수다! 남만 사람도 손이 야무지우다.'], ['sys', '마을의 신뢰 +15']]; } }] },
        ];
        if(save.gold >= 100) choices.push({ t:'금화 100닢을 건넨다', reply:[{ run:() => { addGold(-100); this.addTrust(10); v.nets = true; persist(); return [['sundeok', '이런 큰돈을… 새 그물을 살 수 있겠수다. 고맙수다.'], ['sys', '금화 -100 · 마을의 신뢰 +10']]; } }] });
        choices.push({ t:'지금은 어렵다', reply:[['sundeok', '…알았수다. 생각나면 또 오십서.']] });
        return [
          ['narr', '검은 돌담 사이로 바다 냄새가 밴 초가집들이 이어진다. 바닷가에서 해녀들이 그물을 손질하고 있다.'],
          ['sundeok', '혼저 옵서예! 몸은 좀 괜찮수꽈?'],
          ['antonio', '\'어서 오세요\'라는 인사입니다.'],
          ['sundeok', '그 폭풍에 우리 그물도 다 찢어졌수다. 일손이 모자라서 큰일이우다.'],
          { choice:choices },
        ];
      }
      if(v.kim && v.trust >= TRUST_HALMANG && !v.journal) return [
        ['narr', '순덕이 돌담 끝 작은 초가로 일행을 이끈다. 백발의 노파가 마루에 앉아 있다.'],
        ['halmang', '…가까이 와 보라. 그래, 그 눈. 그 사람을 꼭 닮았구먼.'],
        ['halmang', '칠 년 전 바다에서 건진 남만 사람. 우리 집에서 세 해를 살았지. 우리는 그 사람을 \'페 서방\'이라 불렀어.'],
        ['halmang', '떠나는 날 이걸 맡기더구나. \'언젠가 내 아들이 오면 전해 달라\'고.'],
        { run:() => { Story.addPiece(6); v.journal = true; this.addTrust(10); persist(); return []; } },
        ['sys', '아버지의 일지와 해도 조각 6을 얻었다. 여섯 조각이 모두 모였다!'],
        ['narr', '일지의 마지막 장에 익숙한 글씨가 적혀 있다.'],
        ['father', '1597년 봄. 오늘 탐라를 떠난다. 이 섬 사람들은 나를 가족처럼 대해 주었다.'],
        ['father', '아들아, 이 일지를 읽는다면 동쪽으로 와라. 북위 35도, 해류를 따라. 섬은 그곳에 있다.'],
        ['hero', '아버지…'],
        ['sundeok', '오늘 밤 포구로 오십서. 마을 사람들이 몰래 배를 고쳐 두었수다. 목사 나리도… 못 본 척하실 거우다.'],
      ];
      return [
        ['sundeok', pick(['물질 나가는 날이우다. 바당이 잔잔해서 좋수다.', '할망이 남만 사람 이야기를 하시면 눈물을 글썽이수다. 무슨 사연인지…', '전복 하나 드셔 보시쿠과? 바당에서 갓 따 온 거우다.'])],
      ];
    },

    // ---------- 김 역관의 집 ----------
    kim(v){
      if(!v.lang){
        // 제주말 퀴즈: 맞힐 때마다 신뢰 +5
        const q = (right, wrongs) => ({ choice:[right, ...wrongs].map((t, i) => ({ t, i })).sort(() => Math.random() - .5).map(o => ({
          t:o.t, reply: o.i === 0 ? [{ run:() => { this.addTrust(5); return [['kim', '옳거니! 제법이로군.'], ['sys', '마을의 신뢰 +5']]; } }] : [['kim', `아니지. 정답은 '${right}'일세.`]],
        })) });
        return [
          ['narr', '책과 붓이 가득한 방. 늙은 역관이 안경 너머로 일행을 살핀다.'],
          ['kim', '일본말 하는 남만인이라… 아니, 자네는 조선 사람이로군? 말씨가 경상도인데.'],
          ['antonio', '네, 동래에서 끌려갔습니다. 이분께 이 섬 말을 가르쳐 주실 수 있겠습니까?'],
          ['kim', '허허, 좋네. 이 섬 말은 뭍의 말과 다르니 잘 듣게. 몇 가지 물어보겠네.'],
          ['kim', '해녀들이 \'혼저 옵서예!\' 하면 무슨 뜻이겠나?'],
          q('어서 오세요', ['빨리 가세요', '혼자 오세요']),
          ['kim', '이 섬에서 \'할망\'은 누구를 말하는가?'],
          q('할머니', ['할아버지', '젊은 처녀']),
          ['kim', '그럼 \'고맙수다\'는?'],
          q('고맙습니다', ['미안합니다', '배고픕니다']),
          { run:() => { v.lang = true; persist(); return []; } },
          ['kim', '말을 배우려는 마음이 고맙군. 언제든 들르게.'],
        ];
      }
      if(!v.kim && v.trust >= TRUST_KIM) return [
        ['kim', '자네 성이 알메이다라고 했지? …그 이름, 들어 본 적이 있네.'],
        ['kim', '갑오년, 그러니까 칠 년 전 가을이었지. 서양 사람 하나가 작은 배로 떠밀려 왔네.'],
        ['kim', '자기를 \'페르낭\'이라 했지. 조정에 알리려 했으나 전쟁 중이라 누구도 신경 쓰지 않았어.'],
        ['kim', '그 사람은 해녀 마을의 할망 집에 숨어 살며 이 섬 말을 배웠네. 그리고 정유년 봄, 고친 배를 타고 동쪽으로 떠났지.'],
        ['hero', '아버지가… 이 섬에 계셨다니.'],
        ['kim', '떠나며 할망에게 무언가를 맡겼다고 들었네. 마을 사람들의 마음을 얻으면, 할망도 입을 열 걸세.'],
        { run:() => { v.kim = true; this.addTrust(10); persist(); return []; } },
        ['sys', `마을의 신뢰 +10 · 신뢰가 ${TRUST_HALMANG}이 되면 해녀 마을의 할망을 찾아가세요`],
      ];
      if(!v.kim) return [
        ['kim', '…자네들을 아직 다 믿을 수는 없네. 이 섬 사람들을 먼저 도와보게.'],
        ['sys', `신뢰가 ${TRUST_KIM} 이상이면 이야기를 더 들을 수 있어요 (지금 ${v.trust})`],
      ];
      return [['kim', pick(['페르낭은 이 섬을 \'바다 위의 돌 정원\'이라 불렀지.', '자네 아버지도 처음엔 \'혼저 옵서예\'를 몰라서 고생했다네. 허허.'])]];
    },

    // ---------- 포구 ----------
    port(v){
      if(!v.journal) return [
        ['narr', '모래톱에 배가 비스듬히 누워 있다. 바닥이 깨지고 돛대 하나가 부러졌다.'],
        ['manuel', '우리 힘만으로는 고칠 수 없습니다. 이 섬 목수들의 도움이 필요합니다.'],
      ];
      return [
        ['narr', '그믐밤. 포구에 횃불 몇 개만 흔들린다. 깨졌던 배 바닥에 단단한 소나무 판이 덧대어져 있다.'],
        ['sundeok', '판옥선 만드는 목수 어른들이 밤새 손봐 주셨수다. 뭍의 배보다 튼튼할 거우다.'],
        { run:() => this.repair() },
        ['hero', '이 은혜를 어떻게 갚아야 할지…'],
        ['sundeok', '할망이 그러셨수다. \'바다는 사람을 데려가기도 하고 데려오기도 한다\'고. 꼭 다시 오십서.'],
        ['manuel', '도련님, 출항 준비가 끝났습니다. 그런데… 안토니오는?'],
        ['antonio', '……'],
        { choice:[
          { t:'안토니오에게 함께 가자고 한다', reply:[
            ['antonio', '고향 땅을 밟았으니 여한은 없습니다. 선장님이 아버님을 찾는 걸 끝까지 보겠습니다.'],
            ['antonio', '그리고 돌아오는 길에… 다시 이 섬에 들러 주십시오.'],
            { run:() => { save.story.flags.antonioStays = false; persist(); return []; } },
          ]},
          { t:'고향에 남으라고 한다', reply:[
            ['antonio', '…선장님.'],
            ['hero', '여기가 당신 고향이오. 이번엔 당신이 집에 돌아갈 차례요.'],
            ['antonio', '고맙습니다. 동래에 어머니가 살아 계신지 찾아보겠습니다. 언젠가 꼭, 다시 만납시다.'],
            { run:() => { save.story.flags.antonioStays = true; persist(); return []; } },
          ]},
        ]},
        ['narr', '배가 소리 없이 포구를 빠져나간다. 돌담 너머로 해녀들의 숨비소리가 멀어진다.'],
        ['narr', '제5장 · 탐라 표류 — 끝'],
        ['title', '제6장 · 황금의 섬'],
        ['narr', '선실 탁자 위에 해도 여섯 조각을 펼친다. 찢어진 자리가 꼭 맞물린다.'],
        ['narr', '해안선, 숫자 35, 길잡이 별자리, 북동쪽으로 흐르는 해류… 그리고 마지막 조각에 찍힌 작은 점 하나.'],
        ['manuel', '일본 동쪽, 북위 35도… 아무도 가 본 적 없는 바다입니다.'],
        ['hero', '아버지가 가신 길이오. 가 봅시다.'],
        ['sys', '지도에 황금의 섬이 나타났어요. 일본 남쪽 바다를 돌아 동쪽으로 가세요.'],
        { run:() => { this.leave(); return []; } },
      ];
    },
  },

  // 왜구 토벌: 백병전 화면을 빌려 씀
  fight(){
    const sea = seaScene(), v = this.v();
    $('village').hidden = true;
    sea.scene.pause();
    sea.scene.launch('board', { myCrew:Math.max(8, sea.player.crew) + 4, enemyCrew:14, capHp:110, capName:'왜구 두목', onEnd: res => {
      sea.scene.resume();
      $('village').hidden = false;
      if(res.win){
        v.wako = true; this.addTrust(30);
        const q = Math.min(10, cargoSpace());
        if(q > 0){ addCargo('ginseng', q, 0); persist(); }
        Dialog.playLines([
          ['narr', '왜구 잔당이 무기를 버리고 달아났다. 마을 사람들이 환호성을 지른다.'],
          ['moksa', '남만 사람이 우리 백성을 지켜 주다니… 공은 공이다. 상으로 인삼을 내리겠다.'],
          ['sys', `마을의 신뢰 +30${q > 0 ? ` · 조선 인삼 ${q}개를 얻었다` : ''}`],
          ['antonio', '조선 인삼은 일본과 명나라에서 아주 귀하게 여깁니다. 잘 간직하시지요.'],
        ], () => this.render());
      } else {
        Dialog.playLines([
          ['narr', '왜구의 기세에 밀려 물러났다. 다친 사람은 있지만 죽은 사람은 없다.'],
          ['moksa', '쉽지 않은 놈들이다. 준비가 되면 다시 오너라.'],
        ], () => this.render());
      }
    }});
  },

  // 판옥선 목수들의 수리: 완전 수리 + 선체 강화 1단계 (이미 최대면 금화)
  repair(){
    const sea = seaScene(), pl = sea.player;
    let bonus;
    if(save.up.hull < MAX_LV){ save.up.hull++; sea.applyUpgrades(); bonus = '선체 강화 +1단계'; }
    else { addGold(500); bonus = '금화 +500'; }
    pl.hull = pl.maxHull; pl.sail = 100;
    if(pl.torn){ pl.torn = false; pl.img.setTexture(pl.key); }
    pl.crew = Math.min(pl.maxCrew, pl.crew + 3);
    save.sup.food = save.sup.water = Supply.cap();
    persist();
    return [['sys', `배가 완전히 고쳐졌다 · ${bonus} · 제주 뱃사람 3명이 합류했다 · 식량과 물을 가득 실어 주었다`]];
  },

  // 몰래 출항: 마을을 닫고 제주 남쪽 바다에서 다시 항해
  leave(){
    const sea = seaScene();
    Story.setStep('c6_east');
    this.close();
    sea.player.st.heading = PI/2; sea.player.img.rotation = PI/2;
    sea.leftPort = null; sea.voyageT = 0;
    hintShown = true; $hint.style.opacity = 1;
  },
};

$('vPlaces').addEventListener('click', e => {
  const b = e.target.closest('button[data-p]'); if(!b || Dialog.open()) return;
  Village.go(b.dataset.p);
});
