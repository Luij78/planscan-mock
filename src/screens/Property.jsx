import React, { useMemo, useState } from 'react';
import { Check, Download, Link2, Layers, Box, Square, Lock, Sparkles, ImageIcon, Copy, FileText, Camera, Sofa } from 'lucide-react';
import { useStore, statusOf, stageOf, tplOf, PACKAGES, ADDONS } from '../store';
import { FloorPlanSvg, THEMES } from '../FloorPlan';
import { areas, fmtArea, fmtDim, isLiving, roomArea, templateRooms } from '../plans';
import { exportPlan } from '../exporter';
import { StatusBadge } from './common';

const STAGES = ['Scan uploaded', 'AI is drawing walls & rooms', 'QA engineer review', 'Delivered'];

function Processing({ p, now }) {
  const st = stageOf(p, now);
  const left = Math.max(0, Math.ceil((p.readyAt - now) / 1000));
  return (
    <div className="page narrow">
      <div className="row between"><div><h1 style={{ marginBottom: 2 }}>{p.address}</h1><p className="muted">{p.city}</p></div><StatusBadge status="processing" /></div>
      <div className="card pad center">
        <div className="big-spin"><span className="spinner lg" /></div>
        <h2>Building your floor plan</h2>
        <p className="muted">{PACKAGES[p.pkg].name} · est. {p.addons.includes('rush') ? '6 hours' : PACKAGES[p.pkg].tat} in real life. <b>Demo speed: ~{left}s left.</b></p>
        <div className="bar"><i style={{ width: st.f * 100 + '%' }} /></div>
        <ol className="timeline">{STAGES.map((s, i) => (<li key={s} className={i + 1 < st.idx ? 'done' : i + 1 === st.idx ? 'cur' : ''}><span className="dot">{i + 1 < st.idx ? <Check size={12} /> : i + 1}</span>{s}</li>))}</ol>
        <p className="fine">Real services use machine vision on the scan point-cloud, then a person checks accuracy before delivery. This page flips to “Ready” automatically.</p>
      </div>
    </div>
  );
}

export default function Property({ id }) {
  const { state, dispatch, now } = useStore();
  const p = state.properties.find((x) => x.id === id);
  if (!p) return <div className="page"><p>Property not found. <a href="#/">Back</a></p></div>;
  if (statusOf(p, now) !== 'ready') return <Processing p={p} now={now} />;
  return <Viewer p={p} s={state.settings} dispatch={dispatch} />;
}

const caps = (pkg) => ({
  fixtures: pkg !== 'basic' && pkg !== 'standard', branding: pkg !== 'basic', svg: pkg !== 'basic', pdf: pkg !== 'basic',
  tour: pkg === 'pro' || pkg === 'pro3d', has3d: pkg === 'pro3d',
});

function Viewer({ p, s, dispatch }) {
  const tpl = tplOf(p);
  const cap = caps(p.pkg);
  const [tab, setTab] = useState('plan');
  const [view, setView] = useState('2d');
  const [fl, setFl] = useState(0);
  const [theme, setTheme] = useState(cap.branding ? s.theme : 'classic');
  const [units, setUnits] = useState(s.units);
  const [o, setO] = useState({ showDims: true, showFixtures: cap.fixtures, showLabels: true, showArea: false, branding: cap.branding && s.brandingDefault });
  const [sel, setSel] = useState(null);
  const [busy, setBusy] = useState('');
  const [toast, setToast] = useState('');
  const flash = (m) => { setToast(m); setTimeout(() => setToast(''), 2200); };
  const brand = { ...s.brand };
  const a = areas(tpl);
  const rooms = templateRooms(tpl);
  const planProps = { tpl, floorIndex: fl, o: { theme, units, view, ...o, brand, wallColor: s.wallColor || undefined, floorColor: s.floorColor || undefined } };
  const selRoom = rooms.find((r) => r.id === sel && r.floor === fl);
  const base = `${p.address.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase()}-${tpl.floors.length > 1 ? 'floor' + (fl + 1) + '-' : ''}${view}`;
  const doExport = async (k) => { setBusy(k); try { await exportPlan(k, planProps, base); flash(k.toUpperCase() + ' downloaded'); } catch (e) { flash('Export failed: ' + e.message); } setBusy(''); };
  const hasGla = p.addons.includes('gla');
  const Tog = ({ k, label, lock }) => (<button className={'chip' + (o[k] ? ' on' : '')} onClick={() => (lock ? flash('Not in your package (' + PACKAGES[p.pkg].name + ') — upgrade to unlock') : setO({ ...o, [k]: !o[k] }))}>{lock && <Lock size={12} />}{label}</button>);
  const mls = useMemo(() => `${p.address}, ${p.city}\n${tpl.beds} bed / ${tpl.baths} bath · ${tpl.label}\nTotal living area: ${fmtArea(a.living, 'ft')}${a.other ? ` (+ ${fmtArea(a.other, 'ft')} garage/outdoor)` : ''}\nRooms:\n` + rooms.map((r) => `- ${r.name}: ${fmtDim(r, 'ft')}${isLiving(r) ? '' : ' (non-living)'}`).join('\n') + '\n(Demo data — PlanScan mock)', [p, tpl]); // eslint-disable-line
  const copy = (txt, msg) => { navigator.clipboard?.writeText(txt).then(() => flash(msg), () => flash('Copy blocked by browser')); };

  return (
    <div className="page wide">
      <div className="row between wrap"><div><h1 style={{ marginBottom: 2 }}>{p.address}</h1><p className="muted">{p.city} · {tpl.label} · <b>{PACKAGES[p.pkg].name}</b>{p.addons.map((k) => <span className="tag" key={k} style={{ marginLeft: 6 }}>{ADDONS[k].name}</span>)}</p></div><StatusBadge status="ready" /></div>
      <div className="tabs">{[['plan', 'Floor plan', Layers], ['area', 'Area / GLA', Square], ['report', 'Home report', FileText], ['tour', 'Interactive tour', Camera]].map(([k, l, I]) => (<button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}><I size={16} />{l}</button>))}</div>

      <div className="viewer">
        <section className="stage">
          <div className="toolbar">
            <div className="seg">
              <button className={view === '2d' ? 'on' : ''} onClick={() => setView('2d')}><Square size={14} />2D</button>
              <button className={view === '3d' ? 'on' : ''} onClick={() => setView('3d')}><Box size={14} />3D{!cap.has3d && <em>preview</em>}</button>
            </div>
            {tpl.floors.length > 1 && <div className="seg">{tpl.floors.map((f, i) => (<button key={f.name} className={fl === i ? 'on' : ''} onClick={() => { setFl(i); setSel(null); }}>{f.name}</button>))}</div>}
            <div className="seg"><button className={units === 'ft' ? 'on' : ''} onClick={() => setUnits('ft')}>ft</button><button className={units === 'm' ? 'on' : ''} onClick={() => setUnits('m')}>m</button></div>
          </div>
          <div className="canvas-wrap" style={{ background: THEMES[theme].bg }}>
            <FloorPlanSvg {...planProps} o={{ ...planProps.o, selected: sel, onSelect: (id) => setSel(sel === id ? null : id), pins: tab === 'tour' && cap.tour }} />
            {view === '3d' && !cap.has3d && <div className="wm">3D PREVIEW · upgrade to Pro 3D</div>}
          </div>
          <div className="chips small wrapchips">
            <Tog k="showDims" label="Dimensions" /><Tog k="showLabels" label="Room names" /><Tog k="showArea" label="Room areas" /><Tog k="showFixtures" label="Fixtures" lock={!cap.fixtures} /><Tog k="branding" label="My branding" lock={!cap.branding} />
          </div>
          <div className="chips small wrapchips">
            {Object.entries(THEMES).map(([k, t]) => (<button key={k} className={'chip theme' + (theme === k ? ' on' : '')} onClick={() => (cap.branding || k === 'classic' ? setTheme(k) : flash('Custom styling needs Standard or higher'))}><i style={{ background: t.bg, borderColor: t.wall }} />{t.label}</button>))}
          </div>
        </section>

        <aside className="panel">
          {tab === 'plan' && (<>
            <div className="area-hero"><small>Total living area</small><b>{fmtArea(a.living, units)}</b>{a.other > 0 && <span>+ {fmtArea(a.other, units)} garage / outdoor</span>}</div>
            {selRoom ? (<div className="selroom"><h4>{selRoom.name}</h4><div className="kv"><span>Dimensions</span><b>{fmtDim(selRoom, units)}</b></div><div className="kv"><span>Area</span><b>{fmtArea(roomArea(selRoom), units)}</b></div><div className="kv"><span>Counts in living area</span><b>{isLiving(selRoom) ? 'Yes' : 'No'}</b></div><button className="btn ghost sm" onClick={() => setSel(null)}>Clear selection</button></div>)
              : <p className="fine">Tap a room on the plan to see its dimensions.</p>}
            <h4>Export</h4>
            <div className="exports">
              {[['png', 'PNG', true], ['jpg', 'JPG', true], ['svg', 'SVG', cap.svg], ['pdf', 'PDF', cap.pdf]].map(([k, l, ok]) => (<button key={k} className="btn ghost" disabled={!!busy} onClick={() => (ok ? doExport(k) : flash(l + ' export is not in the Basic package'))}>{ok ? <Download size={16} /> : <Lock size={14} />}{busy === k ? '…' : l}</button>))}
            </div>
            <p className="fine">Exports the plan exactly as shown (current floor, view, theme, branding).</p>
            <button className="btn ghost wide" onClick={() => copy(`https://planscan.example/t/${p.id}`, 'Share link copied (demo link)')}><Link2 size={16} />Copy hosted floor plan link</button>
            <button className="btn ghost wide" onClick={() => copy(mls, 'MLS summary copied')}><Copy size={16} />Copy MLS summary</button>
          </>)}
          {tab === 'area' && (<>
            <div className="area-hero"><small>Gross Living Area (demo calc)</small><b>{fmtArea(a.living, units)}</b><span>finished, above-grade living space</span></div>
            {!hasGla && <div className="upsell"><Sparkles size={18} /><div><b>GLA report add-on</b><small>Appraiser-style report: detailed plan + calculation formula (ANSI Z765 style). +$15</small></div><button className="btn primary sm" onClick={() => { dispatch({ type: 'update', id: p.id, patch: { addons: [...p.addons, 'gla'] } }); flash('GLA report added (demo, no charge)'); }}>Add</button></div>}
            <table className="tbl"><thead><tr><th>Level / room</th><th>Size</th><th>Area</th></tr></thead><tbody>
              {tpl.floors.map((f, fi) => (<React.Fragment key={f.name}>{tpl.floors.length > 1 && <tr className="grp"><td colSpan="3">{f.name}</td></tr>}
                {f.rooms.map((r) => (<tr key={r.id} className={isLiving(r) ? '' : 'nl'}><td>{r.name}{!isLiving(r) && <small> · not GLA</small>}</td><td>{fmtDim(r, units)}</td><td>{fmtArea(roomArea(r), units)}</td></tr>))}</React.Fragment>))}
            </tbody><tfoot><tr><td colSpan="2">Living area (GLA)</td><td>{fmtArea(a.living, units)}</td></tr>{a.other > 0 && <tr><td colSpan="2">Garage / outdoor</td><td>{fmtArea(a.other, units)}</td></tr>}</tfoot></table>
            <p className="fine"><b>Formula:</b> {tpl.floors.map((f, i) => `${fmtArea(a.perFloor[i].living, units)}`).join(' + ')} = {fmtArea(a.living, units)}. Demo calculation only — not an appraisal.</p>
          </>)}
          {tab === 'report' && (<>
            <h4>Home report</h4>
            <div className="kv"><span>Type</span><b>{tpl.label}</b></div><div className="kv"><span>Bedrooms</span><b>{tpl.beds}{tpl.extra ? ' ' + tpl.extra : ''}</b></div><div className="kv"><span>Bathrooms</span><b>{tpl.baths}</b></div>
            <div className="kv"><span>Levels</span><b>{tpl.floors.length}</b></div><div className="kv"><span>Living area</span><b>{fmtArea(a.living, units)}</b></div><div className="kv"><span>Garage / outdoor</span><b>{a.other ? fmtArea(a.other, units) : 'None'}</b></div>
            {!cap.tour && <div className="upsell"><Lock size={16} /><div><b>Pro feature</b><small>Full home report is part of Pro / Pro 3D. Showing a preview.</small></div></div>}
            <table className="tbl"><thead><tr><th>Room</th><th>Dimensions</th></tr></thead><tbody>{rooms.map((r) => (<tr key={r.floor + r.id}><td>{r.name}</td><td>{fmtDim(r, units)}</td></tr>))}</tbody></table>
            <button className="btn primary wide" onClick={() => copy(mls, 'MLS summary copied')}><Copy size={16} />Copy for MLS entry</button>
          </>)}
          {tab === 'tour' && (<>
            <h4>Interactive tour</h4>
            {!cap.tour ? (<div className="upsell"><Lock size={16} /><div><b>Pro feature</b><small>Tours link listing photos to rooms on the plan. Available with Pro and Pro 3D.</small></div></div>) : (<>
              <p className="fine">Tap a room pin on the plan to “look inside”. In a real tour your uploaded listing photos are placed automatically (1–3 per room). Placeholders shown here.</p>
              {selRoom ? <RoomPhoto room={selRoom} /> : <div className="photo empty"><ImageIcon size={28} />Select a room pin</div>}
              <div className="share-box"><b>Share</b><small>Realtor.com and Redfin can auto-display tours for matched on-market listings; Zillow takes a pasted link. (Demo — nothing is published.)</small>
                <button className="btn ghost wide" onClick={() => copy(`https://planscan.example/t/${p.id}`, 'Tour link copied (demo link)')}><Link2 size={16} />Copy tour link</button></div></>)}
          </>)}
        </aside>
      </div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function RoomPhoto({ room }) {
  const hue = { bed: 28, bath: 195, kitchen: 160, living: 45, family: 45, dining: 20, garage: 220, outdoor: 120 }[room.type] || 200;
  return (
    <div className="photo" style={{ background: `linear-gradient(160deg, hsl(${hue} 60% 78%), hsl(${hue} 45% 52%))` }}>
      <svg viewBox="0 0 120 70" width="100%"><polygon points="0,70 25,38 95,38 120,70" fill="rgba(255,255,255,.25)" /><polygon points="0,0 25,10 25,38 0,70" fill="rgba(0,0,0,.12)" /><polygon points="120,0 95,10 95,38 120,70" fill="rgba(0,0,0,.18)" /><rect x="25" y="10" width="70" height="28" fill="rgba(255,255,255,.18)" /></svg>
      <div className="cap"><Sofa size={14} /> {room.name} · placeholder photo</div>
    </div>
  );
}
