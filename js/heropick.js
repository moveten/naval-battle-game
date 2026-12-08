// ================= 주인공 고르기 =================
// 새 게임(아직 주인공이 없는 저장)일 때 처음에 한 번 보여 줌. 고르면 그 주인공의 시작 상태로 다시 불러옴
function showHeroPick(sea){
  if(sea) sea.mapOpen = true; // 고르는 동안 바다를 멈춤
  $('pickJoao').querySelector('.pf').innerHTML = portrait({ look:'hero', bg:'#3d6b7d' });
  $('pickBlom').querySelector('.pf').innerHTML = portrait({ look:'dutch', bg:'#a8642a' });
  $('heroPick').hidden = false;
}
function pickHero(h){
  const H = HEROES[h];
  save.hero = h; save.lastPort = H.start; save.found = { [H.start]:true }; save.ship = H.ship;
  save.story = { step:H.step, pieces:[], flags:{} };
  save.mates = [...H.mates]; save.seats = { ...H.seats }; save.eq = { ...H.eq };
  save.sup = null; save.introSeen = false;
  persist(); location.reload();
}
document.querySelectorAll('#heroPick [data-h]').forEach(b => b.addEventListener('click', () => pickHero(b.dataset.h)));
if(save.hero === 'blom') $('piecesBtn').textContent = '📜 단서';
