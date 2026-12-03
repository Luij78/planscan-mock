import React, { createContext, useContext, useEffect, useReducer, useState } from 'react';
import { TEMPLATES } from './plans';

export const PACKAGES = {
  basic: { key: 'basic', name: 'Basic', price: 0, tat: '24 h', tatMs: 25000, tag: 'First plan free (demo)', features: ['2D floor plan', 'Room dimensions', 'PNG + JPG export', 'PlanScan watermark/disclaimer'] },
  standard: { key: 'standard', name: 'Standard', price: 12, tat: '24 h', tatMs: 25000, tag: '', features: ['2D floor plan', 'Total area calculation', 'Custom styling + your branding', 'PNG, JPG, SVG, PDF', 'Custom disclaimer'] },
  pro: { key: 'pro', name: 'Pro', price: 18, tat: '24 h', tatMs: 25000, tag: 'Most popular', features: ['Everything in Standard', 'Fixtures (beds, tubs, appliances…)', 'Interactive tour link w/ photos', 'Home Report (MLS-ready data)', 'Snapshots report'] },
  pro3d: { key: 'pro3d', name: 'Pro 3D', price: 65, tat: '48 h', tatMs: 35000, tag: '', features: ['Everything in Pro', '3D floor plan', 'Furniture, colors & textures', 'Eligible for 3D video add-on'] },
};
export const ADDONS = {
  rush: { key: 'rush', name: '6-hour rush', price: 15, desc: 'Delivered in 6 hours instead of 24', not: [] },
  gla: { key: 'gla', name: 'GLA report', price: 15, desc: 'Gross Living Area, ANSI Z765-style calc (for appraisers)', not: [] },
  cad: { key: 'cad', name: 'CAD files', price: 35, desc: '.dwg, .dae, .obj, .fbx', not: ['basic'] },
  video: { key: 'video', name: '3D video render', price: 85, desc: '1–3 min room-by-room walkthrough (MP4)', only: ['pro3d'] },
};
export const orderTotal = (pkg, addons) => PACKAGES[pkg].price + addons.reduce((s, a) => s + ADDONS[a].price, 0);

const DAY = 86400000;
const now = () => Date.now();
const seed = () => {
  const t = now();
  return {
    v: 1,
    properties: [
      { id: 'p1', address: '1423 Palmetto Bay Dr', city: 'Orlando, FL 32837', tpl: 'palmetto', status: 'ready', pkg: 'pro', addons: ['gla'], created: t - 2 * DAY, orderedAt: t - 2 * DAY, readyAt: t - 2 * DAY + 5 * 3600e3 },
      { id: 'p2', address: '208 Coral Ridge Ct', city: 'Kissimmee, FL 34747', tpl: 'coral', status: 'ready', pkg: 'standard', addons: [], created: t - 5 * DAY, orderedAt: t - 5 * DAY, readyAt: t - 5 * DAY + 20 * 3600e3 },
      { id: 'p3', address: '1204 Brickell Bay Dr #1204', city: 'Miami, FL 33131', tpl: 'brickell', status: 'ready', pkg: 'pro3d', addons: ['video'], created: t - 8 * DAY, orderedAt: t - 8 * DAY, readyAt: t - 8 * DAY + 40 * 3600e3 },
      { id: 'p4', address: '77 Heron Point Ln', city: 'Winter Garden, FL 34787', tpl: 'palmetto', status: 'processing', pkg: 'pro', addons: ['rush'], created: t - 60000, orderedAt: t - 20000, readyAt: t + 45000 },
      { id: 'p5', address: '530 Lakeshore Blvd', city: 'Tampa, FL 33606', tpl: 'brickell', status: 'scanning', pkg: null, addons: [], created: t - 3600e3, scanDone: 4 },
    ],
    settings: {
      brand: { name: 'Luis J. Garcia', title: 'Real Estate Agent', brokerage: 'eXp Realty', team: 'True North Group', phone: '(555) 555-0123', email: 'luis@example.com', logo: null, color: '#0f766e', disclaimer: 'Floor plan for illustrative purposes only. All measurements are approximate. (Demo)' },
      theme: 'teal', units: 'ft', brandingDefault: true, wallColor: '', floorColor: '',
      integrations: { realtor: true, redfin: true, zillow: false, mls: true, dropbox: false },
    },
  };
};

const KEY = 'planscan-demo-v1';
const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.v === 1) return s; } catch (e) { /* ignore */ } return seed(); };

function reducer(s, a) {
  switch (a.type) {
    case 'add': return { ...s, properties: [a.p, ...s.properties] };
    case 'update': return { ...s, properties: s.properties.map((p) => (p.id === a.id ? { ...p, ...a.patch } : p)) };
    case 'remove': return { ...s, properties: s.properties.filter((p) => p.id !== a.id) };
    case 'settings': return { ...s, settings: { ...s.settings, ...a.patch } };
    case 'brand': return { ...s, settings: { ...s.settings, brand: { ...s.settings.brand, ...a.patch } } };
    case 'integration': return { ...s, settings: { ...s.settings, integrations: { ...s.settings.integrations, ...a.patch } } };
    case 'reset': return seed();
    default: return s;
  }
}

const Ctx = createContext(null);
export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, load);
  const [tick, setTick] = useState(now());
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* quota */ } }, [state]);
  useEffect(() => { const i = setInterval(() => setTick(now()), 1000); return () => clearInterval(i); }, []);
  return <Ctx.Provider value={{ state, dispatch, now: tick }}>{children}</Ctx.Provider>;
}
export const useStore = () => useContext(Ctx);

export const statusOf = (p, t) => (p.status === 'processing' && t >= p.readyAt ? 'ready' : p.status);
export const stageOf = (p, t) => {
  const f = Math.min(1, Math.max(0, (t - p.orderedAt) / (p.readyAt - p.orderedAt)));
  return { f, idx: f < 0.12 ? 1 : f < 0.6 ? 2 : f < 1 ? 3 : 4 };
};
export const tplOf = (p) => TEMPLATES[p.tpl];
export const ago = (ts, t) => {
  const d = t - ts;
  if (d < 90e3) return 'just now';
  if (d < 3600e3) return `${Math.round(d / 60e3)} min ago`;
  if (d < DAY) return `${Math.round(d / 3600e3)} h ago`;
  return `${Math.round(d / DAY)} d ago`;
};
export const newId = () => 'p' + Math.random().toString(36).slice(2, 8);
