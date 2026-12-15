// ================= 키보드 단축키 =================
// 글자는 e.code(키의 물리 위치)로 읽어서, 한글 입력 상태에서도 똑같이 동작함.
// 방향키·W A S D·스페이스·시프트·엔터는 기존 그대로 (sea.js · duel.js · board.js · dialog.js).
//  · 항해 중:        z 돛 전개/접기 · c 정박/출항 · q 입항 · e 탐험
//  · 항해 중·항구 안:  m 지도 · u 동료 자리 · i 장비·물건 · o 이야기 · l 항해일지
//  · 항구 안:        t 보급 · r 수리 · y 선원 모집 · g 조선소 · h 주점 · j 교역소 · k 잡화점 · q 출항
//  · Esc:            맨 위 창 닫기 (교역소·조선소·잡화점 나가기 포함)
// 단축키는 화면의 버튼을 대신 눌러 주는 방식이라, 버튼이 안 보이거나 막혀 있으면 아무 일도 안 일어남.
const HOTKEY_SEA = { KeyZ:'sailBtn', KeyC:'anchorBtn', KeyQ:'dockBtn', KeyE:'exploreBtn' };
const HOTKEY_PORT = { KeyT:'pSupply', KeyR:'pRepair', KeyY:'pCrew', KeyG:'pShip', KeyH:'pTavern', KeyJ:'pTrade', KeyK:'pShop', KeyQ:'pLeave' };
const HOTKEY_ROOM = { KeyU:'seats', KeyI:'items', KeyO:'log' };
// 위에 떠 있는 창부터 (앞에 있을수록 먼저). 닫기 버튼이 없는 창은 Esc로 안 닫힘
const OVERLAY_TOP = ['confirm', 'over', 'ending', 'admin', 'heroPick', 'qty', 'logBox', 'pieces', 'map', 'itemShop', 'shop', 'trade', 'shipRoom', 'village', 'port'];
const OVERLAY_CLOSE = { confirm:'cNo', admin:'admClose', qty:'qCancel', logBox:'logClose', pieces:'piecesClose', map:'mapClose', itemShop:'isClose', shop:'closeShop', trade:'tClose', shipRoom:'rClose' };
let hotkeyDockAt = 0;

function pressBtn(id){
  const b = $(id);
  if(!b || b.hidden || b.disabled || !b.getClientRects().length) return false;
  b.click(); return true;
}
function topOverlay(){ return OVERLAY_TOP.find(id => { const el = $(id); return el && !el.hidden; }) || null; }

window.addEventListener('keydown', e => {
  if(e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; // Ctrl+R 같은 브라우저 단축키는 건드리지 않음
  if(typeof Dialog !== 'undefined' && Dialog.open()) return; // 대화 중에는 엔터·스페이스로만 넘김
  const sea = seaScene(), top = topOverlay(), code = e.code;
  const tg = e.target, typing = !!tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT' || tg.isContentEditable);

  if(code === 'Escape'){
    if(top && OVERLAY_CLOSE[top] && pressBtn(OVERLAY_CLOSE[top])) e.preventDefault();
    return;
  }
  if(typing || !sea) return;

  const seaFree = !top && game.scene.isActive('sea') && !sea.boarding && !sea.inPort && !sea.mapOpen && !sea.roomOpen && !sea.inVillage;
  const portTop = top === 'port';

  // 창이 겹쳐 있으면 맨 위 창에서만 동작 (예: 교역소가 열려 있으면 항구 단축키는 막힘)
  if(code === 'KeyM'){
    if(top === 'map') pressBtn('mapClose'); else if(seaFree) pressBtn('mapBtn'); else if(portTop) pressBtn('pMap'); else return;
  } else if(code === 'KeyL'){
    if(top === 'logBox') pressBtn('logClose'); else if(seaFree || portTop) openJournal(); else return;
  } else if(HOTKEY_ROOM[code]){
    const tab = HOTKEY_ROOM[code];
    if(top === 'shipRoom'){ if(roomTab === tab) pressBtn('rClose'); else showRoomTab(tab); }
    else if(seaFree || portTop){ pressBtn(portTop ? 'pMates' : 'roomBtn'); if(!$('shipRoom').hidden) showRoomTab(tab); }
    else return;
  } else if(seaFree && HOTKEY_SEA[code]){
    if(code === 'KeyQ') hotkeyDockAt = Date.now();
    pressBtn(HOTKEY_SEA[code]);
  } else if(portTop && HOTKEY_PORT[code]){
    if(code === 'KeyQ' && Date.now() - hotkeyDockAt < 700) return; // 입항하자마자 q를 또 눌러도 바로 출항하지 않게
    pressBtn(HOTKEY_PORT[code]);
  } else return;
  e.preventDefault();
});
