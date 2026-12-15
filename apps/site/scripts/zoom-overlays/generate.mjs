// Generates the zoom overlays (ZoomOverlays.tsx): lib/zoom-overlays.ts (zoom and clip region per level) and
// the generated keyframes block in app/shot.css. Rerun after changing the resumeIn or roomDive keyframes.
//
//   node scripts/zoom-overlays/generate.mjs '[[11.5,10.7],[5.4,5.0],[2.7,2.5]]' '[9,9.8]' '[10.975,0]' 0.8
//
// Arguments:
// 1. Resume levels: [a, b] per level = it fades out between resume scales a and b; the next level has zoom a.
//    The last one hands off to the real resume (sharp from about 2.5× at 2× DPR).
// 2. Room overlay: fades in between these dive scales (zoom 14, until the swap).
// 3. Swap correction (px) for the room overlay at the swap, so its "30%" lands exactly on the resume's
//    (measured: the real .paper is snapped from 610.52 to 611px; see shot.css).
// 4. Lead (% of the beats-1–3 range) a level is made visible, so rastered, before it is needed.
import fs from "node:fs";
import { RES, ROOM, resAt, resParamForScale, roomAt, roomParamForScale, visible, sub } from "./geometry.mjs";
const SITE = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const switches = JSON.parse(process.argv[2]); // argument 1
const [roomIn0, roomIn1] = JSON.parse(process.argv[3] || "[9,9.8]"); // argument 2
const corr = JSON.parse(process.argv[4] || "[0,0]"); // argument 3
const LEAD = +(process.argv[5] || 0.8); // argument 4
const PAPER = { x: 611, y: 251, w: 820, h: 1000 };
const f = (n, d = 4) => +n.toFixed(d);
const levels = []; let Z = RES.s0;
for (let i = 0; i < switches.length; i++) {
  const [a, b] = switches[i];
  const lo = resAt(resParamForScale(b)), v = visible(lo, RES.O), m = 4; // px margin, resume-local
  const x0 = Math.max(PAPER.x, Math.floor(v.x0 - m)), y0 = Math.max(PAPER.y, Math.floor(v.y0 - m));
  const x1 = Math.min(PAPER.x + PAPER.w, Math.ceil(v.x1 + m)), y1 = Math.min(PAPER.y + PAPER.h, Math.ceil(v.y1 + m));
  levels.push({ zoom: f(Z), region: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, fadeFrom: a, fadeTo: b });
  Z = a;
}
// keyframes
let css = "";
levels.forEach((L, i) => {
  const n = i + 1, sHi = L.zoom, sLo = L.fadeTo;
  const tHi = i === 0 ? 0 : resParamForScale(sHi), tLo = resParamForScale(sLo);
  const hi = resAt(tHi), lo = resAt(tLo), bz = sub(RES.B, tHi, tLo);
  const tr = (st) => `translate(${f(st.tx)}px,${f(st.ty)}px) scale(${f(st.s / L.zoom, 6)})`;
  css += `@keyframes zoomRes${n}{0%,${f(hi.pct)}%{transform:${tr(hi)};animation-timing-function:cubic-bezier(${bz.join(",")})}${f(lo.pct)}%,100%{transform:${tr(lo)}}}\n`;
  const pa = resAt(resParamForScale(L.fadeFrom)).pct, pb = lo.pct;
  const on = i === 0 ? `0%,56%{opacity:0}56.2%,${f(pa)}%{opacity:1}` : `0%,${f(hi.pct - 0.001)}%{opacity:0}${f(hi.pct)}%,${f(pa)}%{opacity:1}`;
  css += `@keyframes zoomResFade${n}{${on}${f(pb)}%,100%{opacity:0}}\n`;
  const showFrom = (i === 0 ? 56 : hi.pct) - LEAD;
  css += `@keyframes zoomResShow${n}{0%,${f(showFrom)}%{visibility:hidden}${f(showFrom + 0.001)}%,${f(pb)}%{visibility:visible}${f(pb + 0.001)}%,100%{visibility:hidden}}\n`;
  css += `.zoom-res-${n}{animation:zoomRes${n} linear both,zoomResFade${n} linear both,zoomResShow${n} linear both;animation-timeline:--story,--story,--story;animation-range:contain 0% contain 46.3636%,contain 0% contain 46.3636%,contain 0% contain 46.3636%}\n`;
});
// room overlay: the caption at zoom 14 for the end of the dive, clipped to the room frame
const ROOMCAP = { x: 284, y: 630 }, FRAME = { x0: 248, y0: 68, x1: 1104, y1: 780 };
const roomLevel = (() => {
  const v = visible(roomAt(roomParamForScale(roomIn0)), ROOM.O), m = 4;
  const x0 = Math.max(FRAME.x0, Math.floor(v.x0 - m)), y0 = Math.max(FRAME.y0, Math.floor(v.y0 - m)), x1 = Math.min(FRAME.x1, Math.ceil(v.x1 + m)), y1 = Math.min(FRAME.y1, Math.ceil(v.y1 + m));
  return { zoom: 14, region: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, cap: ROOMCAP };
})();
{
  const tA = roomParamForScale(roomIn0), A = roomAt(tA), B = roomAt(1);
  const bz = sub(ROOM.B, tA, 1);
  const tr = (st, c) => `translate(${f(st.tx + c[0])}px,${f(st.ty + c[1])}px) scale(${f(st.s / 14, 6)})`;
  const pIn1 = roomAt(roomParamForScale(roomIn1)).pct;
  css += `@keyframes zoomRoom{0%,${f(A.pct)}%{transform:${tr(A, [0, 0])};animation-timing-function:cubic-bezier(${bz.join(",")})}56%,100%{transform:${tr(B, corr)}}}\n`;
  css += `@keyframes zoomRoomFade{0%,${f(A.pct)}%{opacity:0}${f(pIn1)}%,56.2%{opacity:1}56.21%,100%{opacity:0}}\n`;
  css += `@keyframes zoomRoomShow{0%,${f(A.pct - LEAD)}%{visibility:hidden}${f(A.pct - LEAD + 0.001)}%,56.2%{visibility:visible}56.201%,100%{visibility:hidden}}\n`;
  css += `.zoom-room{animation:zoomRoom linear both,zoomRoomFade linear both,zoomRoomShow linear both;animation-timeline:--story,--story,--story;animation-range:contain 0% contain 46.3636%,contain 0% contain 46.3636%,contain 0% contain 46.3636%}\n`;
  const { x, y, w, h } = roomLevel.region;
  console.log(`room: zoom 14 region ${x},${y} ${w}×${h} → ${(w * h * 196 / 1e6).toFixed(1)} Mpx at 1x; fades in ${f(A.pct)}% → ${f(pIn1)}%`);
}
const shot = fs.readFileSync(`${SITE}/app/shot.css`, "utf8");
const BEGIN = "/* ---- zoom-out overlays (generated) ---- */", END = "/* ---- end zoom-out overlays ---- */";
const block = `${BEGIN}\n/* Written by scripts/zoom-overlays/generate.mjs (see ZoomOverlays.tsx); don't edit by hand. */\n${css}${END}`;
const next = shot.includes(BEGIN) ? shot.replace(new RegExp(BEGIN.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&") + "[\\s\\S]*?" + END.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")), block) : shot.trimEnd() + "\n\n" + block + "\n";
fs.writeFileSync(`${SITE}/app/shot.css`, next);
fs.writeFileSync(`${SITE}/lib/zoom-overlays.ts`, `// Written by scripts/zoom-overlays/generate.mjs (see ZoomOverlays.tsx); don't edit by hand.\nexport const RESUME_LEVELS = ${JSON.stringify(levels.map(({ zoom, region }) => ({ zoom, region })), null, 2)} as const;\nexport const ROOM_LEVEL = ${JSON.stringify(roomLevel, null, 2)} as const;\n`);
for (const L of levels) console.log(`zoom ${L.zoom}  region ${L.region.w}×${L.region.h} → ${Math.round(L.region.w * L.zoom)}×${Math.round(L.region.h * L.zoom)} px (${(L.region.w * L.region.h * L.zoom ** 2 / 1e6).toFixed(1)} Mpx at 1x)  shown ${L.zoom}→${L.fadeTo}×`);
console.log(css);
