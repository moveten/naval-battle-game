// ================= 엔딩 =================
// 섬에서 고른 선택(금을 싣기 / 해도 태우기)이 결말을 정하고,
// 앞에서 한 선택이 숨은 장면을 열어요.
//  · 귀향: 5장 신뢰가 높고 안토니오가 함께 왔다
//  · 라이벌: 마지막 결투에서 블롬을 살려 보냈다

const ENDING_KEY = 'naval-endings-v1'; // 본 엔딩 모음 (처음부터 다시 해도 남음)

const ENDINGS = {
  gold:   { nm:'황금의 귀환', desc:'가문을 되살렸지만, 해도는 왕실에 빼앗겼다. 스페인 탐험대는 끝내 섬을 찾지 못했다.' },
  legend: { nm:'지켜진 전설', desc:'해도는 재가 되었고, 섬은 전설로 남았다. 그 뒤로 누구도 섬을 찾지 못했다.' },
  home:   { nm:'숨은 장면 · 귀향' },
  rival:  { nm:'숨은 장면 · 라이벌' },
};

// 실제 역사: 1611년 스페인 왕실이 비스카이노를 일본에 보냈고, 1612년 그는 일본 동쪽에서
// 전설의 '금의 섬'을 찾다가 실패했다.
const VIZCAINO = ['narr', '1611년, 스페인 왕실은 탐험가 비스카이노를 일본으로 보냈다. 이듬해 그는 일본 동쪽 바다를 몇 달 동안 뒤졌지만, 끝내 섬을 찾지 못했다.'];

const ENDING_LINES = {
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

  kind(){ return save.story.flags.ending === 'gold' ? 'gold' : 'legend'; },
  // 이번 판에 열린 숨은 장면
  hidden(){
    const f = save.story.flags, v = save.story.v || {}, out = [];
    if(f.antonioStays === false && v.trust >= 80) out.push('home');
    if(f.spareBlom) out.push('rival');
    return out;
  },

  // 섬에서 선택한 뒤: 보상 → 결말 대화 → 숨은 장면 → 엔딩 화면
  play(){
    const kind = this.kind(), hid = this.hidden();
    Story.setStep('c6_end');
    if(kind === 'gold'){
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
    if(save.story.flags.antonioStays === true) lines.push(...ENDING_LINES.stayed());
    for(const h of hid) lines.push(...ENDING_LINES[h]());
    Dialog.playLines(lines, () => this.show());
  },

  // 엔딩 화면: 결말 이름, 항해 기록, 엔딩 모음
  show(){
    const kind = this.kind(), hid = this.hidden();
    this.mark([kind, ...hid]);
    const seen = this.seen(), sea = seaScene();
    if(sea){ sea.gasId = null; held.L = held.R = false; }
    $('eTitle').textContent = ENDINGS[kind].nm;
    $('eDesc').textContent = ENDINGS[kind].desc;
    const days = save.day - dayOf(1600, 3, 1);
    $('eStats').innerHTML = [
      ['날짜', Calendar.fmt()], ['항해한 날', `${days}일`], ['금화', save.gold.toLocaleString()], ['배', SHIP().nm],
    ].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    $('eFound').innerHTML = Object.entries(ENDINGS).map(([k, e]) =>
      `<span class="eChip${seen[k] ? ' on' : ''}${(k === kind || hid.includes(k)) ? ' now' : ''}">${seen[k] ? e.nm : '???'}</span>`).join('');
    const n = Object.keys(ENDINGS).filter(k => seen[k]).length;
    $('eCount').textContent = `엔딩 모음 ${n}/4` + (n < 4 ? ' · 다른 선택을 하면 다른 장면이 열려요' : ' · 모두 모았어요!');
    resetEnd(false);
    $('ending').hidden = false;
  },
};

let endArmed = false;
function resetEnd(on){ endArmed = on; $('eRestart').textContent = on ? '정말 지울까요? 한 번 더 누르면 처음부터' : '처음부터 다시'; $('eRestart').classList.toggle('danger', on); }

// 계속 항해하기: 엔딩 뒤 자유 항해
$('eGo').addEventListener('click', () => {
  $('ending').hidden = true;
  Story.setStep('free');
});
$('eRestart').addEventListener('click', () => {
  if(!endArmed){ resetEnd(true); return; }
  try { localStorage.removeItem(SAVE_KEY); } catch(e) {}
  location.reload();
});
