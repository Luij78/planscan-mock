import React, { useRef } from 'react';
import { Upload, RotateCcw, Users, Plug, Palette, UserRound } from 'lucide-react';
import { useStore } from '../store';
import { THEMES, FloorPlanSvg } from '../FloorPlan';
import { TEMPLATES } from '../plans';

const Field = ({ label, children }) => (<label className="field"><span>{label}</span>{children}</label>);

export default function Settings() {
  const { state, dispatch } = useStore();
  const s = state.settings; const b = s.brand;
  const file = useRef();
  const set = (patch) => dispatch({ type: 'settings', patch });
  const br = (patch) => dispatch({ type: 'brand', patch });
  const upload = (e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => br({ logo: r.result }); r.readAsDataURL(f); };
  const INT = [['realtor', 'Realtor.com', 'Auto-show tours on matched on-market listings'], ['redfin', 'Redfin', 'Auto-show tours on matched on-market listings'], ['zillow', 'Zillow', 'Paste hosted-tour link into listing'], ['mls', 'MLS export', 'Copy room data for MLS entry'], ['dropbox', 'Cloud storage', 'Auto-save exports (demo)']];
  return (
    <div className="page">
      <h1>Settings</h1><p className="muted">Branding, defaults, team and integrations (all stored locally in this browser).</p>
      <div className="set-grid">
        <section className="card pad">
          <h3><UserRound size={18} /> Agent branding</h3>
          <div className="logo-row">
            {b.logo ? <img src={b.logo} alt="logo" /> : <div className="logo-ph" style={{ background: b.color }}>{b.name.split(/\s+/).map((x) => x[0]).slice(0, 2).join('')}</div>}
            <div><button className="btn ghost sm" onClick={() => file.current.click()}><Upload size={14} />Upload logo</button>{b.logo && <button className="btn ghost sm" onClick={() => br({ logo: null })}>Remove</button>}<input ref={file} hidden type="file" accept="image/*" onChange={upload} /></div>
          </div>
          <Field label="Agent name"><input value={b.name} onChange={(e) => br({ name: e.target.value })} /></Field>
          <Field label="Brokerage"><input value={b.brokerage} onChange={(e) => br({ brokerage: e.target.value })} /></Field>
          <Field label="Team"><input value={b.team} onChange={(e) => br({ team: e.target.value })} /></Field>
          <div className="two"><Field label="Phone"><input value={b.phone} onChange={(e) => br({ phone: e.target.value })} /></Field><Field label="Email"><input value={b.email} onChange={(e) => br({ email: e.target.value })} /></Field></div>
          <Field label="Custom disclaimer"><textarea rows="3" value={b.disclaimer} onChange={(e) => br({ disclaimer: e.target.value })} /></Field>
          <Field label="Logo-badge color"><input type="color" value={b.color} onChange={(e) => br({ color: e.target.value })} /></Field>
        </section>
        <section className="card pad">
          <h3><Palette size={18} /> Floor plan style</h3>
          <div className="theme-grid">{Object.entries(THEMES).map(([k, t]) => (<button key={k} className={'theme-card' + (s.theme === k ? ' on' : '')} onClick={() => set({ theme: k })}><div style={{ background: t.bg }}><FloorPlanSvg tpl={TEMPLATES.brickell} o={{ mini: true, theme: k }} /></div><span>{t.label}</span></button>))}</div>
          <div className="two"><Field label="Wall color (optional)"><input type="color" value={s.wallColor || '#1f2937'} onChange={(e) => set({ wallColor: e.target.value })} /></Field><Field label="Floor color (optional)"><input type="color" value={s.floorColor || '#ffffff'} onChange={(e) => set({ floorColor: e.target.value })} /></Field></div>
          <button className="btn ghost sm" onClick={() => set({ wallColor: '', floorColor: '' })}>Reset colors</button>
          <Field label="Units"><div className="seg"><button className={s.units === 'ft' ? 'on' : ''} onClick={() => set({ units: 'ft' })}>Feet / sq ft</button><button className={s.units === 'm' ? 'on' : ''} onClick={() => set({ units: 'm' })}>Meters / m²</button></div></Field>
          <label className="switch"><input type="checkbox" checked={s.brandingDefault} onChange={(e) => set({ brandingDefault: e.target.checked })} /><i /> Show my branding on new plans by default</label>
        </section>
        <section className="card pad">
          <h3><Plug size={18} /> Integrations</h3>
          {INT.map(([k, n, d]) => (<label className="switch row-sw" key={k}><input type="checkbox" checked={!!s.integrations[k]} onChange={(e) => dispatch({ type: 'integration', patch: { [k]: e.target.checked } })} /><i /><div><b>{n}</b><small>{d}</small></div></label>))}
          <p className="fine">Toggles are cosmetic in this demo.</p>
        </section>
        <section className="card pad">
          <h3><Users size={18} /> Team / brokerage account</h3>
          {[['Luis J. Garcia', 'Owner · eXp Realty'], ['Team Admin (example)', 'Billing · True North Group'], ['Showing Assistant (example)', 'Can scan & upload']].map(([n, r]) => (<div className="member" key={n}><span className="av">{n[0]}</span><div><b>{n}</b><small>{r}</small></div></div>))}
          <button className="btn ghost sm" disabled>Invite teammate (demo)</button>
          <hr /><button className="btn ghost sm danger" onClick={() => { if (confirm('Reset all demo data and settings?')) dispatch({ type: 'reset' }); }}><RotateCcw size={14} />Reset demo data</button>
        </section>
      </div>
      <p className="fine center">PlanScan is an independent mock app inspired by the CubiCasa workflow. Not affiliated with or endorsed by CubiCasa.</p>
    </div>
  );
}
