import React, { useState } from 'react';
import { Plus, Clock, Ruler, FileCheck2, ChevronRight } from 'lucide-react';
import { useStore, statusOf, tplOf, ago, PACKAGES } from '../store';
import { FloorPlanSvg } from '../FloorPlan';
import { areas, fmtArea } from '../plans';
import { StatusBadge } from './common';
import { go } from '../App';

export default function Dashboard() {
  const { state, now } = useStore();
  const [f, setF] = useState('all');
  const props = state.properties.map((p) => ({ ...p, st: statusOf(p, now) }));
  const sc = props.filter((p) => p.st === 'scanning').length, pr = props.filter((p) => p.st === 'processing').length, rd = props.filter((p) => p.st === 'ready').length;
  const list = props.filter((p) => f === 'all' || (f === 'scanning' ? p.st === 'scanning' || p.st === 'ordered' : p.st === f));
  const theme = state.settings.theme;
  return (
    <div className="page">
      <div className="page-head">
        <div><h1>Properties</h1><p className="muted">Hi Luis — {rd} floor plans ready, {pr} processing.</p></div>
        <a className="btn primary" href="#/scan"><Plus size={18} /> New scan</a>
      </div>
      <div className="stats">
        <div className="stat"><FileCheck2 size={18} /><b>{props.length}</b><span>Properties (demo)</span></div>
        <div className="stat"><Clock size={18} /><b>~9 h</b><span>Avg. turnaround</span></div>
        <div className="stat"><Ruler size={18} /><b>~5 min</b><span>Avg. scan time</span></div>
      </div>
      <div className="chips">
        {[['all', 'All', props.length], ['scanning', 'Scanning', sc + props.filter((p) => p.st === 'ordered').length], ['processing', 'Processing', pr], ['ready', 'Ready', rd]].map(([k, l, n]) => (
          <button key={k} className={'chip' + (f === k ? ' on' : '')} onClick={() => setF(k)}>{l} <i>{n}</i></button>))}
      </div>
      <div className="cards">
        {list.map((p) => {
          const tpl = tplOf(p); const a = areas(tpl);
          const href = p.st === 'scanning' ? `#/scan/${p.id}` : p.st === 'ordered' ? `#/order/${p.id}` : `#/property/${p.id}`;
          return (
            <a key={p.id} className="card prop" href={href}>
              <div className="thumb"><div className={'thumb-in' + (p.st === 'ready' ? '' : ' dim')}><FloorPlanSvg tpl={tpl} o={{ mini: true, theme, showDims: false }} /></div>
                {p.st === 'processing' && <div className="thumb-ov"><span className="spinner" />Building floor plan…</div>}
                {p.st === 'scanning' && <div className="thumb-ov amber">Scan {p.scanDone || 0} of {tpl.floors.flatMap((x) => x.rooms).length} rooms · tap to resume</div>}
              </div>
              <div className="card-body">
                <div className="row between"><StatusBadge status={p.st} /><small className="muted">{ago(p.created, now)}</small></div>
                <h3>{p.address}</h3><p className="muted">{p.city}</p>
                <div className="meta"><span>{tpl.beds} bd</span><span>{tpl.baths} ba</span><span>{p.st === 'ready' ? fmtArea(a.living, state.settings.units) : '— sq ft'}</span>{p.pkg && <span className="tag">{PACKAGES[p.pkg].name}</span>}<ChevronRight size={16} className="go" /></div>
              </div>
            </a>
          );
        })}
        {!list.length && <div className="empty">Nothing here yet.</div>}
      </div>
      <p className="fine">Addresses and plans are fictional demo data.</p>
    </div>
  );
}
