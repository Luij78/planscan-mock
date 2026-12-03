import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapPin, Home, Building2, Building, Play, Pause, SkipForward, Camera, CameraOff, Check, UploadCloud, ArrowRight, Lightbulb, X } from 'lucide-react';
import { TEMPLATES, templateRooms } from '../plans';
import { FloorPlanSvg } from '../FloorPlan';
import { useStore, newId } from '../store';
import { go } from '../App';

const SUGGEST = [
  ['1850 Sawgrass Trail', 'Weston, FL 33326'], ['902 Orange Blossom Way', 'Clermont, FL 34711'], ['41 Mangrove Cove', 'Naples, FL 34102'],
  ['3300 Bayshore Blvd #8B', 'Tampa, FL 33629'], ['615 Seabreeze Ave', 'Jacksonville Beach, FL 32250'],
];
const TYPES = [
  { k: 'palmetto', label: 'House', icon: Home, sub: '3 bd · 2 ba · 1 floor' },
  { k: 'coral', label: 'Townhome', icon: Building2, sub: '2 bd · 2.5 ba · 2 floors' },
  { k: 'brickell', label: 'Condo', icon: Building, sub: '2 bd · 2 ba · 1 floor' },
];
const ROOM_SECONDS = 2.6;

export default function NewScan({ resumeId }) {
  const { state, dispatch } = useStore();
  const existing = resumeId ? state.properties.find((p) => p.id === resumeId) : null;
  const [step, setStep] = useState(existing ? 'scan' : 'address');
  const [addr, setAddr] = useState(existing?.address || '');
  const [city, setCity] = useState(existing?.city || '');
  const [type, setType] = useState(existing?.tpl || 'palmetto');
  const [pid] = useState(existing?.id || newId());

  if (step === 'address') {
    const matches = addr.length > 1 && !city ? SUGGEST.filter((s) => s[0].toLowerCase().includes(addr.toLowerCase())) : [];
    const ok = addr.trim().length > 3;
    return (
      <div className="page narrow">
        <h1>New scan</h1><p className="muted">Step 1 of 3 · Property details</p>
        <div className="steps"><i className="on" /><i /><i /></div>
        <label className="field"><span>Property address</span>
          <div className="input-ic"><MapPin size={18} /><input value={addr} placeholder="Start typing an address…" onChange={(e) => { setAddr(e.target.value); setCity(''); }} /></div>
        </label>
        {matches.length > 0 && <div className="suggest">{matches.map((s) => (<button key={s[0]} onClick={() => { setAddr(s[0]); setCity(s[1]); }}><MapPin size={14} />{s[0]}<small>{s[1]}</small></button>))}</div>}
        {!matches.length && addr.length <= 1 && <div className="chips small">{SUGGEST.slice(0, 3).map((s) => (<button key={s[0]} className="chip" onClick={() => { setAddr(s[0]); setCity(s[1]); }}>{s[0]}</button>))}</div>}
        <div className="field"><span>Property type</span>
          <div className="type-grid">{TYPES.map((t) => (<button key={t.k} className={'type' + (type === t.k ? ' on' : '')} onClick={() => setType(t.k)}><t.icon size={22} /><b>{t.label}</b><small>{t.sub}</small></button>))}</div>
        </div>
        <p className="fine">In a real app the plan comes from your actual walk-through. In this demo each type produces a different example layout.</p>
        <button className="btn primary wide" disabled={!ok} onClick={() => {
          dispatch({ type: 'add', p: { id: pid, address: addr.trim(), city: city || 'Florida (demo)', tpl: type, status: 'scanning', pkg: null, addons: [], created: Date.now(), scanDone: 0 } });
          setStep('scan');
        }}>Continue to scan <ArrowRight size={18} /></button>
      </div>
    );
  }
  return <ScanSession pid={pid} tplKey={type} addr={addr} />;
}

function ScanSession({ pid, tplKey, addr }) {
  const { state, dispatch } = useStore();
  const prop = state.properties.find((p) => p.id === pid);
  const tplK = prop?.tpl || tplKey;
  const tpl = TEMPLATES[tplK];
  const rooms = useMemo(() => templateRooms(tpl), [tpl]);
  const startIdx = Math.min(prop?.scanDone || 0, rooms.length);
  const [idx, setIdx] = useState(startIdx);
  const [t, setT] = useState(0);
  const [running, setRunning] = useState(false);
  const [tips, setTips] = useState(startIdx === 0);
  const [cam, setCam] = useState(false);
  const [camErr, setCamErr] = useState('');
  const [upload, setUpload] = useState(0);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const done = idx >= rooms.length;

  useEffect(() => {
    if (!running || done) return undefined;
    const i = setInterval(() => setT((v) => {
      const nv = v + 0.1 / ROOM_SECONDS;
      if (nv >= 1) { setIdx((x) => x + 1); return 0; }
      return nv;
    }), 100);
    return () => clearInterval(i);
  }, [running, done]);
  useEffect(() => { dispatch({ type: 'update', id: pid, patch: { scanDone: idx } }); }, [idx]); // eslint-disable-line
  useEffect(() => { if (done) { setRunning(false); } }, [done]);
  useEffect(() => {
    if (!done) return undefined;
    const i = setInterval(() => setUpload((u) => Math.min(100, u + 4)), 120);
    return () => clearInterval(i);
  }, [done]);
  useEffect(() => () => streamRef.current?.getTracks().forEach((x) => x.stop()), []);

  async function toggleCam() {
    if (cam) { streamRef.current?.getTracks().forEach((x) => x.stop()); streamRef.current = null; setCam(false); return; }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      streamRef.current = s; setCam(true); setCamErr('');
      setTimeout(() => { if (videoRef.current) { videoRef.current.srcObject = s; videoRef.current.play().catch(() => {}); } }, 50);
    } catch (e) { setCamErr('Camera unavailable here — using the simulated feed.'); }
  }

  const cur = rooms[Math.min(idx, rooms.length - 1)];
  const doneIds = rooms.slice(0, idx).filter((r) => r.floor === cur.floor).map((r) => r.id);
  const visible = done ? tpl.floors[cur.floor].rooms.map((r) => r.id) : [...doneIds, ...(t > 0.35 ? [cur.id] : [])];
  const overall = ((idx + t) / rooms.length) * 100;
  const dots = useMemo(() => Array.from({ length: 90 }, (_, i) => ({ x: 6 + ((i * 53) % 88), y: 14 + ((i * 37) % 62), d: (i % 9) / 3 })), []);
  const nDots = Math.round(90 * (done ? 1 : t * 0.9 + 0.1));

  if (!prop) return <div className="page"><p>Scan not found.</p></div>;
  return (
    <div className="page scan-page">
      <div className="row between"><div><h1 style={{ marginBottom: 2 }}>{done ? 'Scan complete' : 'Scanning'}</h1><p className="muted">{prop.address} · Step 2 of 3</p></div>
        <a className="btn ghost sm" href="#/">Save & exit</a></div>
      <div className="steps"><i className="on" /><i className="on" /><i /></div>
      <div className="scan-grid">
        <div className="viewfinder">
          {cam && <video ref={videoRef} playsInline muted className="cam" />}
          {!cam && <div className="feed" style={{ '--shift': `${Math.sin((idx + t) * 1.7) * 10}px` }}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="persp">
              <polygon points="0,0 22,24 22,70 0,100" /><polygon points="100,0 78,24 78,70 100,100" /><polygon points="22,24 78,24 78,70 22,70" /><polygon points="0,100 22,70 78,70 100,100" />
              <polygon points="0,0 22,24 78,24 100,0" />
            </svg>
          </div>}
          <div className="cloud">{dots.slice(0, nDots).map((d, i) => (<b key={i} style={{ left: d.x + '%', top: d.y + '%', animationDelay: d.d + 's' }} />))}</div>
          {running && <div className="sweep" />}
          <div className="reticle"><i /><i /><i /><i /></div>
          <div className="hud top"><span className="rec">{running ? '● REC' : done ? '✓ DONE' : '❚❚ PAUSED'}</span><span>{done ? rooms.length : Math.min(idx + 1, rooms.length)}/{rooms.length} rooms</span></div>
          <div className="hud mid">{done ? 'All rooms captured' : running ? `Capturing ${cur.name}…` : `Ready: ${cur.name}`}</div>
          <div className="hud sim">Simulated capture · demo</div>
          <div className="minimap"><FloorPlanSvg tpl={tpl} floorIndex={cur.floor} visibleIds={visible} o={{ mini: true, theme: 'blueprint', showDims: false }} /></div>
          {tips && !done && (
            <div className="tips"><button className="x" onClick={() => setTips(false)}><X size={16} /></button><Lightbulb size={20} /><h3>Scanning tips</h3>
              <ul><li>Hold the phone at chest height, camera pointing forward.</li><li>Open doors &amp; turn on lights first.</li><li>Walk each room, keep walls and floor edges in view.</li><li>About 15–20 seconds per room.</li></ul>
              <button className="btn primary" onClick={() => { setTips(false); setRunning(true); }}>Got it, start scan</button></div>)}
        </div>
        <div className="scan-side">
          <div className="progress-card">
            <div className="row between"><b>{done ? 'Captured' : 'Overall progress'}</b><span>{Math.round(done ? 100 : overall)}%</span></div>
            <div className="bar"><i style={{ width: (done ? 100 : overall) + '%' }} /></div>
            {!done && (<div className="ctrls">
              <button className="btn primary" onClick={() => setRunning((r) => !r)}>{running ? <><Pause size={18} />Pause</> : <><Play size={18} />{idx || t ? 'Resume' : 'Start'}</>}</button>
              <button className="btn ghost" onClick={() => { setIdx((x) => x + 1); setT(0); }}><SkipForward size={18} />Next room</button>
              <button className="btn ghost" onClick={toggleCam}>{cam ? <CameraOff size={18} /> : <Camera size={18} />}{cam ? 'Camera off' : 'Use camera'}</button>
            </div>)}
            {camErr && <p className="fine">{camErr}</p>}
            {cam && <p className="fine">Your camera stays on this device — nothing is recorded or uploaded.</p>}
          </div>
          <ul className="roomlist">
            {rooms.map((r, i) => (<li key={r.floor + r.id} className={i < idx ? 'done' : i === idx && !done ? 'cur' : ''}>
              <span className="dot">{i < idx ? <Check size={12} /> : i + 1}</span><span>{r.name}{tpl.floors.length > 1 && <small> · {tpl.floors[r.floor].name}</small>}</span>
              {i === idx && !done && <div className="mini-bar"><i style={{ width: t * 100 + '%' }} /></div>}
            </li>))}
          </ul>
          {done && (
            <div className="upload-card"><div className="row"><UploadCloud size={20} /><b>{upload < 100 ? 'Uploading scan…' : 'Scan uploaded'}</b><span style={{ marginLeft: 'auto' }}>{upload}%</span></div>
              <div className="bar"><i style={{ width: upload + '%' }} /></div>
              <button className="btn primary wide" disabled={upload < 100} onClick={() => { dispatch({ type: 'update', id: pid, patch: { status: 'ordered', scanDone: rooms.length } }); go('/order/' + pid); }}>Choose a package <ArrowRight size={18} /></button>
            </div>)}
        </div>
      </div>
    </div>
  );
}
