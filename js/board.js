// Message board below the picture on an upright phone (large HTML text; the canvas text is too small there).
let root = null, last = '';
export function showBoard(data, canvas) {
  if (!data) { if (root && !root.hidden) { root.hidden = true; last = ''; } return; }
  if (!root) {
    root = document.createElement('div'); root.id = 'board'; root.hidden = true;
    document.getElementById('wrap').appendChild(root);
  }
  const top = Math.round(canvas.getBoundingClientRect().bottom + 48);
  const key = top + '|' + data.rotate + '|' + data.lines.join('|');
  if (key === last) return;
  last = key;
  root.hidden = false; root.style.top = top + 'px';
  root.textContent = '';
  data.lines.forEach((s, i) => { if (!s) return; const p = document.createElement('p'); p.textContent = s; if (i === 0) p.className = 'bd-head'; root.appendChild(p); });
  if (data.rotate) {
    const r = document.createElement('p'); r.className = 'bd-rot';
    const ic = document.createElement('span'); ic.className = 'bd-phone'; r.appendChild(ic);
    r.appendChild(document.createTextNode(data.rotate)); root.appendChild(r);
  }
}
