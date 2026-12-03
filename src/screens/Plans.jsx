import React from 'react';
import { Check, Info } from 'lucide-react';
import { PACKAGES, ADDONS } from '../store';
import { money } from './common';

export function PackageCard({ p, selected, onSelect }) {
  return (
    <button className={'pkg' + (selected ? ' on' : '') + (p.tag === 'Most popular' ? ' pop' : '')} onClick={onSelect} disabled={!onSelect} style={!onSelect ? { cursor: 'default' } : undefined}>
      {p.tag && <em>{p.tag}</em>}
      <h3>{p.name}</h3><div className="price">{money(p.price)}<small>{p.price ? ' / plan' : ''}</small></div>
      <div className="tat">Delivered in ~{p.tat}</div>
      <ul>{p.features.map((f) => <li key={f}><Check size={14} />{f}</li>)}</ul>
    </button>
  );
}

export default function Plans() {
  return (
    <div className="page">
      <h1>Plans &amp; pricing</h1>
      <p className="muted">Pay per floor plan — no subscription. Example prices for this demo.</p>
      <div className="note"><Info size={16} /> Illustrative pricing modelled on the public per-scan model of tools like CubiCasa (free tier ≈ $0, 2D plus ≈ $15, 3D ≈ $65, add-ons $15–$85). Always check the real vendor for current prices.</div>
      <div className="pkgs">{Object.values(PACKAGES).map((p) => <PackageCard key={p.key} p={p} />)}</div>
      <h2>Add-ons</h2>
      <div className="addon-list">{Object.values(ADDONS).map((a) => (<div key={a.key} className="addon static"><div><b>{a.name}</b><small>{a.desc}</small></div><span>+${a.price}</span></div>))}</div>
      <p className="fine">Large homes: example surcharge of +$25 (2D) / +$35 (3D) per extra 2,500 sq ft over 5,000 sq ft. Homes over 5,000 sq ft take 3–5 days.</p>
    </div>
  );
}
