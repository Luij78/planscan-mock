import React from 'react';
import { Check, Loader2, ScanLine, CircleDot } from 'lucide-react';

export const StatusBadge = ({ status, label }) => {
  const map = {
    scanning: { t: label || 'Scanning', c: 'amber', i: <ScanLine size={13} /> },
    processing: { t: 'Processing', c: 'blue', i: <Loader2 size={13} className="spin" /> },
    ready: { t: 'Ready', c: 'green', i: <Check size={13} /> },
    ordered: { t: 'Awaiting order', c: 'violet', i: <CircleDot size={13} /> },
  };
  const m = map[status] || map.ready;
  return <span className={'badge ' + m.c}>{m.i}{m.t}</span>;
};
export const money = (n) => (n === 0 ? 'Free' : `$${n}`);
