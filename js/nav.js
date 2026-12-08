// ================= 바닷길 찾기 =================
// 해적이 섬이나 육지에 막히면, 물로 이어진 가장 짧은 길을 찾아 돌아서 쫓아오게 해요.
// · 세계를 40px 칸으로 나누고, 육지가 조금이라도 걸친 칸은 '막힌 칸'으로 봐요 (해안에 너무 붙지 않게)
// · 막힌 칸 표는 처음 한 번만, 작은 숨은 그림에 육지를 그려서 빠르게 만들어요
// · 길은 A* 방법으로, 두 배를 둘러싼 범위 안에서만 찾아요

const NAV_CELL = 40, NAV_W = Math.ceil(WORLD_W / NAV_CELL), NAV_H = Math.ceil(WORLD_H / NAV_CELL);

const Nav = {
  grid:null,
  build(){
    const c = document.createElement('canvas'); c.width = NAV_W; c.height = NAV_H;
    const g = c.getContext('2d'), k = 1 / NAV_CELL;
    const fill = P => { g.beginPath(); P.p.forEach(([x, y], i) => i ? g.lineTo(x*k, y*k) : g.moveTo(x*k, y*k)); g.closePath(); g.fill(); };
    g.fillStyle = '#000';
    fill(MAINLAND);
    g.globalCompositeOperation = 'destination-out'; CARVES.forEach(fill);   // 지중해 같은 안쪽 바다는 파냄
    g.globalCompositeOperation = 'source-over'; ISLANDS.forEach(fill);
    const d = g.getImageData(0, 0, NAV_W, NAV_H).data;
    this.grid = new Uint8Array(NAV_W * NAV_H);
    for(let i = 0; i < this.grid.length; i++) this.grid[i] = d[i*4 + 3] > 40 ? 1 : 0; // 칸의 약 15% 이상이 육지면 막힘
  },
  blocked(cx, cy){
    if(cx < 0 || cy < 0 || cx >= NAV_W || cy >= NAV_H) return true;
    if(!this.grid) this.build();
    return this.grid[cy * NAV_W + cx] === 1;
  },
  cell: (x, y) => [Math.floor(x / NAV_CELL), Math.floor(y / NAV_CELL)],

  // 두 점 사이가 막힘 없는 물인지 (출발·도착 칸은 해안에 붙어 있어도 봐줌)
  clear(x0, y0, x1, y1){
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (NAV_CELL * 0.5));
    const [sx, sy] = this.cell(x0, y0), [ex, ey] = this.cell(x1, y1);
    for(let k = 1; k < n; k++){
      const [cx, cy] = this.cell(x0 + (x1 - x0)*k/n, y0 + (y1 - y0)*k/n);
      if((cx === sx && cy === sy) || (cx === ex && cy === ey)) continue;
      if(this.blocked(cx, cy)) return false;
    }
    return true;
  },
  // 해안에 붙어 있을 때 가장 가까운 물 칸
  free(cx, cy){
    if(!this.blocked(cx, cy)) return [cx, cy];
    for(let r = 1; r <= 4; r++) for(let dy = -r; dy <= r; dy++) for(let dx = -r; dx <= r; dx++)
      if(Math.max(Math.abs(dx), Math.abs(dy)) === r && !this.blocked(cx + dx, cy + dy)) return [cx + dx, cy + dy];
    return null;
  },

  // A* 길찾기 → 칸 가운데 좌표 목록 (못 찾으면 null)
  find(x0, y0, x1, y1, margin = 18, maxNodes = 14000){
    const s = this.free(...this.cell(x0, y0)), t = this.free(...this.cell(x1, y1));
    if(!s || !t) return null;
    const minX = Math.max(0, Math.min(s[0], t[0]) - margin), maxX = Math.min(NAV_W - 1, Math.max(s[0], t[0]) + margin);
    const minY = Math.max(0, Math.min(s[1], t[1]) - margin), maxY = Math.min(NAV_H - 1, Math.max(s[1], t[1]) + margin);
    const W = maxX - minX + 1, N = W * (maxY - minY + 1), id = (cx, cy) => (cy - minY)*W + (cx - minX);
    const cost = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), done = new Uint8Array(N);
    // 작은 우선순위 큐 (가장 가까워 보이는 칸부터)
    const heap = [];
    const push = (f, i) => { heap.push([f, i]); let k = heap.length - 1; while(k){ const p = (k - 1) >> 1; if(heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if(heap.length){ heap[0] = last; let k = 0; for(;;){ const l = 2*k + 1, r = l + 1; let m = k; if(l < heap.length && heap[l][0] < heap[m][0]) m = l; if(r < heap.length && heap[r][0] < heap[m][0]) m = r; if(m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
    const guess = (cx, cy) => { const dx = Math.abs(cx - t[0]), dy = Math.abs(cy - t[1]); return Math.max(dx, dy) + 0.414*Math.min(dx, dy); };
    const si = id(s[0], s[1]), ti = id(t[0], t[1]);
    cost[si] = 0; push(guess(s[0], s[1]), si);
    for(let n = 0; heap.length && n < maxNodes; n++){
      const i = pop()[1]; if(done[i]) continue; done[i] = 1;
      if(i === ti) break;
      const cx = minX + i % W, cy = minY + Math.floor(i / W);
      for(let dy = -1; dy <= 1; dy++) for(let dx = -1; dx <= 1; dx++){
        if(!dx && !dy) continue;
        const nx = cx + dx, ny = cy + dy;
        if(nx < minX || ny < minY || nx > maxX || ny > maxY || this.blocked(nx, ny)) continue;
        if(dx && dy && (this.blocked(cx + dx, cy) || this.blocked(cx, cy + dy))) continue; // 육지 모서리를 대각선으로 가로지르지 않음
        const j = id(nx, ny); if(done[j]) continue;
        const c = cost[i] + (dx && dy ? 1.414 : 1);
        if(c < cost[j]){ cost[j] = c; from[j] = i; push(c + guess(nx, ny), j); }
      }
    }
    if(ti !== si && from[ti] < 0) return null;
    const path = [];
    for(let i = ti; i >= 0 && i !== si; i = from[i]) path.push({ x:(minX + i % W + 0.5)*NAV_CELL, y:(minY + Math.floor(i / W) + 0.5)*NAV_CELL });
    return path.reverse();
  },

  // 길 위에서 지금 곧장 갈 수 있는 가장 먼 점 (지나간 점은 버림)
  next(x, y, path){
    while(path.length > 1 && Math.hypot(path[0].x - x, path[0].y - y) < 60) path.shift();
    for(let i = Math.min(path.length - 1, 30); i > 0; i--) if(this.clear(x, y, path[i].x, path[i].y)) return path[i];
    return path[0];
  },
};
