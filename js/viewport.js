// ================= 실제로 보이는 화면에 맞추기 =================
// 어떤 기기·브라우저 설정(화면 확대, 아래쪽 도구 막대가 페이지를 덮는 브라우저, 앱 안 브라우저 등)에서는
// 창 크기(레이아웃)보다 실제로 보이는 영역(visualViewport)이 더 작다.
// 그러면 게임 화면 가운데가 보이는 영역 가운데보다 아래로 내려가서, 배가 화면 아래쪽에 보인다.
// → body를 실제로 보이는 영역 크기·위치에 맞춤. body에 transform이 있어서
//   position:fixed인 화면(게임, 계기판, 버튼, 창)이 모두 이 영역을 기준으로 놓인다.
(function(){
  const vv = window.visualViewport, root = document.documentElement.style;
  let last = '';
  function fit(){
    const w = vv ? vv.width : innerWidth, h = vv ? vv.height : innerHeight;
    const l = vv ? Math.max(0, vv.offsetLeft) : 0, t = vv ? Math.max(0, vv.offsetTop) : 0;
    if(!(w > 0 && h > 0)) return;
    const key = [w, h, l, t].map(v => v.toFixed(1)).join(',');
    if(key === last) return; last = key;
    root.setProperty('--vvW', w + 'px'); root.setProperty('--vvH', h + 'px');
    root.setProperty('--vvL', l + 'px'); root.setProperty('--vvT', t + 'px');
    remeasure(); requestAnimationFrame(remeasure);
  }
  // Phaser는 부모(#game) 크기를 따로 재어 두므로, 새로 재게 한 뒤 다시 맞춤
  function remeasure(){
    if(typeof game === 'undefined' || !game.scale || !game.scale.parent) return;
    if(game.scale.getParentBounds()) game.scale.refresh();
  }
  window.fitViewport = fit;
  fit();
  if(vv){ vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
  addEventListener('resize', fit);
  addEventListener('orientationchange', () => { fit(); setTimeout(fit, 300); });
  setInterval(() => { fit(); remeasure(); }, 500); // 크기가 바뀌어도 알려 주지 않는 브라우저 대비
})();
