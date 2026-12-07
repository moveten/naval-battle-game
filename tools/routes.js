// 항구 검사 + 바닷길 거리표 만들기
const w = require(require('path').join(__dirname, '../js/world.js'));
const S = 20, GW = Math.ceil(w.WORLD_W / S), GH = Math.ceil(w.WORLD_H / S);
// 배가 지나갈 수 있는 칸: 칸 중심과 주변 12px이 바다
const water = new Uint8Array(GW * GH);
for(let j = 0; j < GH; j++) for(let i = 0; i < GW; i++){
  const x = i*S + S/2, y = j*S + S/2;
  water[j*GW + i] = (!w.isLand(x, y) && !w.isLand(x+12, y) && !w.isLand(x-12, y) && !w.isLand(x, y+12) && !w.isLand(x, y-12)) ? 1 : 0;
}
const ports = w.PORTS.map(p => { const [x, y] = w.geo(p.lon, p.lat); return { ...p, x, y, cell: Math.floor(y/S)*GW + Math.floor(x/S) }; });
let bad = 0;
for(const p of ports){
  if(w.isLand(p.x, p.y)){ console.log('ON LAND', p.id); bad++; }
  if(!water[p.cell]){ console.log('cell not open', p.id); }
}
// 가까운 항구 쌍
for(let a = 0; a < ports.length; a++) for(let b = a+1; b < ports.length; b++){
  const d = Math.hypot(ports[a].x - ports[b].x, ports[a].y - ports[b].y);
  if(d < 300) console.log('TOO CLOSE', ports[a].id, ports[b].id, Math.round(d));
}
// 다익스트라(8방향) — 항구 칸이 막혀 있으면 가장 가까운 열린 칸에서 시작
function nearestOpen(c){
  if(water[c]) return c;
  const ci = c % GW, cj = (c / GW) | 0;
  for(let r = 1; r < 15; r++) for(let dj = -r; dj <= r; dj++) for(let di = -r; di <= r; di++){
    const i = ci+di, j = cj+dj; if(i<0||j<0||i>=GW||j>=GH) continue;
    if(water[j*GW+i]) return j*GW+i;
  }
  return -1;
}
const dirs = [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
function dijkstra(src){
  const dist = new Float32Array(GW*GH).fill(Infinity); dist[src] = 0;
  // 간단한 버킷 큐
  const buckets = []; const push = (c, d) => { const k = Math.floor(d); (buckets[k] ||= []).push(c); };
  push(src, 0);
  for(let k = 0; k < buckets.length; k++){
    const b = buckets[k]; if(!b) continue;
    for(const c of b){
      const dc = dist[c]; if(Math.floor(dc) !== k) continue;
      const i = c % GW, j = (c / GW) | 0;
      for(const [di, dj, cost] of dirs){
        const ni = i+di, nj = j+dj; if(ni<0||nj<0||ni>=GW||nj>=GH) continue;
        const n = nj*GW+ni; if(!water[n]) continue;
        const nd = dc + cost; if(nd < dist[n]){ dist[n] = nd; push(n, nd); }
      }
    }
  }
  return dist;
}
const starts = ports.map(p => nearestOpen(p.cell));
ports.forEach((p, i) => { if(starts[i] < 0){ console.log('NO OPEN CELL near', p.id); bad++; } });
const D = {};
ports.forEach((p, i) => {
  const dist = dijkstra(starts[i]); D[p.id] = {};
  ports.forEach((q, k) => { const d = dist[starts[k]]; D[p.id][q.id] = isFinite(d) ? Math.round(d * S) : -1; });
});
const unreachable = ports.filter(q => D.lisbon[q.id] < 0).map(q => q.id);
console.log('unreachable from lisbon:', unreachable.join(',') || 'none');
console.log('lisbon→london', D.lisbon.london, 'lisbon→amsterdam', D.lisbon.amsterdam, 'lisbon→venice', D.lisbon.venice, 'lisbon→nagasaki', D.lisbon.nagasaki, 'lisbon→goa', D.lisbon.goa);
if(process.argv[2] === 'write'){
  const ids = ports.map(p => p.id);
  const rows = ids.map(a => '  ' + a + ':[' + ids.map(b => D[a][b]).join(',') + ']');
  const out = '// 자동 생성: 항구 사이 바닷길 거리(픽셀). tools/routes.js로 다시 만들 수 있어요.\nconst SEA_IDS = ' + JSON.stringify(ids) + ';\nconst SEA_DIST = {\n' + rows.join(',\n') + '\n};\nconst seaDist = (a, b) => { const r = SEA_DIST[a]; const d = r ? r[SEA_IDS.indexOf(b)] : -1; return d >= 0 ? d : Infinity; };\n';
  require('fs').writeFileSync(require('path').join(__dirname, '../js/routes.js'), out);
  console.log('wrote routes.js');
}
process.exit(bad ? 1 : 0);
