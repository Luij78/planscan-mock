import { renderToStaticMarkup } from 'react-dom/server';
import React from 'react';
import { FloorPlanSvg } from './FloorPlan';

export const svgString = (props) => '<?xml version="1.0" encoding="UTF-8"?>\n' + renderToStaticMarkup(React.createElement(FloorPlanSvg, props));

function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

function rasterize(svg, mime, scale = 2) {
  return new Promise((resolve, reject) => {
    const m = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
    const w = Math.round(parseFloat(m[1])), h = Math.round(parseFloat(m[2]));
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = w * scale; c.height = h * scale;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob((b) => resolve({ blob: b, w: c.width, h: c.height, canvas: c }), mime, 0.92);
    };
    img.onerror = reject;
    img.src = url;
  });
}

function pdfFromJpeg(jpeg, iw, ih) {
  const enc = new TextEncoder();
  const landscape = iw > ih * 1.15;
  const PW = landscape ? 792 : 612, PH = landscape ? 612 : 792, M = 36;
  const k = Math.min((PW - 2 * M) / iw, (PH - 2 * M) / ih);
  const w = iw * k, h = ih * k, x = (PW - w) / 2, y = (PH - h) / 2;
  const content = `q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im0 Do Q`;
  const chunks = []; const offsets = []; let len = 0;
  const push = (b) => { const u = typeof b === 'string' ? enc.encode(b) : b; chunks.push(u); len += u.length; };
  push('%PDF-1.4\n');
  const obj = (n, body, stream) => { offsets[n] = len; push(`${n} 0 obj\n${body}\n`); if (stream) { push('stream\n'); push(stream); push('\nendstream\n'); } push('endobj\n'); };
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  obj(4, `<< /Type /XObject /Subtype /Image /Width ${iw} /Height ${ih} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg);
  obj(5, `<< /Length ${content.length} >>`, content);
  const xref = len;
  let t = `xref\n0 6\n0000000000 65535 f \n`;
  for (let i = 1; i <= 5; i++) t += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  push(t + `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  const out = new Uint8Array(len); let p = 0;
  chunks.forEach((c) => { out.set(c, p); p += c.length; });
  return new Blob([out], { type: 'application/pdf' });
}

export async function exportPlan(kind, props, baseName) {
  const clean = { ...props, o: { ...props.o, selected: null, onSelect: null, pins: false } };
  const svg = svgString(clean);
  if (kind === 'svg') return download(new Blob([svg], { type: 'image/svg+xml' }), `${baseName}.svg`);
  if (kind === 'png') { const r = await rasterize(svg, 'image/png', 2.5); return download(r.blob, `${baseName}.png`); }
  if (kind === 'jpg') { const r = await rasterize(svg, 'image/jpeg', 2.5); return download(r.blob, `${baseName}.jpg`); }
  if (kind === 'pdf') {
    const r = await rasterize(svg, 'image/jpeg', 2.5);
    const jpeg = new Uint8Array(await r.blob.arrayBuffer());
    return download(pdfFromJpeg(jpeg, r.w, r.h), `${baseName}.pdf`);
  }
}
