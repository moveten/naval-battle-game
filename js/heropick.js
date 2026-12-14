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

let titleGo = null, titleSea = null;
function showTitle(sea, go){
  titleGo = go; titleSea = sea;
  if(sea) sea.mapOpen = true; // 고르는 동안 바다를 멈춤
  $('pfJoao').innerHTML = portrait({ look:'hero', bg:'#3d6b7d' });
  $('pfBlom').innerHTML = portrait({ look:'dutch', bg:'#a8642a' });
  $('pfEmilia').innerHTML = portrait({ look:'emilia', bg:'#8a3a4a' });
  $('pfHaegang').innerHTML = portrait({ look:'haegang', bg:'#3a4a5a' });
  renderTitle();
  $('heroPick').hidden = false;
}
function renderTitle(){
  for(const [h, k] of [['joao', 'Joao'], ['blom', 'Blom'], ['emilia', 'Emilia'], ['haegang', 'Haegang']]){
    const s = slotSave(h);
    $(`prog${k}`).textContent = s ? `📍 ${slotPort(s)} · ${slotText(s)}` : '아직 시작하지 않았어요';
    $(`pick${k}`).textContent = s ? '⛵ 이어하기' : '⛵ 시작하기';
    $(`new${k}`).hidden = !s;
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
  // 새로 시작: 진행이 있으면 팝업으로 한 번 더 물어봄
  askConfirm({
    title:`${HEROES[h].nm}의 진행을 지울까요?`,
    text:`📍 ${slotPort(s)} · ${slotText(s)}<br><br>지우면 되돌릴 수 없어요.<br>다른 주인공의 저장과 엔딩 모음은 그대로 남아요.`,
    yes:'지우고 새로 시작',
  }, () => reloadTo('new', h));
}));
if(save.hero === 'blom') $('piecesBtn').textContent = '📜 단서';
if(save.hero === 'emilia') $('piecesBtn').textContent = '📜 지도책';
if(save.hero === 'haegang') $('piecesBtn').textContent = '📜 상단 장부';

$('buildNo').textContent = `(v.${BUILD})`; // 제목 옆 빌드 번호 (js/version.js)

// 주인공 선택: 엔딩 목록 (모은 엔딩은 이름, 못 본 엔딩은 ???)
$('endListBtn').addEventListener('click', () => {
  const box = $('endList'), open = box.hidden; box.hidden = !open;
  $('endListBtn').textContent = open ? '🏁 엔딩 목록 닫기' : '🏁 엔딩 목록';
  if(!open) return;
  const seen = Ending.seen(), all = Object.keys(ENDINGS), n = all.filter(k => seen[k]).length;
  const chip = ([k, e]) => `<span class="eChip${seen[k] ? ' on' : ''}">${seen[k] ? e.nm : '???'}</span>`;
  $('endListN').textContent = `모은 엔딩 ${n}/${all.length}`;
  $('endListRows').innerHTML = ENDING_ROWS.map(([h, nm]) => `<div class="eRow"><small>${nm}</small>${Object.entries(ENDINGS).filter(([, e]) => e.hero === h).map(chip).join('')}</div>`).join('');
});
