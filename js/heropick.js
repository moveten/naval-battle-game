// ================= 제목 화면 · 주인공 고르기 =================
// 게임을 켤 때마다 나와요. 주인공마다 저장이 따로라서, 주인공마다 '이어하기'와 '새로 시작'을 고를 수 있어요.
// (자동 시험 중에는 이미 고른 주인공이면 건너뜀)

// 그 주인공 칸에 저장된 진행 (없으면 null)
function slotSave(h){
  if(h === ACTIVE && save.hero === h) return save;
  try {
    const s = JSON.parse(store.get(SLOT[h]));
    const who = s && s.up && (s.hero || (s.introSeen ? 'joao' : null));
    return who === h ? s : null;
  } catch(e) { return null; }
}
function slotText(s){
  const st = STEPS[s.story && s.story.step] || {}, ch = typeof st.chap === 'number' ? `제${st.chap}장` : (st.chap || '처음');
  const d = new Date(DAY0 + (s.day || 0) * 864e5);
  return `${ch} · ${d.getUTCFullYear()}년 ${d.getUTCMonth() + 1}월 · 금화 ${(s.gold || 0).toLocaleString()}`;
}
function slotPort(s){ // 이어하면 열리는 도시
  const id = s.lastPort || HEROES[s.hero || 'joao'].start; return (PORTS.find(p => p.id === id) || {}).nm || id;
}

let titleGo = null, titleSea = null, newArmed = null;
function showTitle(sea, go){
  titleGo = go; titleSea = sea;
  if(sea) sea.mapOpen = true; // 고르는 동안 바다를 멈춤
  $('pfJoao').innerHTML = portrait({ look:'hero', bg:'#3d6b7d' });
  $('pfBlom').innerHTML = portrait({ look:'dutch', bg:'#a8642a' });
  renderTitle();
  $('heroPick').hidden = false;
}
function renderTitle(){
  for(const [h, k] of [['joao', 'Joao'], ['blom', 'Blom']]){
    const s = slotSave(h);
    $(`prog${k}`).textContent = newArmed === h ? '⚠ 한 번 더 누르면 이 주인공의 진행이 지워져요' : s ? `📍 ${slotPort(s)} · ${slotText(s)}` : '아직 시작하지 않았어요';
    $(`pick${k}`).textContent = s ? '⛵ 이어하기' : '⛵ 시작하기';
    const nb = $(`new${k}`); nb.hidden = !s;
    nb.textContent = newArmed === h ? '정말 지울까요?' : '새로 시작';
    nb.classList.toggle('danger', newArmed === h);
  }
}
// 다른 주인공으로 바꾸거나 새로 시작할 때는 주소 끝에 고른 것을 적고 다시 불러옴 (config.js가 읽음)
function reloadTo(a, h){ location.hash = a + '=' + h; location.reload(); }
document.querySelectorAll('#heroPick [data-a]').forEach(b => b.addEventListener('click', () => {
  const h = b.dataset.h, s = slotSave(h);
  if(b.dataset.a === 'go'){
    if(!s) return reloadTo('new', h);                                      // 처음 시작
    if(h === ACTIVE && save.hero === h){                                   // 지금 불러온 주인공 이어하기
      $('heroPick').hidden = true; if(titleSea) titleSea.mapOpen = false;
      if(titleGo) titleGo(); return;
    }
    return reloadTo('go', h);                                              // 다른 주인공 이어하기
  }
  // 새로 시작: 진행이 있으면 한 번 더 눌러야 함
  if(newArmed !== h){ newArmed = h; renderTitle(); return; }
  reloadTo('new', h);
}));
if(save.hero === 'blom') $('piecesBtn').textContent = '📜 단서';
