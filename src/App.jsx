import React, { useEffect, useState } from 'react';
import { LayoutGrid, ScanLine, Tag, Settings as Cog, Info } from 'lucide-react';
import Dashboard from './screens/Dashboard';
import NewScan from './screens/NewScan';
import Order from './screens/Order';
import Property from './screens/Property';
import Plans from './screens/Plans';
import Settings from './screens/Settings';

export const Logo = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="8" fill="#14b8a6" />
    <path d="M8 12V8h4M24 12V8h-4M8 20v4h4M24 20v4h-4" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    <path d="M12 16h8" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

const useHash = () => {
  const [h, setH] = useState(location.hash || '#/');
  useEffect(() => { const f = () => { setH(location.hash || '#/'); window.scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  return h.replace(/^#/, '') || '/';
};
export const go = (p) => { location.hash = p; };

const NAV = [
  { to: '/', label: 'Properties', icon: LayoutGrid, match: (p) => p === '/' || p.startsWith('/property') || p.startsWith('/order') },
  { to: '/scan', label: 'New Scan', icon: ScanLine, match: (p) => p.startsWith('/scan'), primary: true },
  { to: '/plans', label: 'Plans', icon: Tag, match: (p) => p.startsWith('/plans') },
  { to: '/settings', label: 'Settings', icon: Cog, match: (p) => p.startsWith('/settings') },
];

export default function App() {
  const path = useHash();
  const seg = path.split('/').filter(Boolean);
  let view;
  if (seg[0] === 'scan') view = <NewScan key={seg[1] || 'new'} resumeId={seg[1]} />;
  else if (seg[0] === 'order') view = <Order key={seg[1]} id={seg[1]} />;
  else if (seg[0] === 'property') view = <Property key={seg[1]} id={seg[1]} />;
  else if (seg[0] === 'plans') view = <Plans />;
  else if (seg[0] === 'settings') view = <Settings />;
  else view = <Dashboard />;
  const immersive = seg[0] === 'scan' && seg.length >= 1 && false;
  return (
    <div className="app">
      <aside className="side">
        <a href="#/" className="brand"><Logo /><div><b>PlanScan</b><small>demo mock</small></div></a>
        <nav>{NAV.map((n) => (<a key={n.to} href={'#' + n.to} className={(n.match(path) ? 'on ' : '') + (n.primary ? 'prim' : '')}><n.icon size={18} />{n.label}</a>))}</nav>
        <div className="side-foot"><Info size={14} /> Independent demo, inspired by the CubiCasa workflow. Not affiliated. All data is fictional.</div>
      </aside>
      <main className={'main' + (immersive ? ' imm' : '')}>
        <div className="demo-banner"><b>DEMO</b> Mock app with example data. Nothing is scanned, sent, or charged.</div>
        {view}
      </main>
      <nav className="tabbar">{NAV.map((n) => (<a key={n.to} href={'#' + n.to} className={(n.match(path) ? 'on ' : '') + (n.primary ? 'prim' : '')}><span><n.icon size={n.primary ? 22 : 20} /></span>{n.label}</a>))}</nav>
    </div>
  );
}
