// ================= 대화창 =================
// 인물 얼굴: 모자·옷 모양만 다른 실루엣 (나중에 그림 파일로 바꾸면 돼요)
function portrait(c){
  const ink = c.old ? '#2b2116' : '#10181c', rim = 'rgba(243,236,217,.35)';
  const hats = {
    // 챙 넓은 모자 + 깃털
    hero: `<ellipse cx="50" cy="35" rx="30" ry="6" fill="${ink}"/><path d="M33 34 Q34 18 50 17 Q66 18 67 34 Z" fill="${ink}"/><path d="M62 22 Q78 10 84 16 Q74 18 66 28 Z" fill="#c9a24a"/>`,
    // 두건 + 수염
    sailor: `<path d="M30 38 Q30 18 50 17 Q70 18 70 38 Q60 30 50 30 Q40 30 30 38 Z" fill="#8a2f2f"/><path d="M68 30 L80 40 L70 38 Z" fill="#8a2f2f"/><path d="M36 52 Q50 72 64 52 Q60 64 50 66 Q40 64 36 52 Z" fill="#6b6b6b"/>`,
    // 스페인 투구(모리온) + 주름 깃
    official: `<path d="M26 34 Q50 26 74 34 Q66 30 62 22 Q50 6 38 22 Q34 30 26 34 Z" fill="#9aa3a8"/><path d="M50 8 Q54 14 50 18 Q46 14 50 8 Z" fill="#9aa3a8"/><ellipse cx="50" cy="73" rx="22" ry="6" fill="#efe8d6"/>`,
    // 머릿수건
    merchant: `<path d="M28 60 Q24 26 50 18 Q76 26 72 60 Q68 40 50 34 Q32 40 28 60 Z" fill="#c98f3a"/>`,
    // 군모 + 콧수염
    officer: `<path d="M32 32 L68 32 L64 18 Q50 12 36 18 Z" fill="${ink}"/><rect x="30" y="31" width="40" height="5" rx="2" fill="#c9a24a"/><path d="M40 55 Q50 50 60 55 Q50 58 40 55 Z" fill="#3a2a1a"/>`,
    // 네덜란드: 높은 모자 + 주름 깃
    dutch: `<path d="M34 34 L38 10 Q50 6 62 10 L66 34 Z" fill="${ink}"/><ellipse cx="50" cy="35" rx="26" ry="5" fill="${ink}"/><rect x="37" y="27" width="26" height="4" fill="#e07b1f"/><ellipse cx="50" cy="73" rx="24" ry="7" fill="#f6f1e4"/>`,
    // 신부: 두건 + 흰 깃
    priest: `<path d="M26 64 Q24 22 50 20 Q76 22 74 64 Q68 38 50 34 Q32 38 26 64 Z" fill="#2a2a36"/><rect x="44" y="68" width="12" height="7" rx="2" fill="#f3ecd9"/>`,
    // 조선 사람: 망건 + 상투
    joseon: `<path d="M33 38 Q33 26 50 25 Q67 26 67 38 Q58 33 50 33 Q42 33 33 38 Z" fill="#1a1a1a"/><ellipse cx="50" cy="20" rx="7" ry="6" fill="#1a1a1a"/><rect x="46" y="12" width="8" height="5" rx="2" fill="#c9a24a"/>`,
    // 구자라트 상인: 둥근 터번 + 흰 수염
    raju: `<path d="M27 38 Q24 16 50 13 Q76 16 73 38 Q66 30 50 30 Q34 30 27 38 Z" fill="#d9a441"/><path d="M30 30 Q50 18 70 30" stroke="#a8642a" stroke-width="3" fill="none"/><path d="M35 54 Q50 76 65 54 Q61 68 50 70 Q39 68 35 54 Z" fill="#e8e4da"/>`,
    // 요리사: 붉은 머릿수건 + 앞치마
    kerchief: `<path d="M31 44 Q30 24 50 23 Q70 24 69 44 Q62 34 50 34 Q38 34 31 44 Z" fill="#b8434a"/><path d="M66 38 Q77 46 70 55 Q68 46 64 42 Z" fill="#b8434a"/><path d="M36 78 L64 78 L61 100 L39 100 Z" fill="#efe8d6"/>`,
    // 포수: 푸른 두건 + 회색 콧수염
    gunner: `<path d="M31 40 Q30 22 50 21 Q70 22 69 40 Q60 32 50 32 Q40 32 31 40 Z" fill="#3a5a8a"/><path d="M38 55 Q44 50 50 54 Q56 50 62 55 Q56 59 50 57 Q44 59 38 55 Z" fill="#9a9a9a"/>`,
    // 지도 제작자: 베레모
    beret: `<ellipse cx="46" cy="31" rx="22" ry="8" fill="#6b2a4a"/><circle cx="46" cy="23" r="3" fill="#6b2a4a"/><path d="M30 80 L70 80" stroke="#c9a24a" stroke-width="2"/>`,
    // 스와힐리 모자 + 수염
    kofia: `<path d="M35 34 Q35 22 50 21 Q65 22 65 34 Z" fill="#f3ecd9"/><path d="M36 30 L64 30" stroke="#5a8a4a" stroke-width="2.5"/><path d="M37 54 Q50 74 63 54 Q59 66 50 68 Q41 66 37 54 Z" fill="#3a3a3a"/>`,
    // 페르시아 펠트 모자 + 검은 수염
    persian: `<path d="M36 35 L40 10 Q50 5 60 10 L64 35 Z" fill="#7a5a2a"/><path d="M36 35 L64 35" stroke="#c9a24a" stroke-width="3"/><path d="M36 54 Q50 78 64 54 Q60 70 50 72 Q40 70 36 54 Z" fill="#000"/>`,
    // 말레이 머리 천
    tengkolok: `<path d="M30 37 L34 22 Q50 14 66 22 L70 37 Q50 29 30 37 Z" fill="#8a6a1a"/><path d="M60 21 L73 12 L69 25 Z" fill="#8a6a1a"/><path d="M34 31 L66 31" stroke="#5a2a1a" stroke-width="2"/>`,
    // 무사: 상투 + 옷깃
    samurai: `<rect x="45" y="17" width="10" height="13" rx="3" fill="${ink}"/><path d="M45 21 L58 18" stroke="${ink}" stroke-width="4"/><path d="M36 76 L50 94 L64 76" stroke="#8a8f9a" stroke-width="4" fill="none"/><path d="M70 74 L86 52" stroke="#c9a24a" stroke-width="3"/>`,
    // 타이노: 긴 머리 + 조개 목걸이 + 깃털
    taino: `<path d="M31 62 Q28 26 50 26 Q72 26 69 62 Q66 40 50 38 Q34 40 31 62 Z" fill="#0a0e10"/><path d="M60 28 Q70 12 76 14 Q70 20 64 32 Z" fill="#d9a441"/><path d="M38 76 Q50 84 62 76" stroke="#f3ecd9" stroke-width="3" fill="none" stroke-dasharray="3 3"/>`,
    // 류큐: 머리 위 상투 + 머리띠
    ryukyu: `<circle cx="50" cy="18" r="7" fill="#0a0e10"/><path d="M33 36 Q33 22 50 22 Q67 22 67 36 Z" fill="#0a0e10"/><rect x="32" y="29" width="36" height="5" rx="2" fill="#c94a4a"/><path d="M68 31 L78 36 L68 35 Z" fill="#c94a4a"/>`,
    // 짧은 곱슬머리 + 귀고리 (시마론)
    pedro: `<path d="M33 36 Q32 20 50 20 Q68 20 67 36 Q60 27 50 27 Q40 27 33 36 Z" fill="#0a0e10"/><circle cx="36" cy="25" r="4" fill="#0a0e10"/><circle cx="50" cy="21" r="4" fill="#0a0e10"/><circle cx="64" cy="25" r="4" fill="#0a0e10"/><circle cx="33" cy="52" r="2.5" fill="#d9a441"/>`,
    // 에밀리아나: 챙 모자 아래 길게 묶은 머리 + 흰 깃
    emilia: `<path d="M31 60 Q28 30 50 27 Q72 30 69 60 Q64 42 50 40 Q36 42 31 60 Z" fill="#3a2014"/><path d="M68 44 Q80 56 74 74 Q70 60 66 52 Z" fill="#3a2014"/><ellipse cx="50" cy="31" rx="26" ry="5" fill="#5a2a3a"/><path d="M36 30 Q38 16 50 15 Q62 16 64 30 Z" fill="#5a2a3a"/><circle cx="62" cy="22" r="3" fill="#c9a24a"/><path d="M38 76 Q50 70 62 76" stroke="#f3ecd9" stroke-width="4" fill="none"/>`,
    // 나우아 화가: 단발 + 붓 깃털 머리띠
    nahua: `<path d="M31 50 Q30 24 50 23 Q70 24 69 50 Q66 36 50 34 Q34 36 31 50 Z" fill="#0a0e10"/><rect x="32" y="30" width="36" height="4" rx="2" fill="#2f8a7a"/><path d="M64 30 Q72 14 78 12 Q74 22 68 32 Z" fill="#3aa86a"/>`,
    // 윤해강 (조선): 망건 + 상투 + 짧은 수염
    haegang: `<path d="M33 38 Q33 26 50 25 Q67 26 67 38 Q58 32 50 32 Q42 32 33 38 Z" fill="#1a1a1a"/><rect x="32" y="33" width="36" height="4" rx="2" fill="#2a2a2a"/><ellipse cx="50" cy="20" rx="7" ry="6" fill="#1a1a1a"/><path d="M42 60 Q50 66 58 60 Q50 63 42 60 Z" fill="#1a1a1a"/>`,
    // 나비 (류큐): 높이 올린 머리 + 비녀(지파)
    nabi: `<path d="M32 46 Q31 26 50 25 Q69 26 68 46 Q62 34 50 33 Q38 34 32 46 Z" fill="#0a0e10"/><ellipse cx="50" cy="20" rx="9" ry="7" fill="#0a0e10"/><path d="M36 16 L66 22" stroke="#d9a441" stroke-width="2.5"/><circle cx="66" cy="22" r="2.5" fill="#d9a441"/><path d="M38 78 Q50 72 62 78" stroke="#3a6ab8" stroke-width="4" fill="none"/>`,
    // 마르그리트 (프랑스): 깃털 달린 남자 모자 + 땋은 머리
    marguerite: `<path d="M32 54 Q30 30 50 29 Q70 30 68 54 Q64 40 50 38 Q36 40 32 54 Z" fill="#c9a24a"/><path d="M66 46 Q72 62 68 76" stroke="#c9a24a" stroke-width="5" fill="none"/><path d="M30 33 L70 33 L64 18 Q50 13 36 18 Z" fill="#2a3a6b"/><path d="M60 20 Q74 6 82 10 Q72 14 64 24 Z" fill="#f3ecd9"/>`,
    // 쪽 찐 머리 + 비녀
    bun: `<circle cx="50" cy="26" r="9" fill="${ink}"/><path d="M40 22 L62 18" stroke="#c9a24a" stroke-width="2.5"/><path d="M38 78 Q50 70 62 78" stroke="#c9533b" stroke-width="4" fill="none"/>`,
    // 해녀: 흰 물수건
    haenyeo: `<path d="M30 46 Q28 22 50 20 Q72 22 70 46 Q66 34 50 33 Q34 34 30 46 Z" fill="#f3ecd9"/><path d="M66 36 L76 44 L68 44 Z" fill="#f3ecd9"/>`,
    // 갓: 넓은 챙 + 높은 대우
    gat: `<ellipse cx="50" cy="34" rx="31" ry="5" fill="${ink}" opacity=".85"/><rect x="40" y="14" width="20" height="20" rx="3" fill="${ink}"/><path d="M36 55 Q50 72 64 55 Q60 66 50 68 Q40 66 36 55 Z" fill="#d9d4c8"/>`,
    // 사모: 관리 모자 + 양 날개
    samo: `<path d="M35 34 Q35 18 50 16 Q65 18 65 34 Z" fill="${ink}"/><ellipse cx="25" cy="28" rx="9" ry="4" fill="${ink}"/><ellipse cx="75" cy="28" rx="9" ry="4" fill="${ink}"/><rect x="33" y="30" width="34" height="5" rx="2" fill="#3a2a1a"/><ellipse cx="50" cy="73" rx="22" ry="5" fill="#8a2f2f"/>`,
    // 할망: 쪽 찐 머리 + 흰 수건
    halmang: `<ellipse cx="50" cy="26" rx="15" ry="9" fill="#d9d4c8"/><circle cx="50" cy="17" r="5" fill="#bdb6a8"/><path d="M33 40 Q50 30 67 40" stroke="#f3ecd9" stroke-width="4" fill="none"/>`,
    // 터번 + 수염
    corsair: `<path d="M28 36 Q26 14 50 12 Q74 14 72 36 Q62 28 50 28 Q38 28 28 36 Z" fill="#e8e0cc"/><path d="M34 26 Q50 20 66 26" stroke="#c9533b" stroke-width="3" fill="none"/><path d="M36 54 Q50 74 64 54 Q60 66 50 68 Q40 66 36 54 Z" fill="#1a1410"/>`,
  };
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <rect width="100" height="100" rx="14" fill="${c.bg || '#33454d'}"/>
    <path d="M14 100 Q16 74 50 70 Q84 74 86 100 Z" fill="${ink}"/>
    <circle cx="50" cy="46" r="17" fill="${ink}"/>
    ${hats[c.look] || ''}
    <rect x="1" y="1" width="98" height="98" rx="13" fill="none" stroke="${rim}" stroke-width="2"/>
  </svg>`;
}

const Dialog = (() => {
  const $box = $('dialog'), $face = $('dFace'), $name = $('dName'), $text = $('dText'), $choices = $('dChoices'), $next = $('dNext');
  const slow = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let queue = [], onDone = null, typing = null, full = '', waitingChoice = false;
  const open = () => !$box.hidden;

  function show(line){
    if(line.run){ // 동작 실행 (결과 대사를 돌려주면 바로 이어서 보여 줌)
      const out = typeof line.run === 'function' ? line.run() : (STORY_RUN[line.run] && STORY_RUN[line.run]());
      if(Array.isArray(out)) queue = [...out, ...queue];
      step(); return;
    }
    if(line.choice){
      waitingChoice = true; $next.hidden = true;
      $choices.innerHTML = line.choice.map((c, i) => `<button data-i="${i}">${c.t}</button>`).join('');
      $choices.hidden = false;
      $choices.onclick = e => {
        const b = e.target.closest('button[data-i]'); if(!b) return;
        const c = line.choice[Number(b.dataset.i)];
        waitingChoice = false; $choices.hidden = true; $choices.innerHTML = '';
        queue = [...(c.reply || []), ...queue];
        step();
      };
      return;
    }
    // 블롬 이야기에서는 마누엘 대신 코르넬리스가 말함 (이벤트·탐험 대사)
    // 주앙 말고 다른 주인공 이야기에서는 마누엘 대신 그 주인공의 처음 동료가 말함 (이벤트·탐험 대사)
    const mate0 = HEROES[HERO_ID()].mates[0], who = save.hero && save.hero !== 'joao' && line[0] === 'manuel' ? mate0 : line[0], c = CHARS[who] || CHARS.narr;
    let words = line[1];
    if(save.hero === 'emilia' && who === mate0) words = words.replace(/도련님/g, '아가씨').replace(/나으리/g, '나리'); // 에밀리아나는 아가씨
    if(save.hero === 'haegang' && who === mate0) words = words.replace(/도련님/g, '해강 씨').replace(/나으리/g, '해강 씨'); // 나비는 '해강 씨'
    const nm = typeof c.nm === 'function' ? c.nm() : c.nm;
    full = HERO_ID() !== 'joao' ? words : words.replace(/주앙/g, HERO()); // 주앙 이름 바꾸기는 주앙 이야기에서만
    $box.dataset.kind = who === 'narr' || who === 'sys' || who === 'title' ? who : 'talk';
    $face.innerHTML = c.look ? portrait(c) : '';
    $face.hidden = !c.look;
    $name.textContent = nm || '';
    $name.hidden = !nm;
    $next.hidden = true;
    clearInterval(typing);
    if(slow){ $text.textContent = full; $next.hidden = false; return; }
    let i = 0; $text.textContent = '';
    typing = setInterval(() => {
      i += 2; $text.textContent = full.slice(0, i);
      if(i >= full.length){ clearInterval(typing); typing = null; $next.hidden = false; }
    }, 28);
  }

  function step(){
    if(!queue.length){ close(); return; }
    show(queue.shift());
  }

  function close(){
    clearInterval(typing); typing = null;
    $box.hidden = true;
    const f = onDone; onDone = null;
    if(f) f();
  }

  function advance(){
    if(waitingChoice) return;
    if(typing){ clearInterval(typing); typing = null; $text.textContent = full; $next.hidden = false; return; }
    step();
  }

  $box.addEventListener('click', e => { if(!e.target.closest('#dChoices')) advance(); });
  document.addEventListener('keydown', e => {
    if(open() && !waitingChoice && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); advance(); }
  });

  // 장면 재생: 끝나면 done() 호출
  function play(id, done){
    const lines = SCENES[id];
    if(!lines){ if(done) done(); return; }
    playLines(lines, done);
  }

  // 대사 목록을 바로 재생 (바다 이벤트처럼 그때그때 만드는 장면)
  function playLines(lines, done){
    const sea = seaScene(); if(sea){ sea.gasId = null; } held.L = held.R = false;
    queue = lines.slice(); onDone = done || null;
    $box.hidden = false; $choices.hidden = true;
    step();
  }

  return { play, playLines, open };
})();
