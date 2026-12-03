import React from 'react';
import { floorBounds, isLiving, roomArea, fmtDim, fmtArea, areas } from './plans';

export const THEMES = {
  classic: { label: 'Classic', bg: '#ffffff', wall: '#1f2937', floor: '#ffffff', wet: '#ffffff', out: '#f3f4f6', text: '#111827', sub: '#4b5563', fix: '#6b7280', fixFill: '#ffffff', gap: '#ffffff', win: '#60a5fa', f3: ['#e5e7eb', '#cfd4dc', '#9ca3af'] },
  warm: { label: 'Warm Wood', bg: '#fbf7f0', wall: '#3f2d20', floor: '#ecd9b8', wet: '#dfe9ee', out: '#d9e4cf', text: '#3f2d20', sub: '#7a624d', fix: '#7a624d', fixFill: '#fffaf0', gap: '#fbf7f0', win: '#5aa4c8', f3: ['#efe3cf', '#d9c8aa', '#a98d68'] },
  teal: { label: 'Fresh Teal', bg: '#f4fbfa', wall: '#0f3d3a', floor: '#e3f5f2', wet: '#c9e7ee', out: '#e6efe0', text: '#0f3d3a', sub: '#2f6b66', fix: '#2f6b66', fixFill: '#ffffff', gap: '#f4fbfa', win: '#38bdf8', f3: ['#d7efec', '#b5dcd7', '#5aa8a1'] },
  blueprint: { label: 'Blueprint', bg: '#0b3a66', wall: '#e8f1fb', floor: '#0d4478', wet: '#0f4e8a', out: '#0b3a66', text: '#e8f1fb', sub: '#a9c8e6', fix: '#9cc3e8', fixFill: 'none', gap: '#0b3a66', win: '#ffd166', f3: ['#145a9a', '#0e4a82', '#082c4e'] },
};
const S = 10; // px per foot (2D)
const FONT = 'Inter, "Helvetica Neue", Arial, sans-serif';

const fillFor = (t, r, floorColor) => {
  if (['garage', 'outdoor'].includes(r.type)) return t.out;
  if (['bath', 'powder', 'laundry', 'kitchen'].includes(r.type)) return t.wet;
  if (floorColor) return floorColor;
  return t.floor;
};

function wallEdges(rooms) {
  const inside = (px, py, self) => rooms.some((o) => o !== self && px > o.x && px < o.x + o.w && py > o.y && py < o.y + o.h);
  const out = [];
  rooms.forEach((r) => {
    const e = [
      ['n', r.x, r.y, r.x + r.w, r.y, (r.x + r.x + r.w) / 2, r.y - 0.15],
      ['s', r.x, r.y + r.h, r.x + r.w, r.y + r.h, (r.x + r.x + r.w) / 2, r.y + r.h + 0.15],
      ['w', r.x, r.y, r.x, r.y + r.h, r.x - 0.15, (r.y + r.y + r.h) / 2],
      ['e', r.x + r.w, r.y, r.x + r.w, r.y + r.h, r.x + r.w + 0.15, (r.y + r.y + r.h) / 2],
    ];
    e.forEach(([side, x1, y1, x2, y2, px, py]) => out.push({ side, x1, y1, x2, y2, ext: !inside(px, py, r), room: r }));
  });
  return out;
}

const iso = (x, y, z, s) => [(x - y) * 0.866 * s, (x + y) * 0.5 * s - z * s];
const pts = (arr) => arr.map((p) => p.join(',')).join(' ');
const shade = (hex, f) => {
  if (!hex.startsWith('#') || hex.length !== 7) return hex;
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};
const FIX_H = { bed: 2.2, sofa: 2.6, tub: 1.8, toilet: 1.5, sink: 3, counter: 3, island: 3, table: 2.6, washer: 3, car: 4, stairs: 1.2 };

function Fixture2D({ f, t }) {
  const [k, x, y, w, h] = f;
  const X = x * S, Y = y * S, W = w * S, H = h * S;
  const common = { stroke: t.fix, strokeWidth: 1.2, fill: t.fixFill };
  switch (k) {
    case 'bed': return (<g><rect x={X} y={Y} width={W} height={H} rx="3" {...common} /><rect x={X + W * 0.08} y={Y + 4} width={W * 0.38} height={H * 0.17} rx="3" {...common} /><rect x={X + W * 0.54} y={Y + 4} width={W * 0.38} height={H * 0.17} rx="3" {...common} /><line x1={X} y1={Y + H * 0.38} x2={X + W} y2={Y + H * 0.38} stroke={t.fix} strokeWidth="1" /></g>);
    case 'tub': return (<g><rect x={X} y={Y} width={W} height={H} rx="4" {...common} /><rect x={X + 4} y={Y + 4} width={W - 8} height={H - 8} rx={Math.min(W, H) / 2.4} {...common} /></g>);
    case 'toilet': return (<g><rect x={X} y={Y} width={W} height={H * 0.35} rx="2" {...common} /><ellipse cx={X + W / 2} cy={Y + H * 0.66} rx={W * 0.42} ry={H * 0.32} {...common} /></g>);
    case 'sink': return (<g><rect x={X} y={Y} width={W} height={H} rx="2" {...common} /><ellipse cx={X + W / 2} cy={Y + H / 2} rx={W * 0.3} ry={H * 0.28} {...common} /></g>);
    case 'counter': return <rect x={X} y={Y} width={W} height={H} {...common} />;
    case 'island': return (<g><rect x={X} y={Y} width={W} height={H} rx="2" {...common} /><circle cx={X + W * 0.25} cy={Y + H / 2} r={Math.min(H * 0.22, 6)} {...common} /></g>);
    case 'sofa': return (<g><rect x={X} y={Y} width={W} height={H} rx="5" {...common} /><rect x={X + 3} y={Y + 3} width={W - 6} height={H * 0.32} rx="3" {...common} /></g>);
    case 'table': return (<g><rect x={X} y={Y} width={W} height={H} rx="3" {...common} />{[0.2, 0.5, 0.8].map((p) => (<g key={p}><rect x={X + W * p - 5} y={Y - 5} width="10" height="4" rx="2" {...common} /><rect x={X + W * p - 5} y={Y + H + 1} width="10" height="4" rx="2" {...common} /></g>))}</g>);
    case 'washer': return (<g><rect x={X} y={Y} width={W} height={H} rx="2" {...common} /><circle cx={X + W / 2} cy={Y + H * 0.58} r={W * 0.3} {...common} /></g>);
    case 'car': return (<g><rect x={X} y={Y} width={W} height={H} rx={W * 0.28} {...common} /><rect x={X + W * 0.12} y={Y + H * 0.2} width={W * 0.76} height={H * 0.18} rx="4" {...common} /><rect x={X + W * 0.12} y={Y + H * 0.66} width={W * 0.76} height={H * 0.12} rx="4" {...common} /></g>);
    case 'stairs': { const n = Math.round(w / 0.9); return (<g><rect x={X} y={Y} width={W} height={H} {...common} />{Array.from({ length: n }, (_, i) => (<line key={i} x1={X + (W / n) * (i + 1)} y1={Y} x2={X + (W / n) * (i + 1)} y2={Y + H} stroke={t.fix} strokeWidth="1" />))}<path d={`M${X + 6},${Y + H / 2} L${X + W - 10},${Y + H / 2} m-5,-4 l5,4 l-5,4`} fill="none" stroke={t.fix} strokeWidth="1.2" /></g>); }
    default: return <rect x={X} y={Y} width={W} height={H} {...common} />;
  }
}

function Opening({ d, t, wallW }) {
  const [x, y, dir, len, kind = 'door', s = 1] = d;
  const X = x * S, Y = y * S, L = len * S;
  const gap = dir === 'h'
    ? <rect x={X} y={Y - wallW / 2 - 0.5} width={L} height={wallW + 1} fill={t.gap} />
    : <rect x={X - wallW / 2 - 0.5} y={Y} width={wallW + 1} height={L} fill={t.gap} />;
  if (kind === 'open') return gap;
  if (kind === 'slide') {
    return (<g>{gap}{dir === 'h'
      ? <><line x1={X} y1={Y - 2} x2={X + L * 0.55} y2={Y - 2} stroke={t.win} strokeWidth="1.6" /><line x1={X + L * 0.45} y1={Y + 2} x2={X + L} y2={Y + 2} stroke={t.win} strokeWidth="1.6" /></>
      : <><line x1={X - 2} y1={Y} x2={X - 2} y2={Y + L * 0.55} stroke={t.win} strokeWidth="1.6" /><line x1={X + 2} y1={Y + L * 0.45} x2={X + 2} y2={Y + L} stroke={t.win} strokeWidth="1.6" /></>}</g>);
  }
  if (kind === 'garage') return (<g>{gap}<line x1={X} y1={Y} x2={X + L} y2={Y} stroke={t.wall} strokeWidth="2" strokeDasharray="6 4" /></g>);
  let leaf, arc;
  if (dir === 'h') {
    leaf = [X, Y, X, Y + s * L];
    arc = `M${X + L},${Y} A${L},${L} 0 0 ${s === 1 ? 1 : 0} ${X},${Y + s * L}`;
  } else {
    leaf = [X, Y, X + s * L, Y];
    arc = `M${X},${Y + L} A${L},${L} 0 0 ${s === 1 ? 0 : 1} ${X + s * L},${Y}`;
  }
  return (<g>{gap}<line x1={leaf[0]} y1={leaf[1]} x2={leaf[2]} y2={leaf[3]} stroke={t.wall} strokeWidth="1.6" /><path d={arc} fill="none" stroke={t.fix} strokeWidth="1" strokeDasharray="3 2" /></g>);
}

function Win({ w, t, wallW }) {
  const [x, y, dir, len] = w;
  const X = x * S, Y = y * S, L = len * S;
  return dir === 'h'
    ? (<g><rect x={X} y={Y - wallW / 2 - 0.5} width={L} height={wallW + 1} fill={t.gap} /><line x1={X} y1={Y - 3} x2={X + L} y2={Y - 3} stroke={t.win} strokeWidth="1.4" /><line x1={X} y1={Y} x2={X + L} y2={Y} stroke={t.win} strokeWidth="1.4" /><line x1={X} y1={Y + 3} x2={X + L} y2={Y + 3} stroke={t.win} strokeWidth="1.4" /></g>)
    : (<g><rect x={X - wallW / 2 - 0.5} y={Y} width={wallW + 1} height={L} fill={t.gap} /><line x1={X - 3} y1={Y} x2={X - 3} y2={Y + L} stroke={t.win} strokeWidth="1.4" /><line x1={X} y1={Y} x2={X} y2={Y + L} stroke={t.win} strokeWidth="1.4" /><line x1={X + 3} y1={Y} x2={X + 3} y2={Y + L} stroke={t.win} strokeWidth="1.4" /></g>);
}

function labelFont(r, name) {
  const byW = (r.w * S * 0.92) / (name.length * 0.62);
  const byH = r.h * S * 0.28;
  return Math.max(6.5, Math.min(12.5, byW, byH + 4));
}

function Labels({ rooms, t, o, scale = S, project }) {
  return rooms.map((r) => {
    const halo = t.halo || t.bg;
    const c = project ? project(r.x + r.w / 2, r.y + r.h / 2, 0) : [(r.x + r.w / 2) * scale, (r.y + r.h / 2) * scale];
    const fs = labelFont(r, r.name);
    const minDim = Math.min(r.w, r.h);
    const showDims = o.showDims && minDim >= 5.5 && r.w * r.h >= 50 && r.type !== 'stairs';
    const showArea = o.showArea && minDim >= 6;
    const lines = [{ txt: r.name.toUpperCase(), fs, w: 700, col: t.text }];
    if (showDims) lines.push({ txt: fmtDim(r, o.units), fs: fs * 0.88, w: 500, col: t.sub });
    if (showArea) lines.push({ txt: fmtArea(roomArea(r), o.units), fs: fs * 0.8, w: 500, col: t.sub });
    const lh = fs * 1.25;
    const y0 = c[1] - ((lines.length - 1) * lh) / 2 + fs * 0.35;
    return (<g key={r.id}>{lines.map((l, i) => (
      <text key={i} x={c[0]} y={y0 + i * lh} textAnchor="middle" fontFamily={FONT} fontSize={l.fs} fontWeight={l.w} fill={l.col} stroke={halo} strokeWidth="3" strokeLinejoin="round" paintOrder="stroke" style={{ pointerEvents: 'none' }}>{l.txt}</text>))}</g>);
  });
}

function Footer({ W, y, o, t, tpl, floorIndex }) {
  const a = areas(tpl);
  const fl = a.perFloor[floorIndex];
  const multi = tpl.floors.length > 1;
  const b = o.brand;
  const showBrand = o.branding && b;
  const H = showBrand ? 106 : 50;
  const initials = (b?.name || 'PS').split(/\s+/).map((s) => s[0]).slice(0, 2).join('').toUpperCase();
  return (
    <g transform={`translate(0,${y})`}>
      <line x1="24" y1="0" x2={W - 24} y2="0" stroke={t.sub} strokeOpacity="0.4" />
      <text x={W / 2} y={showBrand ? 30 : 24} textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="700" fill={t.text}>
        {multi ? `${fl.name}: ${fmtArea(fl.living, o.units)}  ·  Total living area: ${fmtArea(a.living, o.units)}` : `Total living area: ${fmtArea(a.living, o.units)}`}
      </text>
      {a.other > 0 && (<text x={W / 2} y={showBrand ? 46 : 40} textAnchor="middle" fontFamily={FONT} fontSize="10.5" fill={t.sub}>{`+ ${fmtArea(a.other, o.units)} garage / outdoor (not included in living area)`}</text>)}
      {showBrand && (
        <g transform="translate(30,58)">
          {b.logo ? (<image href={b.logo} x="0" y="0" width="30" height="30" preserveAspectRatio="xMidYMid slice" />) : (<><circle cx="15" cy="15" r="15" fill={b.color || '#14b8a6'} /><text x="15" y="20" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="700" fill="#fff">{initials}</text></>)}
          <text x="40" y="13" fontFamily={FONT} fontSize="13" fontWeight="700" fill={t.text}>{b.name}</text>
          <text x="40" y="27" fontFamily={FONT} fontSize="10.5" fill={t.sub}>{[b.brokerage, b.team].filter(Boolean).join(' · ')}</text>
          <text x={W - 60} y="13" textAnchor="end" fontFamily={FONT} fontSize="10.5" fill={t.sub}>{b.phone}</text>
          <text x={W - 60} y="27" textAnchor="end" fontFamily={FONT} fontSize="10.5" fill={t.sub}>{b.email}</text>
        </g>
      )}
      <text x={W / 2} y={H - 8} textAnchor="middle" fontFamily={FONT} fontSize="8.5" fill={t.sub} fillOpacity="0.85">{showBrand ? (b.disclaimer || '') : 'Demo floor plan generated by PlanScan (mock). Not to scale; measurements approximate.'}</text>
    </g>
  );
}
const footerH = (o) => (o.branding && o.brand ? 106 : 50) + 10;

export function FloorPlanSvg({ tpl, floorIndex = 0, visibleIds, o: opts = {} }) {
  const o = { theme: 'classic', units: 'ft', showDims: true, showFixtures: true, showLabels: true, showArea: false, view: '2d', ...opts };
  const t = { ...(THEMES[o.theme] || THEMES.classic) };
  if (o.wallColor && o.theme !== 'blueprint') t.wall = o.wallColor;
  const floor = tpl.floors[floorIndex] || tpl.floors[0];
  const rooms = visibleIds ? floor.rooms.filter((r) => visibleIds.includes(r.id)) : floor.rooms;
  if (!rooms.length) return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" />;
  const mini = !!o.mini;
  const sel = o.selected;
  const click = o.onSelect;

  if (o.view === '3d') return <Plan3D {...{ tpl, floor, rooms, o, t, floorIndex, mini, sel, click }} />;

  const fb = floorBounds(floor.rooms); // keep stable bounds even when partially revealed
  const pad = mini ? 3 : 5;
  const minW = mini ? 0 : 560;
  const contentW = (fb.w + pad * 2) * S;
  const W = Math.max(contentW, minW);
  const ox = (W - fb.w * S) / 2 - fb.x1 * S;
  const oy = pad * S - fb.y1 * S;
  const planH = (fb.h + pad * 2) * S;
  const fH = mini ? 0 : footerH(o);
  const H = planH + fH;
  const edges = wallEdges(rooms);
  const wallInt = 4, wallExt = 7;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink" viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ maxWidth: '100%', height: 'auto', display: 'block' }}>
      <rect width={W} height={H} fill={mini ? 'transparent' : t.bg} />
      <g transform={`translate(${ox},${oy})`}>
        {rooms.map((r) => (<rect key={r.id} x={r.x * S} y={r.y * S} width={r.w * S} height={r.h * S} fill={fillFor(t, r, o.floorColor)} />))}
        {!mini && o.showFixtures && floor.fixtures.filter((f) => rooms.some((r) => f[1] >= r.x && f[2] >= r.y && f[1] < r.x + r.w && f[2] < r.y + r.h)).map((f, i) => <Fixture2D key={i} f={f} t={t} />)}
        {edges.map((e, i) => {
          const outdoor = !isLiving(e.room) && e.ext;
          return (<line key={i} x1={e.x1 * S} y1={e.y1 * S} x2={e.x2 * S} y2={e.y2 * S} stroke={t.wall} strokeWidth={outdoor ? 1.6 : e.ext ? wallExt : wallInt} strokeDasharray={outdoor ? '5 4' : undefined} strokeLinecap="square" />);
        })}
        {!mini && floor.doors.map((d, i) => <Opening key={i} d={d} t={t} wallW={wallInt} />)}
        {!mini && floor.windows.map((w, i) => <Win key={i} w={w} t={t} wallW={wallExt} />)}
        {!mini && o.showLabels && <Labels rooms={rooms} t={{ ...t, halo: o.theme === 'blueprint' ? '#0d4478' : t.bg === '#ffffff' ? '#ffffff' : t.floor }} o={o} />}
        {sel && rooms.filter((r) => r.id === sel).map((r) => (<rect key={r.id} x={r.x * S} y={r.y * S} width={r.w * S} height={r.h * S} fill="#14b8a6" fillOpacity="0.28" stroke="#0d9488" strokeWidth="3" />))}
        {o.pins && rooms.filter((r) => isLiving(r) && !['hall', 'stairs'].includes(r.type)).map((r) => (
          <g key={r.id} transform={`translate(${(r.x + r.w) * S - 16},${r.y * S + 16})`}><circle r="10" fill="#0d9488" stroke="#fff" strokeWidth="2" /><rect x="-4.5" y="-3" width="9" height="6.5" rx="1.5" fill="#fff" /><circle r="1.8" cy="0.3" fill="#0d9488" /></g>))}
        {click && rooms.map((r) => (<rect key={'c' + r.id} x={r.x * S} y={r.y * S} width={r.w * S} height={r.h * S} fill="transparent" style={{ cursor: 'pointer' }} onClick={() => click(r.id)} />))}
      </g>
      {!mini && <Footer W={W} y={planH} o={o} t={t} tpl={tpl} floorIndex={floorIndex} />}
    </svg>
  );
}

function Plan3D({ tpl, floor, rooms, o, t, floorIndex, mini, sel, click }) {
  const s = 9;
  const H = 8;
  const edges = wallEdges(rooms);
  const items = [];
  edges.forEach((e, idx) => {
    const interior = !e.ext;
    const back = e.side === 'n' || e.side === 'w';
    const h = interior ? 1.6 : back ? H : 0.5;
    if (!interior && !back) { /* low front wall */ }
    const [x1, y1, x2, y2] = [e.x1, e.y1, e.x2, e.y2];
    const quad = [iso(x1, y1, 0, s), iso(x2, y2, 0, s), iso(x2, y2, h, s), iso(x1, y1, h, s)];
    const fill = e.side === 'n' || e.side === 's' ? t.f3[0] : t.f3[1];
    items.push({ key: ((x1 + x2) / 2 + (y1 + y2) / 2) + (back ? -0.2 : 0.2), el: <polygon key={'w' + idx} points={pts(quad)} fill={interior ? shade(fill, 0.97) : fill} stroke={t.f3[2]} strokeWidth="0.8" strokeLinejoin="round" /> });
  });
  floor.fixtures.filter((f) => rooms.some((r) => f[1] >= r.x && f[2] >= r.y && f[1] < r.x + r.w && f[2] < r.y + r.h)).forEach((f, i) => {
    if (!o.showFixtures) return;
    const [k, x, y, w, h] = f;
    const z = FIX_H[k] || 2;
    const base = k === 'car' ? '#94a3b8' : k === 'bed' ? '#fef3c7' : k === 'sofa' ? '#a5b4fc' : k === 'tub' || k === 'toilet' || k === 'sink' ? '#ffffff' : '#d6c3a3';
    const top = [iso(x, y, z, s), iso(x + w, y, z, s), iso(x + w, y + h, z, s), iso(x, y + h, z, s)];
    const south = [iso(x, y + h, 0, s), iso(x + w, y + h, 0, s), iso(x + w, y + h, z, s), iso(x, y + h, z, s)];
    const east = [iso(x + w, y, 0, s), iso(x + w, y + h, 0, s), iso(x + w, y + h, z, s), iso(x + w, y, z, s)];
    items.push({ key: x + w / 2 + y + h / 2 + 0.05, el: (<g key={'f' + i} stroke="#475569" strokeWidth="0.6" strokeLinejoin="round"><polygon points={pts(south)} fill={shade(base, 0.82)} /><polygon points={pts(east)} fill={shade(base, 0.7)} /><polygon points={pts(top)} fill={base} /></g>) });
  });
  items.sort((a, b) => a.key - b.key);
  const floors = rooms.map((r) => {
    const q = [iso(r.x, r.y, 0, s), iso(r.x + r.w, r.y, 0, s), iso(r.x + r.w, r.y + r.h, 0, s), iso(r.x, r.y + r.h, 0, s)];
    return { r, q };
  });
  const all = [...floors.flatMap((f) => f.q), ...rooms.flatMap((r) => [iso(r.x, r.y, H, s), iso(r.x + r.w, r.y, H, s)])];
  const minX = Math.min(...all.map((p) => p[0])), maxX = Math.max(...all.map((p) => p[0]));
  const minY = Math.min(...all.map((p) => p[1])), maxY = Math.max(...all.map((p) => p[1]));
  const pad = mini ? 10 : 36;
  const cw = maxX - minX + pad * 2;
  const W = mini ? cw : Math.max(cw, 560);
  const planH = maxY - minY + pad * 2;
  const fH = mini ? 0 : footerH(o);
  const ox = (W - (maxX - minX)) / 2 - minX, oy = pad - minY;
  const roomsSorted = [...floors].sort((a, b) => a.r.x + a.r.y - (b.r.x + b.r.y));
  return (
    <svg xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink" viewBox={`0 0 ${W} ${planH + fH}`} width={W} height={planH + fH} style={{ maxWidth: '100%', height: 'auto', display: 'block' }}>
      <rect width={W} height={planH + fH} fill={mini ? 'transparent' : t.bg} />
      <g transform={`translate(${ox},${oy})`}>
        {roomsSorted.map(({ r, q }) => (<polygon key={r.id} points={pts(q)} fill={fillFor(t, r, o.floorColor)} stroke={t.f3[2]} strokeWidth="0.6" onClick={click ? () => click(r.id) : undefined} style={click ? { cursor: 'pointer' } : undefined} />))}
        {items.map((i) => i.el)}
        {sel && floors.filter((f) => f.r.id === sel).map(({ r, q }) => (<polygon key={r.id} points={pts(q)} fill="#14b8a6" fillOpacity="0.45" stroke="#0d9488" strokeWidth="2" />))}
        {!mini && o.showLabels && (<Labels rooms={rooms} t={{ ...t, text: o.theme === 'blueprint' ? t.text : '#0f172a' }} o={{ ...o, showDims: o.showDims }} project={(x, y, z) => iso(x, y, z, s)} />)}
      </g>
      {!mini && <Footer W={W} y={planH} o={o} t={t} tpl={tpl} floorIndex={floorIndex} />}
    </svg>
  );
}
