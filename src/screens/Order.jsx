import React, { useState } from 'react';
import { Check, Lock, Zap, Clock } from 'lucide-react';
import { PACKAGES, ADDONS, orderTotal, useStore, tplOf } from '../store';
import { FloorPlanSvg } from '../FloorPlan';
import { areas, fmtArea } from '../plans';
import { PackageCard } from './Plans';
import { money } from './common';
import { go } from '../App';

export default function Order({ id }) {
  const { state, dispatch } = useStore();
  const p = state.properties.find((x) => x.id === id);
  const [pkg, setPkg] = useState('pro');
  const [addons, setAddons] = useState([]);
  if (!p) return <div className="page"><p>Order not found. <a href="#/">Back</a></p></div>;
  const tpl = tplOf(p); const a = areas(tpl);
  const allowed = (k) => { const ad = ADDONS[k]; return !(ad.only && !ad.only.includes(pkg)) && !(ad.not && ad.not.includes(pkg)); };
  const sel = addons.filter(allowed);
  const total = orderTotal(pkg, sel);
  const rush = sel.includes('rush');
  const tatMs = rush ? 12000 : PACKAGES[pkg].tatMs;
  const place = () => {
    const t = Date.now();
    dispatch({ type: 'update', id: p.id, patch: { status: 'processing', pkg, addons: sel, orderedAt: t, readyAt: t + tatMs } });
    go('/property/' + p.id);
  };
  return (
    <div className="page">
      <h1>Choose your package</h1><p className="muted">Step 3 of 3 · {p.address}, {p.city}</p>
      <div className="steps"><i className="on" /><i className="on" /><i className="on" /></div>
      <div className="order-grid">
        <div>
          <div className="pkgs">{Object.values(PACKAGES).map((x) => <PackageCard key={x.key} p={x} selected={pkg === x.key} onSelect={() => setPkg(x.key)} />)}</div>
          <h2>Add-ons</h2>
          <div className="addon-list">
            {Object.values(ADDONS).map((ad) => {
              const ok = allowed(ad.key); const on = sel.includes(ad.key);
              return (<button key={ad.key} disabled={!ok} className={'addon' + (on ? ' on' : '')} onClick={() => setAddons(on ? addons.filter((k) => k !== ad.key) : [...addons, ad.key])}>
                <span className="chk">{ok ? (on ? <Check size={14} /> : null) : <Lock size={12} />}</span>
                <div><b>{ad.name}</b><small>{ok ? ad.desc : ad.only ? 'Requires Pro 3D' : 'Not available on Basic'}</small></div><span>+${ad.price}</span></button>);
            })}
          </div>
        </div>
        <aside className="summary">
          <div className="thumb-in sm"><FloorPlanSvg tpl={tpl} o={{ mini: true, theme: state.settings.theme }} /></div>
          <h3>Order summary</h3>
          <div className="line"><span>{PACKAGES[pkg].name}</span><b>{money(PACKAGES[pkg].price)}</b></div>
          {sel.map((k) => (<div className="line" key={k}><span>{ADDONS[k].name}</span><b>+${ADDONS[k].price}</b></div>))}
          <div className="line total"><span>Total <small>(example)</small></span><b>${total}</b></div>
          <div className="eta">{rush ? <Zap size={16} /> : <Clock size={16} />}<div><b>Estimated delivery: {rush ? '6 hours' : PACKAGES[pkg].tat}</b><small>Demo speed: ready in ~{Math.round(tatMs / 1000)} seconds.</small></div></div>
          <div className="line"><span>Scanned area</span><b>~{fmtArea(a.living, 'ft')}</b></div>
          <button className="btn primary wide" onClick={place}>Place order (demo)</button>
          <p className="fine">No payment is taken. This is a mock checkout.</p>
        </aside>
      </div>
    </div>
  );
}
