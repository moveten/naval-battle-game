// 이야기 단계·장면·보스 연결 검사
const fs = require('fs'), vm = require('vm');
const root = process.argv[2] || '/mnt/user-data/outputs/naval-game';
const ctx = { save:{ heroName:null, story:{} }, cargoQ:()=>0, addGold:()=>{}, removeCargo:()=>{}, PI:Math.PI, console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(root + '/js/story.js', 'utf8') + '\n' + fs.readFileSync(root + '/js/story_blom.js', 'utf8') + '\n;this.S={STEPS,SCENES,BOSSES,STORY_RUN,PIECES,CHARS};', ctx);
const { STEPS, SCENES, BOSSES, STORY_RUN, CHARS } = ctx.S;
let bad = 0; const err = m => { console.log('ERR', m); bad++; };
const evs = (id, st) => [...Object.values(st.onPort || {}), ...Object.values(st.onBoss || {}), st.action, st.storm, st.reach, st.seaEvent].filter(Boolean);
for(const [id, st] of Object.entries(STEPS)){
  for(const ev of evs(id, st)){
    if(ev.after && !STORY_RUN[ev.after]) err(`${id}: after '${ev.after}' 없음`);
    if(ev.next && !STEPS[ev.next]) err(`${id}: next '${ev.next}' 없음`);
    if(ev.scene && !SCENES[ev.scene]) err(`${id}: scene '${ev.scene}' 없음`);
    if(ev.start && !SCENES[ev.start]) err(`${id}: start '${ev.start}' 없음`);
    if(ev.run && !STORY_RUN[ev.run]) err(`${id}: run '${ev.run}' 없음`);
  }
  if(st.boss && !BOSSES[st.boss]) err(`${id}: boss '${st.boss}' 없음`);
  if(st.flowNext && !STEPS[st.flowNext]) err(`${id}: flowNext '${st.flowNext}' 없음`);
}
for(const [id, b] of Object.entries(BOSSES)) if(b.appear && !SCENES[b.appear]) err(`boss ${id}: appear '${b.appear}' 없음`);
for(const [id, lines] of Object.entries(SCENES)){
  const walk = ls => ls.forEach(l => { if(Array.isArray(l)){ if(!CHARS[l[0]]) err(`scene ${id}: 인물 '${l[0]}' 없음`); } else if(l.choice) l.choice.forEach(c => walk(c.reply || [])); else if(l.run && typeof l.run === 'string' && !STORY_RUN[l.run]) err(`scene ${id}: run '${l.run}' 없음`); });
  walk(lines);
}
// 1장부터 따라가며 이어지는지
for(const start of ['c1_intro', 'b1_intro']){
  let cur = start, path = [];
  for(let i = 0; i < 60 && STEPS[cur]; i++){ path.push(cur); const nx = [...evs(cur, STEPS[cur]).map(e => e.next), STEPS[cur].flowNext].filter(Boolean); if(!nx.length) break; cur = nx[0]; }
  console.log('흐름:', path.join(' → '));
}
console.log(bad ? `문제 ${bad}개` : '문제 없음');
process.exit(bad ? 1 : 0);
