/* CAO – Profile teilen / einfügen (Code-Format CAO1)
 * Läuft im PC-Programm (Electron) und in der Konsolen-App (Browser/Android).
 * Braucht für die Signaturprüfung tweetnacl (window.nacl bzw. require('tweetnacl')).
 *
 * Aufbau:  CAO1.<daten>.<signatur oder ->.<prüfsumme>
 *   daten     = base64url(JSON)  – nur Zahlen und kurze Texte
 *   signatur  = base64url(Ed25519) über "CAO1.<daten>" – nur offizielle Profile
 *   prüfsumme = CRC32 (8 Hex-Zeichen) über alles davor
 */
(function (root) {
  'use strict';
  const VERSION = 'CAO1';
  // Öffentlicher Schlüssel für "Offiziell von MrMaik240" (der geheime bleibt nur bei Maik)
  const OFFICIAL_PUBKEY = 'GLIrukQKaUhlhREOMeXwK6zzqFJAEwjsFaVOLyGzR6c';
  const OFFICIAL_NAME = 'MrMaik240';

  const TYPES = { PK: 'peak', LS: 'lowshelf', HS: 'highshelf', HP: 'highpass', LP: 'lowpass', NO: 'notch' };
  const TYPE_BACK = { peak: 'PK', lowshelf: 'LS', highshelf: 'HS', highpass: 'HP', lowpass: 'LP', notch: 'NO' };
  const LIM = { fMin: 20, fMax: 20000, gMax: 12, qMin: 0.1, qMax: 10, maxFilters: 20, preMin: -24, preMax: 6, sliderMax: 12, textMax: 40, codeMax: 4000 };

  // ---------- Hilfen ----------
  const CRC_T = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(str) { const b = utf8(str); let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC_T[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return ((c ^ 0xFFFFFFFF) >>> 0).toString(16).toUpperCase().padStart(8, '0'); }
  function utf8(s) { return new TextEncoder().encode(s); }
  function b64u(bytes) { let s = ''; for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64u(s) { if (!/^[A-Za-z0-9_-]*$/.test(s)) throw new Error('bad'); s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const bin = atob(s); const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; }
  const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
  function cleanText(s, max) { if (typeof s !== 'string') return ''; return s.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, max || LIM.textMax); }
  function num(x) { return typeof x === 'number' && isFinite(x); }
  function nacl() { return root.nacl || (typeof require === 'function' ? require('tweetnacl') : null); }

  // ---------- Prüfung ----------
  // gibt {ok:true, profile} oder {ok:false, errors:[...]} zurück
  function validate(d) {
    const e = [];
    if (!d || typeof d !== 'object' || Array.isArray(d)) return { ok: false, errors: ['format'] };
    const name = cleanText(d.n), game = cleanText(d.g, 40), by = cleanText(d.by || '', 30);
    if (!name) e.push('name');
    if (!game) e.push('game');
    if (!Array.isArray(d.f) || d.f.length < 1 || d.f.length > LIM.maxFilters) e.push('filters_count');
    const filters = [];
    (Array.isArray(d.f) ? d.f : []).forEach((x, i) => {
      if (!Array.isArray(x) || x.length < 4) { e.push('filter_' + (i + 1)); return; }
      const [t, f, g, q] = x; const type = TYPES[t];
      const okF = num(f) && f >= LIM.fMin && f <= LIM.fMax;
      const okG = num(g) && Math.abs(g) <= LIM.gMax;
      const okQ = num(q) && q >= LIM.qMin && q <= LIM.qMax;
      if (!type || !okF || !okG || !okQ) { e.push('filter_' + (i + 1)); return; }
      filters.push({ type, f: Math.round(f), g: (type === 'highpass' || type === 'lowpass' || type === 'notch') ? 0 : r1(g), q: r2(q), on: x[4] !== 0 });
    });
    let preamp = 0;
    if (d.pre !== undefined) { if (!num(d.pre) || d.pre < LIM.preMin || d.pre > LIM.preMax) e.push('preamp'); else preamp = r1(d.pre); }
    let sliders = null;
    if (d.sl !== undefined) {
      if (!Array.isArray(d.sl) || d.sl.length !== 3 || !d.sl.every(v => num(v) && Math.abs(v) <= LIM.sliderMax)) e.push('sliders');
      else sliders = { bass: r1(d.sl[0]), voice: r1(d.sl[1]), high: r1(d.sl[2]) };
    }
    const allowed = ['v', 'n', 'g', 'by', 'f', 'pre', 'sl'];
    Object.keys(d).forEach(k => { if (!allowed.includes(k)) e.push('unknown_' + k.slice(0, 10)); });
    if (e.length) return { ok: false, errors: e };
    return { ok: true, profile: { name, game, by, filters, preamp, sliders } };
  }

  // ---------- Erzeugen ----------
  function payloadOf(p) {
    const d = { v: 1, n: cleanText(p.name), g: cleanText(p.game, 40) };
    if (p.by) d.by = cleanText(p.by, 30);
    d.f = (p.filters || []).map(x => { const a = [TYPE_BACK[x.type] || 'PK', Math.round(x.f), r1(x.g || 0), r2(x.q || 0.7)]; if (x.on === false) a.push(0); return a; });
    if (p.preamp) d.pre = r1(p.preamp);
    if (p.sliders) d.sl = [r1(p.sliders.bass || 0), r1(p.sliders.voice || 0), r1(p.sliders.high || 0)];
    const v = validate(d); if (!v.ok) throw new Error('Profil ungültig: ' + v.errors.join(', '));
    return d;
  }
  // Code für ein Profil erzeugen; secretKey (64 Byte, nur im Signier-Werkzeug) optional
  function encode(p, secretKey) {
    const head = VERSION + '.' + b64u(utf8(JSON.stringify(payloadOf(p))));
    let sig = '-';
    if (secretKey) { const n = nacl(); sig = b64u(n.sign.detached(utf8(head), secretKey)); }
    const body = head + '.' + sig;
    return body + '.' + crc32(body);
  }

  // ---------- Einlesen ----------
  // Ergebnis: {ok, profile, official, errors}
  function decode(code) {
    if (typeof code !== 'string') return { ok: false, errors: ['format'] };
    code = code.replace(/\s+/g, '');
    if (!code) return { ok: false, errors: ['empty'] };
    if (code.length > LIM.codeMax) return { ok: false, errors: ['too_long'] };
    const parts = code.split('.');
    if (parts.length !== 4 || parts[0] !== VERSION) return { ok: false, errors: ['format'] };
    const [ver, data, sig, crc] = parts;
    if (crc32(ver + '.' + data + '.' + sig) !== crc.toUpperCase()) return { ok: false, errors: ['checksum'] };
    let d; try { d = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(unb64u(data))); } catch (x) { return { ok: false, errors: ['format'] }; }
    const v = validate(d); if (!v.ok) return v;
    let official = false;
    if (sig !== '-') {
      try {
        const n = nacl(); const pk = unb64u(OFFICIAL_PUBKEY);
        official = !!(n && pk.length === 32 && n.sign.detached.verify(utf8(ver + '.' + data), unb64u(sig), pk));
      } catch (x) { official = false; }
      if (!official) return { ok: false, errors: ['signature'] };
    }
    if (official) v.profile.by = OFFICIAL_NAME;
    return { ok: true, profile: v.profile, official, errors: [] };
  }

  const MSG = {
    empty: ['Kein Code eingefügt.', 'No code pasted.'],
    too_long: ['Der Code ist zu lang.', 'The code is too long.'],
    format: ['Das ist kein gültiger CAO-Code.', 'This is not a valid CAO code.'],
    checksum: ['Code ungültig – er wurde verändert oder nicht vollständig kopiert.', 'Invalid code – it was changed or not copied completely.'],
    signature: ['Die Signatur stimmt nicht – Profil wird abgelehnt.', 'Signature does not match – profile rejected.'],
    name: ['Profilname fehlt.', 'Profile name missing.'], game: ['Spielname fehlt.', 'Game name missing.'],
    filters_count: ['Anzahl der EQ-Punkte ungültig (1–20).', 'Invalid number of EQ points (1–20).'],
    preamp: ['Vorverstärkung außerhalb des erlaubten Bereichs.', 'Preamp out of range.'],
    sliders: ['Regler-Werte ungültig.', 'Invalid slider values.']
  };
  function message(err, en) { const i = en ? 1 : 0; if (/^filter_\d+$/.test(err)) return (en ? 'EQ point ' : 'EQ-Punkt ') + err.split('_')[1] + (en ? ' is out of range.' : ' liegt außerhalb des erlaubten Bereichs.'); if (/^unknown_/.test(err)) return en ? 'Code contains unknown data.' : 'Code enthält unbekannte Daten.'; return (MSG[err] || MSG.format)[i]; }

  const api = { VERSION, LIM, encode, decode, validate, message, crc32, OFFICIAL_NAME };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CAOShare = api;
})(typeof window !== 'undefined' ? window : globalThis);
