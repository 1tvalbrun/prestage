// Geometry for generate.mjs: the resume zoom-out (resumeIn: local 56.2% → 70%, cubic-bezier(.15,.65,.35,1), scale 21.41 → 1,
// translate(-8.02,-199) → 0, origin 728.02 649) and the room dive (roomDive: 44% → 56%, cubic-bezier(.55,0,.85,.35), 1 → 14).
export const bez = (x1, y1, x2, y2) => { const X = (t) => 3*x1*t*(1-t)**2 + 3*x2*t*t*(1-t) + t**3, Y = (t) => 3*y1*t*(1-t)**2 + 3*y2*t*t*(1-t) + t**3;
  const tOfY = (y) => { let a = 0, b = 1; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (Y(m) < y) a = m; else b = m; } return (a + b) / 2; };
  return { X, Y, tOfY, P: [[0,0],[x1,y1],[x2,y2],[1,1]] }; };
// sub-curve between parameters ta < tb, normalised to the unit square → cubic-bezier() args
export const sub = (B, ta, tb) => { const lerp = (p, q, t) => [p[0] + (q[0]-p[0])*t, p[1] + (q[1]-p[1])*t];
  const split = (P, t) => { const a = lerp(P[0],P[1],t), b = lerp(P[1],P[2],t), c = lerp(P[2],P[3],t), d = lerp(a,b,t), e = lerp(b,c,t), f = lerp(d,e,t); return [[P[0],a,d,f],[f,e,c,P[3]]]; };
  const right = split(B.P, ta)[1]; const seg = split(right, (tb - ta) / (1 - ta))[0];
  const [p0,,,p3] = seg, nx = (p) => (p[0]-p0[0])/(p3[0]-p0[0]), ny = (p) => (p[1]-p0[1])/(p3[1]-p0[1]);
  return [nx(seg[1]), ny(seg[1]), nx(seg[2]), ny(seg[2])].map((v) => +v.toFixed(5)); };
export const RES = { start: 56.2, end: 70, B: bez(.15,.65,.35,1), s0: 21.41, s1: 1, t0: [-8.02,-199], O: [728.02, 649] };
export const ROOM = { start: 44, end: 56, B: bez(.55,0,.85,.35), s0: 1, s1: 14, t1: [-8.02,-199], O: [728.02, 649] };
// resume state at curve parameter t
export const resAt = (t) => { const y = RES.B.Y(t); return { pct: RES.start + (RES.end - RES.start) * RES.B.X(t), s: RES.s0 + (RES.s1 - RES.s0) * y, tx: RES.t0[0]*(1-y), ty: RES.t0[1]*(1-y) }; };
export const resParamForScale = (s) => RES.B.tOfY((RES.s0 - s) / (RES.s0 - RES.s1));
export const roomAt = (t) => { const y = ROOM.B.Y(t); return { pct: ROOM.start + (ROOM.end - ROOM.start) * ROOM.B.X(t), s: ROOM.s0 + (ROOM.s1 - ROOM.s0) * y, tx: ROOM.t1[0]*y, ty: ROOM.t1[1]*y }; };
export const roomParamForScale = (s) => ROOM.B.tOfY((s - ROOM.s0) / (ROOM.s1 - ROOM.s0));
// canvas region (resume/room local coords) visible at a state
export const visible = ({ s, tx, ty }, O) => ({ x0: O[0] + (0 - O[0] - tx) / s, x1: O[0] + (1440 - O[0] - tx) / s, y0: O[1] + (0 - O[1] - ty) / s, y1: O[1] + (900 - O[1] - ty) / s });
