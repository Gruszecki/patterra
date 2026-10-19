/** Browser-only work is deferred until a tile is requested. */
export type YarnPoint = readonly [number, number];
export type YarnCurve = readonly [YarnPoint, YarnPoint, YarnPoint, YarnPoint];
export interface YarnLighting { shadow: string; highlight: string }

function rgb(ctx: CanvasRenderingContext2D, color: string) {
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const p = ctx.getImageData(0, 0, 1, 1).data;
  ctx.clearRect(0, 0, 1, 1);
  return [p[0], p[1], p[2]];
}

function random(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
}

function sample(curve: YarnCurve, count: number) {
  let length = 0;
  return Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count, u = 1 - t;
    const x = u*u*u*curve[0][0] + 3*u*u*t*curve[1][0] + 3*u*t*t*curve[2][0] + t*t*t*curve[3][0];
    const y = u*u*u*curve[0][1] + 3*u*u*t*curve[1][1] + 3*u*t*t*curve[2][1] + t*t*t*curve[3][1];
    const dx = 3*u*u*(curve[1][0]-curve[0][0]) + 6*u*t*(curve[2][0]-curve[1][0]) + 3*t*t*(curve[3][0]-curve[2][0]);
    const dy = 3*u*u*(curve[1][1]-curve[0][1]) + 6*u*t*(curve[2][1]-curve[1][1]) + 3*t*t*(curve[3][1]-curve[2][1]);
    const mag = Math.hypot(dx, dy) || 1;
    if (i) length += mag / count;
    return { x, y, nx: -dy / mag, ny: dx / mag, length };
  });
}

/** A cylindrical yarn surface, with helical ply relief and longitudinal fibres.
 * Build a nearest-surface field once per cached tile, never per chart frame. */
export function renderYarnTile(width: number, height: number, curves: YarnCurve[], radius: number, color: string, lighting: YarnLighting, seed: number, detailed: boolean) {
  const tile = document.createElement("canvas");
  const resolution = detailed ? 1 : 0.25;
  tile.width = Math.round(width * resolution);
  tile.height = Math.round(height * resolution);
  const ctx = tile.getContext("2d");
  if (!ctx) return tile;
  const base = rgb(ctx, color), dark = rgb(ctx, lighting.shadow), light = rgb(ctx, lighting.highlight);
  const w = tile.width, h = tile.height, r = radius * resolution;
  const distances = new Float32Array(w * h).fill(Infinity);
  const along = new Float32Array(w * h);
  const normalX = new Float32Array(w * h), normalY = new Float32Array(w * h);
  const sides = new Float32Array(w * h);
  const paths = curves.map(curve => sample(curve, detailed ? 110 : 36).map(p => ({ ...p, x: p.x * resolution, y: p.y * resolution })));
  for (const points of paths) {
    for (let j = 1; j < points.length; j++) {
      const a = points[j - 1], b = points[j];
      const vx = b.x-a.x, vy = b.y-a.y, length2 = vx*vx+vy*vy || 1;
      const x0 = Math.max(0, Math.floor(Math.min(a.x,b.x)-r-2));
      const x1 = Math.min(w-1, Math.ceil(Math.max(a.x,b.x)+r+2));
      const y0 = Math.max(0, Math.floor(Math.min(a.y,b.y)-r-2));
      const y1 = Math.min(h-1, Math.ceil(Math.max(a.y,b.y)+r+2));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const t = Math.max(0, Math.min(1, ((x-a.x)*vx+(y-a.y)*vy)/length2));
        const dx = x-(a.x+vx*t), dy = y-(a.y+vy*t), d = dx*dx+dy*dy;
        const index = y*w+x;
        if (d >= distances[index]) continue;
        distances[index] = d;
        along[index] = a.length+(b.length-a.length)*t;
        const nx = a.nx+(b.nx-a.nx)*t, ny = a.ny+(b.ny-a.ny)*t;
        normalX[index] = nx; normalY[index] = ny;
        sides[index] = (dx*nx+dy*ny)/r;
      }
    }
  }
  const image = ctx.createImageData(w,h);
  const phase = seed * 1.731;
  for (let i = 0; i < distances.length; i++) {
    const distance = Math.sqrt(distances[i]);
    if (distance > r + 0.6) continue;
    const side = Math.max(-1, Math.min(1, sides[i]));
    const z = Math.sqrt(Math.max(0,1-side*side));
    const theta = Math.asin(side);
    const helix = along[i]*0.19 + theta*3 + phase;
    const groove = Math.pow((1+Math.cos(helix))*0.5, 12);
    const fibrePhase = theta*88 + along[i]*0.73 + Math.sin(helix)*2.4;
    const grain = Math.sin(i*127.1+seed*311.7)*43758.5453;
    const fibres = detailed ? Math.sin(fibrePhase)*0.055 + Math.sin(fibrePhase*2.17+along[i]*0.11)*0.035 + (grain-Math.floor(grain)-0.5)*0.085 : 0;
    const diffuse = z*0.9 + side*(normalX[i]*-0.36+normalY[i]*-0.48);
    const shade = Math.max(0.03, Math.min(0.6, (1-diffuse)*0.45+groove*0.09-fibres));
    const shine = Math.pow(Math.max(0,z*0.91+side*(normalX[i]*-0.2+normalY[i]*-0.28)),9)*0.065;
    const edge = Math.min(1, Math.max(0,(r+0.6-distance)/1.2));
    for (let k = 0; k < 3; k++) image.data[i*4+k] = base[k]*(1-shade-shine)+dark[k]*shade+light[k]*shine;
    image.data[i*4+3] = Math.round(edge*255);
  }
  ctx.putImageData(image,0,0);
  if (detailed) {
    const rand = random(seed+17);
    ctx.lineWidth = 0.6;
    ctx.strokeStyle = color;
    for (const points of paths) for (let i = 0; i < 180; i++) {
      const j = Math.floor(rand()*(points.length-9));
      const a = points[j], b = points[j+3], c = points[j+8];
      const side = rand()<0.5 ? -1 : 1;
      const offset = side*(r-1+rand()*3), lift = side*(2+rand()*5);
      ctx.globalAlpha = 0.2+rand()*0.3;
      ctx.beginPath(); ctx.moveTo(a.x+a.nx*offset,a.y+a.ny*offset);
      ctx.quadraticCurveTo(b.x+b.nx*(offset+lift),b.y+b.ny*(offset+lift),c.x+c.nx*offset,c.y+c.ny*offset);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  return tile;
}