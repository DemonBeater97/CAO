/* © 2026 MrMaik240 – CAO (Competitive Audio Optimizer). Alle Rechte vorbehalten / All rights reserved. Keine Nutzung für KI-Training / No AI training. Siehe LICENSE. */
/* CAO Konsole – Handy-App für PS5- und Xbox-Spieler ohne PC */
(function () {
'use strict';
const VERSION = '1.3.0';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const val = x => typeof x === 'function' ? x() : x;
const KEY = 'cao-konsole-v1';
let st = { tab: 'start', game: 'mw4', plat: 'ps', dev: 'nova-pro-w', prof: 'mw4steps', variant: false, done: {} };
try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch {}
if (!st.seen122) { st.seen122 = true; if (['mw4', 'dmz', 'warzone'].includes(st.game)) { st.prof = 'mw4steps'; st.variant = false; } }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
function toast(m, ms = 3000) { const t = $('#toast'); t.innerHTML = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), ms); }

const dev = () => C_DEVICES.find(d => d.id === st.dev && d.plat.includes(st.plat)) || C_DEVICES.find(d => d.plat.includes(st.plat));
const CGAMES = () => GAMES.filter(g => g.plat && g.plat.includes(st.plat));
const cgame = () => CGAMES().find(g => g.id === st.game) || CGAMES()[0];
const prof = () => { const own = profilesFor(cgame().id).own, sh = sharedProfiles(); return own.find(p => p.id === st.prof) || sh.find(p => p.id === st.prof) || own[0] || sh[0] || PROFILES.find(p => p.id === st.prof) || PROFILES[0]; };
const devName = d => `${val(d.brand)} ${val(d.name)}`.replace(/^(Andere|Other) /, '');

// ---------- v1.3.0: Spiel-Kacheln, eigene Spiele, Profile teilen ----------
const TILE_NAME = { mw4: 'MW4', dmz: 'DMZ', warzone: 'Warzone', bo7: 'Black Ops 7', bf6: 'Battlefield 6', r6: 'Rainbow Six', arc: 'ARC Raiders', wardogs: 'WARDOGS', valorant: 'Valorant', cs2: 'CS2', gta6: 'GTA 6', story: ['Story / Filme', 'Story / Movies'] };
const BUILTIN_IMG = new Set(Object.keys(TILE_NAME));
st.gv = Object.assign({ mode: 'both', names: {}, img: {}, order: [] }, st.gv || {});
['names', 'img'].forEach(k => { if (!st.gv[k] || typeof st.gv[k] !== 'object') st.gv[k] = {}; });
if (!Array.isArray(st.gv.order)) st.gv.order = [];
if (!Array.isArray(st.customGames)) st.customGames = [];
if (!Array.isArray(st.shared)) st.shared = [];
const customGameObj = c => ({ id: c.id, name: c.name, audio: ['71', 'own', 'stereo'].includes(c.audio) ? c.audio : 'own', plat: ['ps', 'xbox'], custom: true });
st.customGames.forEach(c => { if (c && c.id && !GAMES.some(g => g.id === c.id)) GAMES.push(customGameObj(c)); });
const tileNameDefault = g => { const t = TILE_NAME[g.id]; return t ? (Array.isArray(t) ? T(t[0], t[1]) : t) : L(g, 'name'); };
const tileName = g => st.gv.names[g.id] || tileNameDefault(g);
function tileImg(g) { const v = st.gv.img[g.id]; if (v === 'none') return null; if (typeof v === 'string' && v.startsWith('data:image/')) return v; return BUILTIN_IMG.has(g.id) ? `games/${g.id}.jpg` : null; }
function gamesOrdered() { const list = CGAMES(), ord = st.gv.order.filter(id => list.some(g => g.id === id)); return ord.map(id => list.find(g => g.id === id)).concat(list.filter(g => !ord.includes(g.id))); }
function moveGame(id, dir) { const all = GAMES.map(g => g.id), ord = st.gv.order.filter(x => all.includes(x)).concat(all.filter(x => !st.gv.order.includes(x))); const vis = gamesOrdered().map(g => g.id), i = vis.indexOf(id), j = i + dir; if (i < 0 || j < 0 || j >= vis.length) return; const a = ord.indexOf(vis[i]), b = ord.indexOf(vis[j]); [ord[a], ord[b]] = [ord[b], ord[a]]; st.gv.order = ord; save(); }
function setGame(id) { st.game = id; const own = profilesFor(cgame().id).own, sh = sharedProfiles(); if (!own.some(x => x.id === st.prof) && !sh.some(x => x.id === st.prof)) { st.prof = own.length ? own[0].id : (sh[0] ? sh[0].id : st.prof); st.variant = false; } save(); render(); }
function tilesHtml() {
  const mode = st.gv.mode, cur = cgame().id;
  return `<div class="gtiles">${gamesOrdered().map(g => { const img = mode === 'text' ? null : tileImg(g), nm = esc(tileName(g));
    return `<button class="gt ${img ? '' : 'txt'} ${g.id === cur ? 'on' : ''}" data-gtile="${esc(g.id)}" aria-pressed="${g.id === cur}" aria-label="${nm}">${img ? `<img src="${esc(img)}" alt="">${mode === 'both' ? `<span class="tn">${nm}</span>` : ''}` : `<span class="tt">${nm}</span>`}</button>`; }).join('')}
    <button class="gt add" data-gnew><b>+</b><span>${T('Spiel', 'Game')}</span></button></div>
    <p class="hint">${T('Antippen = Spiel wählen · gedrückt halten = bearbeiten', 'Tap = pick game · press and hold = edit')}</p>`;
}
function newGameId(name) { const base = 'c-' + (name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '').slice(0, 20) || 'spiel'); let id = base, n = 2; while (GAMES.some(g => g.id === id)) id = base + n++; return id; }
function addCustomGame(name, audio) { name = String(name || '').replace(/[<>\u0000-\u001F]/g, '').trim().slice(0, 30); if (!name) return null; const c = { id: newGameId(name), name, audio: audio || 'own' }; st.customGames.push(c); GAMES.push(customGameObj(c)); save(); return c.id; }
function findGameByCode(g) { const s = String(g || '').trim().toLowerCase(); if (!s) return null; return GAMES.find(x => x.id === s) || GAMES.find(x => [x.name, x.en && x.en.name, tileName(x), tileNameDefault(x)].filter(Boolean).some(n => String(n).toLowerCase() === s)) || null; }
function resizeImage(file) { return new Promise((res, rej) => { if (!file || !/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 15e6) return rej(); const url = URL.createObjectURL(file), im = new Image(); im.onload = () => { const W = 300, H = 400, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), s = Math.max(W / im.width, H / im.height), w = im.width * s, h = im.height * s; x.fillStyle = '#111'; x.fillRect(0, 0, W, H); x.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.85)); }; im.onerror = () => { URL.revokeObjectURL(url); rej(); }; im.src = url; }); }

function sharedToProfile(s) { return { id: s.id, shared: true, official: !!s.official, by: s.by || '', games: [s.game], name: s.name, short: s.official ? '✔ ' + T('Offiziell von MrMaik240', 'Official by MrMaik240') : T('Community', 'Community') + (s.by ? ' · ' + s.by : ''), points: s.filters.slice(0, 20).map(x => P(x.type, x.f, x.g, x.q, x.on !== false)), sliders: { bass: s.sliders ? s.sliders.bass : 0, voice: s.sliders ? s.sliders.voice : 0, treble: s.sliders ? s.sliders.high : 0 }, tips: [] }; }
const sharedProfiles = gid => st.shared.filter(s => s.game === (gid || cgame().id)).map(sharedToProfile);
function shareCodeFor(p, gid) {
  const lang = CAO_LANG === 'en' ? 'en' : 'de';
  if (!p.shared && typeof OFFICIAL_CODES !== 'undefined' && OFFICIAL_CODES[p.id + '|' + gid + '|' + lang]) return OFFICIAL_CODES[p.id + '|' + gid + '|' + lang];
  if (p.shared) { const s = st.shared.find(x => x.id === p.id); if (s && s.code && s.game === gid) return s.code; }
  const g = GAMES.find(x => x.id === gid);
  return CAOShare.encode({ name: L(p, 'name'), game: g && !g.custom ? g.id : (g ? g.name : gid), by: p.by && !p.official ? p.by : '', filters: p.points, sliders: { bass: p.sliders.bass, voice: p.sliders.voice, high: p.sliders.treble } });
}
let sheet = null;
function closeSheet() { sheet = null; const s = $('#sheet'); if (s) s.remove(); }
function openSheet(html) { let s = $('#sheet'); if (!s) { s = document.createElement('div'); s.id = 'sheet'; document.body.appendChild(s); } s.innerHTML = `<div class="sov" data-sclose></div><div class="sh" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`; }
function renderGameSheet() {
  const g = sheet.id ? GAMES.find(x => x.id === sheet.id) : null, img = g ? tileImg(g) : null;
  const vis = gamesOrdered().map(x => x.id), pos = g ? vis.indexOf(g.id) : -1;
  openSheet(`<h5 class="shh">${g ? T('Spiel bearbeiten', 'Edit game') + ' · <span style="color:#ff9a62">' + esc(tileName(g)) + '</span>' : T('Neues Spiel', 'New game')}${g && !g.custom ? ` <small>${T('(eingebaut)', '(built in)')}</small>` : ''}</h5>
    ${g ? `<div class="shrow"><div class="gt ${img ? '' : 'txt'} prev">${img ? `<img src="${esc(img)}" alt="">` : `<span class="tt">${esc(tileName(g))}</span>`}</div><div style="flex:1;min-width:0">` : '<div>'}
    <label class="lab">${T('Angezeigter Name', 'Displayed name')}</label><input class="inp" id="gdName" maxlength="30" value="${esc(sheet.draft != null ? sheet.draft : g ? (st.gv.names[g.id] || (g.custom ? g.name : '')) : '')}" placeholder="${esc(g ? tileNameDefault(g) : T('z. B. Fortnite', 'e.g. Fortnite'))}">
    ${!g ? `<label class="lab">${T('Raumklang im Spiel', 'In-game surround')}</label><select class="sel" id="gdAudio">${[['own', T('eigener Raumklang (die meisten Spiele)', 'own surround (most games)')], ['71', T('echtes 7.1', 'true 7.1')], ['stereo', T('nur Stereo', 'stereo only')]].map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select>` : ''}
    </div>${g ? '</div>' : ''}
    ${g ? `<button class="opt2" id="gdImg">${T('Bild ändern', 'Change picture')} <span>›</span></button>${BUILTIN_IMG.has(g.id) && st.gv.img[g.id] ? `<button class="opt2" id="gdImgStd">${T('Standardbild', 'Default picture')}</button>` : ''}${img ? `<button class="opt2" id="gdImgNone">${T('Ohne Bild', 'No picture')}</button>` : ''}
    <div class="opt2 row">${T('Reihenfolge', 'Order')}<span><button class="mini" id="gdLeft" ${pos <= 0 ? 'disabled' : ''}>◀</button><button class="mini" id="gdRight" ${pos >= vis.length - 1 ? 'disabled' : ''}>▶</button></span></div>
    <p class="hint">${g.custom ? '' : T('Eingebaute Spiele kann man nicht löschen.', 'Built-in games cannot be deleted.')}</p>
    ${g.custom ? (sheet.del ? `<button class="btn danger" id="gdDelYes">${T('Ja, Spiel löschen', 'Yes, delete game')}</button>` : `<button class="reset" id="gdDel">${T('Spiel löschen …', 'Delete game …')}</button>`) : ''}` : ''}
    <button class="btn" id="gdSave">${g ? T('Fertig', 'Done') : T('Spiel anlegen', 'Create game')}</button>
    <input type="file" id="gdFile" accept="image/png,image/jpeg,image/webp" hidden>`);
}
function renderPasteSheet() {
  const r = sheet.res, en = CAO_LANG === 'en';
  let prev = `<p class="hint">${T('Füge hier einen CAO-Code ein (beginnt mit „CAO1.“). CAO prüft ihn sofort.', 'Paste a CAO code here (starts with “CAO1.”). CAO checks it right away.')}</p>`;
  if (r && !r.ok) prev = `<div class="note">✗ ${esc(CAOShare.message(r.errors[0], en))}</div>`;
  if (r && r.ok) { const p = r.profile, g = findGameByCode(p.game);
    prev = `<div class="box" style="margin:8px 0"><b>${esc(p.name)}</b><div class="small">${esc(g ? tileName(g) : p.game)} · ${p.filters.length} ${T('Punkte', 'points')}${p.by ? ' · ' + T('von', 'by') + ' ' + esc(p.by) : ''}</div>
      <div class="chk ok">✓ ${T('Code vollständig, Prüfsumme stimmt', 'Code complete, checksum OK')}</div><div class="chk ok">✓ ${T(`Alle ${p.filters.length} Werte im erlaubten Bereich`, `All ${p.filters.length} values in the allowed range`)}</div>
      ${r.official ? `<div class="chk off">✔ ${T('Offiziell von MrMaik240 – Signatur geprüft', 'Official by MrMaik240 – signature checked')}</div>` : `<div class="chk">● ${T('Community-Profil (keine Signatur)', 'Community profile (no signature)')}</div>`}
      ${g ? '' : `<div class="chk new">+ ${T(`Neues Spiel „${esc(p.game)}“ wird angelegt`, `New game “${esc(p.game)}” will be created`)}</div>`}</div>`; }
  openSheet(`<h5 class="shh">${T('Profil einfügen', 'Paste profile')}</h5><textarea class="code" id="sdCode" spellcheck="false" placeholder="CAO1.…">${esc(sheet.txt || '')}</textarea><div id="sdPrev">${prev}</div>
    <button class="btn" id="sdOk" ${r && r.ok ? '' : 'disabled'}>${T('Übernehmen', 'Apply')}</button><p class="hint">${T('Codes enthalten nur EQ-Werte – kein Programm.', 'Codes only contain EQ values – no program.')}</p>`);
}
function pasteCheck() { const t = (sheet.txt || '').trim(); sheet.res = t ? CAOShare.decode(t) : null; }
function applyPaste() {
  pasteCheck(); const r = sheet.res; if (!r || !r.ok) return;
  const code = sheet.txt.replace(/\s+/g, ''), dup = st.shared.find(s => s.code === code), g = findGameByCode(r.profile.game);
  if (dup) { closeSheet(); st.game = dup.game; st.prof = dup.id; save(); render(); return toast(T('Profil war schon da – ausgewählt.', 'Profile was already there – selected.')); }
  const gid = g ? g.id : addCustomGame(r.profile.game, 'own'), id = 'sh:' + Date.now().toString(36), p = r.profile;
  st.shared.push({ id, code, name: p.name, game: gid, by: p.by, official: r.official, filters: p.filters, sliders: p.sliders, added: Date.now() });
  closeSheet(); st.game = gid; st.prof = id; st.variant = false; save(); render();
  toast(`✓ <b>${esc(p.name)}</b> ${T('eingefügt', 'added')}${g ? '' : ' · ' + T('neues Spiel', 'new game') + ' <b>' + esc(p.game) + '</b>'}.`);
}
async function shareProfile() {
  const p = prof(); let code; try { code = shareCodeFor(p, cgame().id); } catch (x) { return toast('✗ ' + esc(x.message)); }
  let ok = false; try { await navigator.clipboard.writeText(code); ok = true; } catch {}
  openSheet(`<h5 class="shh">${T('Profil teilen', 'Share profile')} · <span style="color:#ff9a62">${esc(L(p, 'name'))}</span></h5>
    <p class="hint">${ok ? '✓ ' + T('Code kopiert – jetzt im Discord oder in WhatsApp einfügen.', 'Code copied – now paste it on Discord or WhatsApp.') : T('Code markieren und kopieren:', 'Select and copy the code:')}</p>
    <textarea class="code" id="cdCode" readonly>${esc(code)}</textarea>
    ${navigator.share ? `<button class="btn" id="cdShare">${T('Teilen über …', 'Share via …')}</button>` : ''}<button class="btn sec" id="cdCopy">${T('Kopieren', 'Copy')}</button>`);
  sheet = { kind: 'code', code };
}
let lpT = null, lpFired = false;
document.addEventListener('pointerdown', e => { const t = e.target.closest('[data-gtile]'); if (!t) return; lpFired = false; clearTimeout(lpT); lpT = setTimeout(() => { lpFired = true; if (navigator.vibrate) try { navigator.vibrate(20); } catch {} sheet = { kind: 'game', id: t.dataset.gtile }; renderGameSheet(); }, 550); });
['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => document.addEventListener(ev, () => clearTimeout(lpT)));
document.addEventListener('contextmenu', e => { if (e.target.closest('[data-gtile]')) e.preventDefault(); });
document.addEventListener('input', e => { const t = e.target; if (t.id === 'sdCode' && sheet) { sheet.txt = t.value; pasteCheck(); const pos = t.selectionStart; renderPasteSheet(); const n = $('#sdCode'); n.focus(); n.setSelectionRange(pos, pos); } if (t.id === 'gdName' && sheet) sheet.draft = t.value; });


// ---------- Kopfhörer-Messung (AutoEQ) ----------
const MEAS_KEY = 'cao-konsole-meas';
let measCache = {}; try { measCache = JSON.parse(localStorage.getItem(MEAS_KEY) || '{}'); } catch {}
function catFor(d) {
  const name = d.q || d.ax; if (!name) return null;
  const o = HP_CATALOG.find(x => x.q.toLowerCase() === name.toLowerCase() && (x.m || x.ax));
  const m = o ? (o.m || o.ax) : null;
  return m ? { item: m, approx: !d.q || !o.m } : null;
}
async function loadMeas(d) {
  const c = catFor(d); if (!c) return null;
  const k = c.item.path; if (measCache[k]) return { ...measCache[k], approx: c.approx };
  try {
    const name = decodeURIComponent(k.split('/').pop());
    const r = await fetch(`https://raw.githubusercontent.com/jaakkopasanen/AutoEq/master/results/${k}/${encodeURIComponent(name)}%20ParametricEQ.txt`);
    if (!r.ok) throw 0;
    const txt = await r.text(), filters = [];
    txt.split(/\r?\n/).forEach(l => { const m = l.match(/^Filter \d+: ON (PK|LSC|HSC) Fc (-?[\d.]+) Hz Gain (-?[\d.]+) dB Q (-?[\d.]+)/); if (m) filters.push({ type: { PK: 'peak', LSC: 'lowshelf', HSC: 'highshelf' }[m[1]], f: +m[2], g: +m[3], q: +m[4], on: true }); });
    if (!filters.length) throw 0;
    measCache[k] = { filters, by: c.item.by, name: c.item.name };
    try { localStorage.setItem(MEAS_KEY, JSON.stringify(measCache)); } catch {}
    return { ...measCache[k], approx: c.approx };
  } catch { return null; }
}
let meas = null, measFor = null, measBusy = false;
async function ensureMeas() {
  const d = dev(); if (measFor === d.id || measBusy) return;
  measBusy = true; meas = await loadMeas(d); measFor = d.id; measBusy = false;
  if (st.tab === 'audio') render();
}

// ---------- EQ-Werte für das Gerät ----------
function deviceBands(d) {
  const p = prof(), hp = meas ? { measured: { filters: meas.filters }, useMeasured: true } : null;
  const sl = st.variant && p.variant ? p.variant.sliders : p.sliders;
  const fn = responseFn(finalPoints(p, hp, 'apo'), sl);
  return d.bands.map(f => { let g = fn(f); g = Math.max(-d.range, Math.min(d.range, g)); return [f, Math.round(g)]; });
}
function geqHtml(bands, range) {
  const pct = g => 50 - (g / range) * 45;
  return `<div class="geq" style="grid-template-columns:repeat(${bands.length},1fr)">${bands.map(([f, g]) => { const p = pct(g);
    return `<div class="b"><b>${g > 0 ? '+' : ''}${g}</b><div class="tr"><i style="top:${Math.min(50, p)}%;bottom:${100 - Math.max(50, p)}%"></i><u style="top:calc(${p}% - 3px)"></u></div>${f >= 1000 ? f / 1000 + 'k' : f}</div>`; }).join('')}</div>`;
}

// Kurve wie im Hersteller-Programm (z. B. SteelSeries GG): Punkte auf einer Frequenz-Achse
function curveHtml(bands, range) {
  const W = 340, H = 190, L = 30, R = 8, Tp = 16, B = 22, lo = Math.log10(20), hi = Math.log10(20000);
  const x = f => L + (Math.log10(f) - lo) / (hi - lo) * (W - L - R), y = g => Tp + (1 - (g + range) / (2 * range)) * (H - Tp - B);
  const pts = bands.map(([f, g]) => [x(f), y(g), g]);
  let d = `M${L},${pts[0][1].toFixed(1)} L${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`; }
  d += ` L${W - R},${pts[pts.length - 1][1].toFixed(1)}`;
  const cols = ['#a78bfa', '#818cf8', '#f472b6', '#f87171', '#fb923c', '#fbbf24', '#a3e635', '#4ade80', '#22d3ee', '#60a5fa'];
  const gl = [range, range / 2, 0, -range / 2, -range].map(g => `<line x1="${L}" x2="${W - R}" y1="${y(g)}" y2="${y(g)}" stroke="#2a2e35" ${g === 0 ? 'stroke-width="1.2"' : ''}/><text x="${L - 4}" y="${y(g) + 3}" text-anchor="end" font-size="8" fill="#7d848d">${g > 0 ? '+' : ''}${g}</text>`).join('');
  const xl = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000].map(f => `<text x="${x(f)}" y="${H - 6}" text-anchor="middle" font-size="8" fill="#7d848d">${f >= 1000 ? f / 1000 + 'k' : f}</text>`).join('');
  const dots = pts.map(([px, py, g], i) => `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.2" fill="${cols[i % 10]}"/><text x="${px.toFixed(1)}" y="${(py + (g >= 0 ? -8 : 14)).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">${g > 0 ? '+' : ''}${g}</text>`).join('');
  // Gemessener Spiel-Sound (lila Fläche) – zum Vergleich, abschaltbar
  const spec = st.gameCurve !== false && typeof GAME_SPECTRUM !== 'undefined' && GAME_SPECTRUM[cgame().id];
  const sp = spec ? (() => { const q = spec.map(([f, db]) => [x(f), y(Math.max(-range, Math.min(range, (10 + db * 0.5) * range / 12)))]);
    return `<path d="M${q[0][0].toFixed(1)},${y(-range)} ${q.map(([a, b]) => `L${a.toFixed(1)},${b.toFixed(1)}`).join(' ')} L${q[q.length - 1][0].toFixed(1)},${y(-range)} Z" fill="#8b5cf6" fill-opacity=".22" stroke="#a78bfa" stroke-opacity=".6" stroke-width="1"/>`; })() : '';
  return `<svg class="curve" viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;background:#15181c;border-radius:10px;margin:8px 0" role="img" aria-label="EQ">${gl}${xl}${sp}<path d="${d}" fill="none" stroke="#d6dae0" stroke-width="1.5"/>${dots}</svg>`;
}
// Standard seit 1.2.5: „Voller EQ“ – GG kann bei den meisten Arctis Typ/Frequenz/Q pro Punkt
const eqV = () => st.eqView !== undefined ? st.eqView : 2;
function eqViewHtml(bands, range, key) {
  const v = eqV();
  const seg = `<div class="seg" style="margin:8px 0 2px;grid-template-columns:repeat(3,1fr)"><button data-eqview="0" aria-pressed="${v === 0}">${T('Regler', 'Sliders')}</button><button data-eqview="1" aria-pressed="${v === 1}">${T('Kurve', 'Curve')}</button><button data-eqview="2" aria-pressed="${v === 2}">${T('Voller EQ', 'Full EQ')}</button></div>`;
  if (v === 2) return seg + fullEqHtml();
  return seg + (v === 1 ? curveHtml(bands, range) + (typeof GAME_SPECTRUM !== 'undefined' && GAME_SPECTRUM[cgame().id] ? `<label class="small" style="display:flex;gap:8px;align-items:center;margin:2px 0 6px"><input type="checkbox" id="gameCurve" ${st.gameCurve !== false ? 'checked' : ''}> ${T('Spiel-Sound zeigen (lila = gemessener MW4-Sound)', 'Show game audio (purple = measured MW4 sound)')}</label>` : '') + `<p class="small">${T('Feste Punkte (31 Hz bis 16 kHz): jeden Punkt nur hoch/runter auf die Zahl ziehen. Kannst du in GG Typ, Frequenz und Q ändern? Dann nimm „Voller EQ“.', 'Fixed points (31 Hz to 16 kHz): drag each point only up/down to the number. Can you change type, frequency and Q in GG? Then use “Full EQ”.')}</p>` : geqHtml(bands, range));
}
// Volles Profil mit Typ, Frequenz, Gain und Q – für GG mit vollem (parametrischem) EQ
function fullEqHtml() {
  // Freie Plätze (bis 10) mit der Kopfhörer-Korrektur füllen – wie Sonar am PC
  const p = prof(), hp = meas ? { measured: { filters: meas.filters }, useMeasured: true } : null;
  const rd = x => x.src === 'messung' ? { ...x, f: Math.round(+x.f / (+x.f >= 1000 ? 100 : 5)) * (+x.f >= 1000 ? 100 : 5), g: Math.round(+x.g * 2) / 2, q: Math.round(+x.q * 10) / 10 } : x;
  const pts = finalPoints(p, hp, 'sonar').slice(0, 10).map(rd), nc = pts.filter(x => x.src === 'messung').length;
  const num = x => (CAO_LANG === 'en' ? String(x) : String(x).replace('.', ','));
  const fq = f => f >= 1000 ? `${num(+(f / 1000).toFixed(2))} kHz` : `${num(f)} Hz`;
  const gn = (t, g) => ['highpass', 'lowpass', 'notch'].includes(t) ? '–' : (g > 0 ? '+' : g < 0 ? '−' : '') + num(Math.abs(g)) + ' dB';
  const rows = pts.map((x, i) => `<tr${x.src === 'messung' ? ' style="color:#64b5d6"' : ''}><td>${i + 1}</td><td>${esc(TYPES[x.type] || x.type)}</td><td>${fq(+x.f)}</td><td>${gn(x.type, +x.g)}</td><td>${num(x.q)}</td></tr>`).join('');
  return `<table class="feq" style="width:100%;border-collapse:collapse;font-size:13.5px;margin:8px 0">
    <thead><tr style="color:#9aa1a9;text-align:left"><th>#</th><th>${T('Typ', 'Type')}</th><th>${T('Frequenz', 'Frequency')}</th><th>Gain</th><th>Q</th></tr></thead>
    <tbody style="color:#e8eaed">${rows}</tbody></table>
    <style>.feq td,.feq th{padding:6px 4px;border-bottom:1px solid #23272d}</style>
    <p class="small">${(nc ? T(`Blau = Korrektur für dein Headset (${nc} Punkte auf freien Plätzen). `, `Blue = correction for your headset (${nc} points in free slots). `) : '') + T(`Nur wenn GG bei deinem Headset pro Punkt Typ, Frequenz und Q anbietet: alle ${pts.length} Punkte genau so eintragen. Das ist das komplette Profil wie am PC in Sonar – am genauesten. Die Sonar-Regler (Bass/Stimme/Höhen) gibt es in GG nicht, die einfach weglassen.`, `Only if GG lets you set type, frequency and Q per point for your headset: enter all ${pts.length} points exactly like this. This is the full profile, same as Sonar on PC – the most accurate. GG has no Sonar sliders (bass/voice/treble), just skip them.`)}</p>`;
}

// ---------- Checklisten ----------
const dk = k => `${cgame().id}|${st.plat}|${k}`;
function li(it, withPath) {
  const d = !!st.done[dk(it.k)];
  return `<div class="li ${d ? 'd' : ''}" data-ck="${esc(it.k)}" role="checkbox" aria-checked="${d}" tabindex="0"><span class="ck">${d ? '✓' : ''}</span>
    <span class="t"><b>${esc(it.t)}</b>${withPath && it.p ? `<small class="pth">${esc(it.p)}</small>` : ''}${it.w ? `<small>${esc(it.w)}</small>` : ''}</span><span class="v">${esc(it.v)}</span></div>`;
}

// ---------- Seiten ----------
function renderStart() {
  const devs = C_DEVICES.filter(d => d.plat.includes(st.plat)), d = dev();
  const brands = [...new Set(devs.map(x => val(x.brand)))];
  const kindTag = d.kind === 'app' ? (d.phoneEq ? ['ok', T('📱 Handy-App · eigener EQ', '📱 phone app · own EQ')] : ['ap', T('📱 Handy-App + eigener EQ (einmal am PC)', '📱 phone app + own EQ (once on PC)')])
    : { geq: ['ok', T('✓ eigener EQ', '✓ own EQ')], preset: ['ap', T('◐ Voreinstellungen', '◐ presets')], none: ['no', T('○ keine Einstellung', '○ no settings')] }[d.kind];
  const p = prof();
  return `
  <h4>${T('Spiel', 'Game')}</h4>
  ${tilesHtml()}
  <p class="hint">${cgame().audio === 'own' ? T('Dieses Spiel macht eigenen 3D-Sound – CAO stellt die Konsole passend ein.', 'This game does its own 3D sound – CAO sets up the console to match.') : T('Das Spiel liefert echtes 7.1. Konsolen-3D-Audio bleibt aus – Stereo reicht, Richtung und Schritte holt der EQ heraus.', 'The game delivers true 7.1. Keep console 3D audio off – stereo is enough, the EQ brings out direction and footsteps.')}</p>
  <h4>${T('Konsole', 'Console')}</h4>
  <div class="seg"><button data-plat="ps" aria-pressed="${st.plat === 'ps'}">PlayStation 5</button><button data-plat="xbox" aria-pressed="${st.plat === 'xbox'}">Xbox Series X|S</button></div>
  <h4>${T('Kopfhörer', 'Headphones')}</h4>
  <select class="sel" id="dev">${brands.map(b => `<optgroup label="${esc(b)}">${devs.filter(x => val(x.brand) === b).map(x => `<option value="${x.id}" ${x.id === d.id ? 'selected' : ''}>${esc(val(x.name))}</option>`).join('')}</optgroup>`).join('')}</select>
  <p class="hint"><span class="tag ${kindTag[0]}">${kindTag[1]}</span> ${d.where ? esc(val(d.where)) : T('Einstellen an Konsole und im Spiel', 'Set up on console and in game')}</p>
  <h4>${T('Sound-Profil', 'Sound profile')}</h4>
  ${(() => { const pf = profilesFor(cgame().id), opt = x => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${x.latest ? '★ ' : ''}${esc(L(x, 'name'))} – ${esc(L(x, 'short') || '')}</option>`;
    const sh = sharedProfiles(), base = pf.own.length ? pf.own : (sh.length ? [] : pf.other.filter(x => !x.hidden));
    return `<select class="sel" id="prof">${base.map(opt).join('')}${sh.length ? `<optgroup label="${T('Eingefügte Profile', 'Pasted profiles')}">${sh.map(opt).join('')}</optgroup>` : ''}</select>
    ${p.shared ? `<p class="hint"><span class="tag ${p.official ? 'ok' : 'ap'}">${esc(p.short)}</span> <button class="reset" id="pDel" style="margin:0 0 0 8px;padding:2px 8px">${T('Löschen', 'Delete')}</button></p>` : ''}
    <div class="seg" style="margin-top:10px"><button id="pShare">⤴ ${T('Profil teilen', 'Share profile')}</button><button id="pPaste">＋ ${T('Profil einfügen', 'Paste profile')}</button></div>`; })()}
  ${p.latest ? `<p class="hint"><span class="tag ok">★ ${T('Neueste · Nov 2026', 'Newest · Nov 2026')}</span> ${T('Auf den aktuellen Spiel-Sound abgestimmt.', 'Tuned to the current game audio.')}</p>` : ''}
  ${p.variant ? `<label class="hint" style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="variant" ${st.variant ? 'checked' : ''}> ${esc(L(p, 'variantLabel') || p.variant.label)}</label>` : ''}
  <button class="btn" data-go="audio">${T('Weiter zu Audio →', 'Continue to audio →')}</button>
  <p class="hint" style="text-align:center;margin-top:14px">${T('Kein Eingriff ins Spiel · nur Anleitung', 'No game tampering · instructions only')}</p>`;
}
function renderAudio() {
  const d = dev(), p = prof(); let n = 0, html = '';
  if (d.kind === 'geq') {
    ensureMeas();
    const corr = meas ? (meas.approx ? T(`+ Kopfhörer-Korrektur (angelehnt an ${meas.name})`, `+ headphone correction (approximated from ${meas.name})`) : T(`+ Kopfhörer-Korrektur (Messung: ${String(meas.by).split(' on ')[0]})`, `+ headphone correction (measured by ${String(meas.by).split(' on ')[0]})`)) : measBusy ? T('Kopfhörer-Messung wird geladen …', 'Loading headphone measurement …') : T('ohne Kopfhörer-Korrektur', 'without headphone correction');
    html += `<div class="box"><h5><span class="n">${++n}</span>${esc(val(d.where))} – Equalizer</h5>
      <ol>${val(d.steps).map(s => `<li>${esc(s)}</li>`).join('')}</ol>
      ${geqHtml(deviceBands(d), d.range)}
      <p class="small">${T('Profil', 'Profile')} <b style="color:#fff">${esc(L(p, 'name'))}</b> ${esc(corr)} · ${T('angenähert auf die Regler des Geräts, in dB', 'approximated to the device’s sliders, in dB')}</p>
      ${d.note ? `<div class="note">${esc(val(d.note))}</div>` : ''}</div>`;
  } else if (d.kind === 'app') {
    ensureMeas();
    const corr = meas ? (meas.approx ? T(`+ Kopfhörer-Korrektur (angelehnt an ${meas.name})`, `+ headphone correction (approximated from ${meas.name})`) : T(`+ Kopfhörer-Korrektur (Messung: ${String(meas.by).split(' on ')[0]})`, `+ headphone correction (measured by ${String(meas.by).split(' on ')[0]})`)) : measBusy ? T('Kopfhörer-Messung wird geladen …', 'Loading headphone measurement …') : T('ohne Kopfhörer-Korrektur', 'without headphone correction');
    const sl = `${geqHtml(deviceBands(d), d.range)}<p class="small">${T('Profil', 'Profile')} <b style="color:#fff">${esc(L(p, 'name'))}</b> ${esc(corr)} · ${T('in dB', 'in dB')}</p>`;
    if (d.phoneEq) {
      html += `<div class="box"><h5><span class="n">${++n}</span>${esc(val(d.where))} – Equalizer</h5>
        <ol>${val(d.appSteps).map(s => `<li>${esc(s)}</li>`).join('')}</ol>${sl}
        ${d.appNote ? `<div class="note">${esc(val(d.appNote))}</div>` : ''}${d.note ? `<div class="note">${esc(val(d.note))}</div>` : ''}</div>`;
    } else {
      html += `<div class="box"><h5><span class="n">${++n}</span>${T('Eigener Equalizer · einmal am PC eintragen', 'Own equalizer · enter once on PC')}</h5>
        <p class="small" style="margin:-4px 0 8px"><span class="tag ok">${T('✓ im Headset gespeichert · dann in der App wählbar', '✓ stored in the headset · then selectable in the app')}</span></p>${d.note ? `<div class="note">${esc(val(d.note))}</div>` : ''}
        <ol>${val(d.pcSteps).map(s => `<li>${esc(s)}</li>`).join('')}</ol>${eqViewHtml(deviceBands(d), d.range)}<p class="small">${T('Profil', 'Profile')} <b style="color:#fff">${esc(L(p, 'name'))}</b> ${eqV() === 2 ? (p.points.length >= 10 || !meas ? T('· Original-Profil, ohne Kopfhörer-Korrektur (alle 10 Punkte belegt)', '· original profile, without headphone correction (all 10 points in use)').replace(p.points.length >= 10 ? '§' : / \(.*\)/, '') : esc(corr) + T(' · auf den freien Plätzen', ' · in the free slots')) : esc(corr) + ' · ' + T('in dB', 'in dB')}</p>${d.pcNote ? `<div class="note">${esc(val(d.pcNote))}</div>` : ''}</div>`;
    }
  } else if (d.kind === 'preset') {
    html += `<div class="box"><h5><span class="n">${++n}</span>${esc(val(d.where))}</h5><p style="color:#e8eaed;font-size:14px">${esc(val(d.preset))}</p>${d.note ? `<div class="note">${esc(val(d.note))}</div>` : ''}</div>`;
  } else {
    html += `<div class="box"><h5><span class="n">${++n}</span>${esc(devName(d))}</h5><p>${T('An diesem Kopfhörer lässt sich an der Konsole kein Klang einstellen. Das Beste holst du über die Konsole und das Spiel heraus – siehe unten.', 'This headset has no sound settings on console. Get the most out of it via the console and the game – see below.')}</p>
      ${d.note ? `<div class="note">${esc(val(d.note))}</div>` : ''}<div class="note info">${T('Tipp: Mit einem PC und Capture Card bekommst du den vollen EQ von CAO für PC.', 'Tip: with a PC and capture card you get the full EQ from CAO for PC.')}</div></div>`;
  }
  const own = cgame().audio === 'own', sys = C_SYSTEM[st.plat](own, cgame().audio);
  html += `<div class="box"><h5><span class="n">${++n}</span>${st.plat === 'ps' ? T('PS5 – Einstellungen', 'PS5 – settings') : T('Xbox – Einstellungen', 'Xbox – settings')}</h5>${sys.map(it => li(it, true)).join('')}</div>`;
  html += `<div class="box"><h5><span class="n">${++n}</span>${esc(L(cgame(), 'name'))} – ${T('Einstellungen → Audio', 'Settings → Audio')}</h5>${(GAME_AUDIO[cgame().id] || (() => []))({ pc: false }).map(it => li(it)).join('')}</div>`;
  const tips = L(p, 'tips') || [];
  if (tips.length && (d.kind === 'geq' || d.kind === 'app')) html += `<div class="box"><h5>${T('Wenn beim Testen …', 'If while testing …')}</h5>${tips.map(t => `<p style="color:#cfd3d8;margin:0 0 6px">${esc(t)}</p>`).join('')}<p class="small">${T('„Punkt“ bezieht sich auf die Profil-Werte am PC – an der Konsole den Regler mit der nächsten Frequenz nehmen.', '“Point” refers to the profile values on PC – on console use the slider with the nearest frequency.')}</p></div>`;
  return html;
}
function renderGfx() {
  const groups = (GAME_GFX[cgame().id] || (() => []))(), all = groups.flatMap(g => g.items), done = all.filter(it => st.done[dk(it.k)]).length;
  return `<div class="small">${done} ${T('von', 'of')} ${all.length} ${T('erledigt', 'done')} · ${esc(L(cgame(), 'name'))} · ${T('Stand Oktober 2026', 'as of October 2026')}</div>
    <div class="prog"><i style="width:${all.length ? Math.round(done / all.length * 100) : 0}%"></i></div>
    ${groups.map(g => `<div class="box"><h5>${esc(g.grp)}</h5>${g.items.map(it => li(it)).join('')}</div>`).join('')}
    <button class="reset" id="resetChecks">${T('Haken zurücksetzen', 'Reset checkmarks')}</button>`;
}
function renderInfo() {
  return `<div class="box"><h5>${T('Was ist CAO Konsole?', 'What is CAO Console?')}</h5><p style="color:#cfd3d8">${T('Für PS5- und Xbox-Spieler ohne PC: CAO zeigt dir, was du an deinem Headset, an der Konsole und im Spiel einstellst – mit den Sound-Profilen und Kopfhörer-Messdaten aus CAO für PC.', 'For PS5 and Xbox players without a PC: CAO shows you what to set on your headset, console and in game – using the sound profiles and headphone measurements from CAO for PC.')}</p></div>
  <div class="box"><h5>${T('Spiel-Kacheln', 'Game tiles')}</h5><div class="seg">${[['both', T('Bild + Name', 'Picture + name')], ['img', T('Nur Bild', 'Picture only')], ['text', T('Nur Text', 'Text only')]].map(([v, n]) => `<button data-gvmode="${v}" aria-pressed="${st.gv.mode === v}">${n}</button>`).join('')}</div>
    <p class="small">${T('So geht’s: Unter „Start“ stehen deine Spiele. Antippen wählt das Spiel, gedrückt halten öffnet „Spiel bearbeiten“ (Name, Bild, Reihenfolge). Mit „+ Spiel“ legst du ein eigenes Spiel an. Eigene Bilder: JPG oder PNG, am besten Hochformat 3:4.', 'How it works: under “Start” you find your games. Tap picks the game, press and hold opens “Edit game” (name, picture, order). “+ Game” adds your own game. Own pictures: JPG or PNG, ideally portrait 3:4.')}</p>
    <button class="reset" id="gvReset">${T('Namen, Bilder & Reihenfolge zurücksetzen', 'Reset names, pictures & order')}</button></div>
  <div class="box"><h5>${T('Sicher', 'Safe')}</h5><p style="color:#cfd3d8">${T('Die App verändert nichts an Konsole oder Spiel – sie ist nur eine Anleitung. Kein Eingriff, kein Anti-Cheat-Risiko.', 'The app changes nothing on your console or game – it’s just a guide. No tampering, no anti-cheat risk.')}</p></div>
  <div class="box"><h5>${T('Spielst du auch am PC?', 'Also playing on PC?')}</h5><p style="color:#cfd3d8">${T('CAO für PC stellt den Sound automatisch ein – auch für PS5/Xbox über Capture Card.', 'CAO for PC sets up the sound automatically – also for PS5/Xbox via capture card.')}</p><a href="https://demonbeater97.github.io/CAO/#download">${T('Zur Download-Seite →', 'To the download page →')}</a></div>
  <div class="box"><h5>${T('Quellen', 'Sources')}</h5><p class="small">${T('Kopfhörer-Messdaten: AutoEQ (MIT-Lizenz). Konsolen-Menüs: PlayStation-Support, Xbox-Support, Herstellerangaben. Spiel-Empfehlungen: Stand Oktober 2026.', 'Headphone measurements: AutoEQ (MIT licence). Console menus: PlayStation support, Xbox support, manufacturer info. Game recommendations: as of October 2026.')}</p>
    <p class="small">CAO Konsole v${VERSION} · © 2026 MrMaik240 · <a href="https://www.twitch.tv/mrmaik240">twitch.tv/MrMaik240</a></p>
    <p class="small">${T('Alle Rechte vorbehalten. Kopieren, Nachbauen, erneutes Veröffentlichen und die Nutzung für KI-Training sind ohne Erlaubnis nicht gestattet. Privat benutzen: ja, gerne.', 'All rights reserved. Copying, recreating, republishing and use for AI training are not permitted without permission. Private use: yes, of course.')}</p>
    <p class="small">${T('Fan-Projekt, nicht verbunden mit Activision, Sony, Microsoft oder den Headset-Herstellern.', 'Fan project, not affiliated with Activision, Sony, Microsoft or headset makers.')}</p></div>`;
}

function render() {
  document.documentElement.lang = CAO_LANG;
  $('#langBtn').textContent = CAO_LANG.toUpperCase();
  document.querySelectorAll('[data-de]').forEach(e => { e.textContent = CAO_LANG === 'en' ? e.dataset.en : e.dataset.de; });
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === st.tab));
  const d = dev(), g = { name: st.gv.names[cgame().id] || L(cgame(), 'name') };
  const head = { start: [T('CAO Konsole', 'CAO Console'), 'Competitive Audio Optimizer'], audio: [T('Audio', 'Audio'), `${g.name.replace('Call of Duty: ', '')} · ${st.plat === 'ps' ? 'PS5' : 'Xbox'} · ${devName(d)}`], gfx: [T('Grafik', 'Graphics'), `${g.name.replace('Call of Duty: ', '')} · ${st.plat === 'ps' ? 'PS5' : 'Xbox'}`], info: ['Info', T('CAO Konsole v', 'CAO Console v') + VERSION] }[st.tab];
  $('#hdT').textContent = head[0]; $('#hdS').textContent = head[1];
  $('#main').innerHTML = ({ start: renderStart, audio: renderAudio, gfx: renderGfx, info: renderInfo })[st.tab]();
}
function go(tab) { st.tab = tab; save(); render(); window.scrollTo(0, 0); }

document.addEventListener('click', async e => {
  if (e.target.closest('[data-sclose]')) return closeSheet();
  const b = e.target.closest('button, .li'); if (!b) return;
  if (b.dataset.gtile) { if (lpFired) { lpFired = false; return; } return setGame(b.dataset.gtile); }
  if (b.dataset.gnew !== undefined) { sheet = { kind: 'game', id: null }; return renderGameSheet(); }
  if (b.dataset.gvmode) { st.gv.mode = b.dataset.gvmode; save(); return render(); }
  if (b.id === 'gvReset') { st.gv.names = {}; st.gv.img = {}; st.gv.order = []; save(); render(); return toast(T('✓ Zurückgesetzt.', '✓ Reset.')); }
  if (b.id === 'gdImg') return $('#gdFile') && $('#gdFile').click();
  if (b.id === 'gdImgStd' && sheet) { delete st.gv.img[sheet.id]; save(); renderGameSheet(); return render(); }
  if (b.id === 'gdImgNone' && sheet) { st.gv.img[sheet.id] = 'none'; save(); renderGameSheet(); return render(); }
  if ((b.id === 'gdLeft' || b.id === 'gdRight') && sheet) { moveGame(sheet.id, b.id === 'gdLeft' ? -1 : 1); renderGameSheet(); return render(); }
  if (b.id === 'gdDel' && sheet) { sheet.del = true; return renderGameSheet(); }
  if (b.id === 'gdDelYes' && sheet) { const id = sheet.id; st.customGames = st.customGames.filter(c => c.id !== id); const i = GAMES.findIndex(g => g.id === id); if (i >= 0) GAMES.splice(i, 1); st.shared = st.shared.filter(x => x.game !== id); delete st.gv.names[id]; delete st.gv.img[id]; closeSheet(); if (st.game === id) st.game = CGAMES()[0].id; save(); return setGame(st.game); }
  if (b.id === 'gdSave' && sheet) {
    const nm = ($('#gdName') ? $('#gdName').value : '').replace(/[<>\u0000-\u001F]/g, '').trim().slice(0, 30);
    if (sheet.id) { const c = st.customGames.find(x => x.id === sheet.id); if (c && nm) { c.name = nm; const g = GAMES.find(x => x.id === c.id); if (g) g.name = nm; } else if (nm) st.gv.names[sheet.id] = nm; else delete st.gv.names[sheet.id]; save(); closeSheet(); return render(); }
    if (!nm) return toast(T('Bitte einen Namen eingeben.', 'Please enter a name.'));
    if (findGameByCode(nm)) return toast(T('Dieses Spiel gibt es schon.', 'This game already exists.'));
    const id = addCustomGame(nm, $('#gdAudio') ? $('#gdAudio').value : 'own'); closeSheet(); setGame(id); return toast(`✓ <b>${esc(nm)}</b> ${T('angelegt. Profile kommen über „Profil einfügen“.', 'created. Profiles come via “Paste profile”.')}`, 5000);
  }
  if (b.id === 'pShare') return shareProfile();
  if (b.id === 'pPaste') { sheet = { kind: 'paste', txt: '' }; renderPasteSheet(); setTimeout(() => { const t = $('#sdCode'); t && t.focus(); }, 50); return; }
  if (b.id === 'sdOk') return applyPaste();
  if (b.id === 'cdCopy') { const t = $('#cdCode'); try { await navigator.clipboard.writeText(t.value); } catch { t.select(); try { document.execCommand('copy'); } catch {} } return toast(T('✓ Code kopiert.', '✓ Code copied.')); }
  if (b.id === 'cdShare' && sheet && sheet.code) { try { await navigator.share({ text: sheet.code }); } catch {} return; }
  if (b.id === 'pDel') { const s = st.shared.find(x => x.id === st.prof); if (!s) return; if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = T('Wirklich löschen?', 'Really delete?'); return; } st.shared = st.shared.filter(x => x.id !== s.id); st.prof = ''; save(); setGame(st.game); return toast(`„${esc(s.name)}“ ${T('gelöscht.', 'deleted.')}`); }
  if (b.dataset.tab) return go(b.dataset.tab);
  if (b.dataset.go) return go(b.dataset.go);
  if (b.dataset.plat) { st.plat = b.dataset.plat; if (!dev() || dev().id !== st.dev) st.dev = dev().id; meas = null; measFor = null; save(); return render(); }
  if (b.dataset.eqview) { st.eqView = +b.dataset.eqview; save(); return render(); }
  if (b.dataset.ck) { const k = dk(b.dataset.ck); if (st.done[k]) delete st.done[k]; else st.done[k] = 1; save(); return render(); }
  if (b.id === 'langBtn') { CAO_LANG = CAO_LANG === 'en' ? 'de' : 'en'; try { localStorage.setItem('cao-lang', CAO_LANG); } catch {} return render(); }
  if (b.id === 'resetChecks') { Object.keys(st.done).forEach(k => { if (k.startsWith(`${cgame().id}|${st.plat}|v-`)) delete st.done[k]; }); save(); render(); return toast(T('Zurückgesetzt.', 'Reset.')); }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('li')) { e.preventDefault(); e.target.click(); } });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'gdFile' && sheet && t.files && t.files[0]) { const id = sheet.id; resizeImage(t.files[0]).then(u => { st.gv.img[id] = u; save(); renderGameSheet(); render(); }).catch(() => toast(T('Bild konnte nicht geladen werden (JPG oder PNG).', 'Picture could not be loaded (JPG or PNG).'))); return; }
  if (t.id === 'gdAudio') return;
  if (t.id === 'game') { st.game = t.value; const own = profilesFor(cgame().id).own; if (own.length && !own.some(x => x.id === st.prof)) { st.prof = own[0].id; st.variant = false; } }
  else if (t.id === 'dev') { st.dev = t.value; meas = null; measFor = null; }
  else if (t.id === 'prof') { st.prof = t.value; st.variant = false; }
  else if (t.id === 'gameCurve') { st.gameCurve = t.checked; }
  else if (t.id === 'variant') st.variant = t.checked;
  else return;
  save(); render();
});

if (!st.seen130) { st.seen130 = true; save(); setTimeout(() => toast(T('<b>Neu in v1.3.0:</b> Spiele als Bild-Kacheln, eigene Spiele, und Profile teilen & einfügen per Code.', '<b>New in v1.3.0:</b> games as picture tiles, your own games, and share & paste profiles via code.'), 7000), 600); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheet) closeSheet(); });
render();
if (dev().kind === 'geq' || dev().kind === 'app') ensureMeas();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
