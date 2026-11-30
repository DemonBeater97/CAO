/* © 2026 MrMaik240 – CAO (Competitive Audio Optimizer). Alle Rechte vorbehalten / All rights reserved. Keine Nutzung für KI-Training / No AI training. Siehe LICENSE. */
// Daten und Rechenfunktionen für CAO. Alle Profile sind eigene Abstimmungen.
const P = (type, f, g, q, on = true) => ({ type, f, g, q, on });
// Sprache: 'de' oder 'en' (gemeinsam mit dem Audio-Labor über localStorage)
let CAO_LANG = (() => { try { return localStorage.getItem('cao-lang') === 'en' ? 'en' : 'de'; } catch { return 'de'; } })();
const T = (d, e) => CAO_LANG === 'en' ? e : d;
const L = (o, k) => (CAO_LANG === 'en' && o && o.en && o.en[k] != null) ? o.en[k] : o[k];
const NOGAIN = { highpass: 'HPQ', lowpass: 'LPQ', notch: 'NO' };
const TYPES = { peak: 'Peaking EQ', lowshelf: 'Low Shelving', highshelf: 'High Shelving', highpass: 'High Pass', lowpass: 'Low Pass', notch: 'Notch' };
const FS = 48000;

const ZONES = [
  { k: 'bass',   name: 'Explosionen & Bass', en: 'Explosions & bass', lo: 30,   hi: 100,  goal: [-10, -5] },
  { k: 'tapp',   name: 'Schritt-Tapp', en: 'Footstep thump',       lo: 125,  hi: 250,  goal: [2, 6] },
  { k: 'hall',   name: 'Raumhall', en: 'Room echo',           lo: 300,  hi: 600,  goal: [-3, 0] },
  { k: 'shot',   name: 'Schuss-Knall', en: 'Gunshot crack',       lo: 2500, hi: 4000, goal: [-3, 0] },
  { k: 'detail', name: 'Schritt-Details', en: 'Footstep detail',    lo: 5000, hi: 8000, goal: [1, 5] }
];

// Erklärung für die drei Sonar-Schieber je Profil
const SLIDER_INFO_EN = {
  bass:   'Raises/lowers everything below ~120 Hz. Minus = quieter explosions, but also pulls down the footstep thump a little.',
  voice:  'Raises the mids around 1–2 kHz. Plus = reloads, gear and voices clearer; echo and gunshots feel quieter.',
  treble: 'Raises everything above ~6 kHz. Plus = clearer footsteps outdoors, too much = harsh.'
};
const SLIDER_INFO = {
  bass:   'Hebt/senkt alles unter ca. 120 Hz. Minus = Explosionen leiser, zieht aber das Schritt-Tapp leicht mit.',
  voice:  'Hebt die Mitte um 1–2 kHz. Plus = Nachladen, Ausrüstung und Stimmen deutlicher, Hall und Knall wirken leiser.',
  treble: 'Hebt alles ab ca. 6 kHz. Plus = Schritte im Freien klarer, zu viel = scharf.'
};

const PROFILES = [
  { id: 'mw4steps', games: ['mw4', 'dmz', 'warzone'], name: 'MW4 Schritte 10', tag: 'Neueste · Nov 2026', tagColor: '#c9a0ff', short: 'Auf Basis des aktuellen MW4-Spieltons', latest: true,
    en: { name: 'MW4 Footsteps 10', tag: 'Latest · Nov 2026', short: 'Based on the current MW4 game audio', note: 'Newest profile, built from a live measurement of the current MW4 game audio (multiplayer, Warzone, DMZ). Deep rumble and explosion boom out, footsteps raised in three places: thump (200 Hz), detail (900 Hz) and click & direction (4 kHz). Calmer highs so gunshots aren’t harsh. Tested in Warzone, multiplayer, ranked and DMZ. Smart Volume in Sonar on (0.25).',
      tips: ['Explosions too loud → point 3 (120 Hz) down, max −3', 'Footsteps too thin → point 4 (200 Hz) up, max +5', 'Gunshots too sharp → point 8 (2.4 kHz) down, max −3', 'Distant footsteps too quiet → point 9 (4 kHz) up, max +4.5', 'Arctis Nova Pro Wireless and INZONE E9: these four are already maxed out (how MrMaik240 plays)', 'Don’t touch points 1, 2, 7 and the Q values. One change per match, 0.5–1 dB at a time.'] },
    note: 'Neuestes Profil, gebaut aus einer Live-Messung des aktuellen MW4-Spieltons (Multiplayer, Warzone, DMZ). Tiefes Rumpeln und Explosions-Wumms raus, Schritte an drei Stellen rauf: Stampfen (200 Hz), Detail (900 Hz) sowie Klick und Richtung (4 kHz). Ruhigere Höhen, damit Schüsse nicht stechen. Getestet in Warzone, Multiplayer, Ranked und DMZ. Smart-Lautstärke in Sonar an (0,25).',
    points: [P('highpass',30,0,0.707), P('lowshelf',75,-6,0.7), P('peak',120,-1.5,1.2), P('peak',200,4,1), P('peak',350,-1,1.5), P('peak',550,1.5,2), P('peak',900,3.5,2), P('peak',2400,-1.5,2), P('peak',4000,3.5,1.5), P('highshelf',9000,-2,0.7)],
    sliders: { bass: -0.5, voice: 1, treble: 1 },
    tips: ['Explosionen zu laut → Punkt 3 (120 Hz) runter, höchstens −3', 'Schritte zu dünn → Punkt 4 (200 Hz) rauf, höchstens +5', 'Schüsse zu scharf → Punkt 8 (2,4 kHz) runter, höchstens −3', 'Schritte weit weg zu leise → Punkt 9 (4 kHz) rauf, höchstens +4,5', 'Arctis Nova Pro Wireless und INZONE E9: diese vier stehen schon auf Maximum (so spielt MrMaik240)', 'Punkt 1, 2, 7 und die Q-Werte nicht anfassen. Pro Runde nur eine Änderung, je 0,5–1 dB.'],
    trick: { C: 0.5, F: 0.7, S: 1, R: 1, SUB: 0.5 } },
  { id: 'told', games: ['bo7'], name: 'Tournament (Original)', tag: 'BO7 · Original', tagColor: '#ffb27a', short: 'Das alte Lieblings-Profil für BO7 und Ranked',
    en: { short: 'The old favourite profile for BO7 and ranked', note: 'MrMaik240’s original Sonar profile, exactly as it was played in Black Ops 7 and ranked. Lots of mids and highs for footsteps, deep bass cut. Tuned for BO7 – in MW4/Warzone use “MW4 Footsteps 10” instead.',
      tips: ['Too sharp after long sessions → treble slider to +1', 'Explosions still too loud → bass slider to −4', 'Point 10 (8.5 kHz) fits the INZONE E9 – with other headphones try −4'] },
    note: 'Das Original-Sonar-Profil von MrMaik240, genau so, wie es in Black Ops 7 und im Ranked gespielt wurde. Viel Mitte und Höhen für Schritte, tiefer Bass gesenkt. Auf BO7 abgestimmt – in MW4/Warzone lieber „MW4 Schritte 10“ nehmen.',
    points: [P('peak',20,-9,0.5), P('peak',62,4,0.9), P('peak',110,-3,0.9), P('lowshelf',230,-7,0.7), P('peak',330,8,0.7), P('peak',840,-4,0.9), P('peak',1400,5,0.7), P('peak',2400,-7,2.1), P('peak',5000,9,0.7), P('peak',8500,-7,4.3)],
    sliders: { bass: -3, voice: 4.5, treble: 2 }, hasCorr: true, noGrade: true,
    tips: ['Nach langen Runden zu scharf → Höhen-Regler auf +1', 'Explosionen noch zu laut → Bass-Regler auf −4', 'Punkt 10 (8,5 kHz) passt zum INZONE E9 – mit anderen Kopfhörern −4 testen'],
    trick: null },
  { id: 'gta6', games: ['gta6'], name: 'GTA 6 Demon', tag: 'Empfohlen · MrMaik240', tagColor: '#ff7a1a', short: 'Weniger Bass-Wumms, klare Stimmen und Schritte',
    en: { tag: 'Recommended · MrMaik240', short: 'Less bass boom, clear voices and footsteps', note: 'MrMaik240’s GTA 6 profile (Nov 2026), based on the official GTA V Sonar preset and retuned: high pass against rumble, less low-mid boom, explosions and engines calmer, voices and footsteps (4 kHz) clearer. In Sonar set game genre to “Other” and Smart Volume to 0.3.',
      tips: ['Explosions or engines too loud → bass slider to −2', 'Voices too quiet (cutscenes, phone calls) → voice slider to +2', 'Too sharp after long sessions → point 8 (4 kHz) to +2'] },
    note: 'Das GTA-6-Profil von MrMaik240 (Nov 2026), aufgebaut auf dem offiziellen GTA-V-Preset aus Sonar und neu abgestimmt: High Pass gegen Rumpeln, weniger Dröhnen in den unteren Mitten, Explosionen und Motoren ruhiger, Stimmen und Schritte (4 kHz) klarer. In Sonar als Spiel-Genre „Andere“ wählen und Smart-Lautstärke auf 0,3.',
    points: [P('highpass',30,0,0.707), P('peak',62,2,1.4), P('peak',125,0.5,1.4), P('peak',250,1.5,1.4), P('peak',500,-2.5,1.4), P('peak',1000,0.5,1.4), P('peak',2000,-0.5,2), P('peak',4000,3,1.4), P('peak',8000,-1.5,2), P('highshelf',14000,-1,0.7)],
    sliders: { bass: -0.5, voice: 1, treble: 0.5 }, noGrade: true,
    tips: ['Explosionen oder Motoren zu laut → Bass-Regler auf −2', 'Stimmen zu leise (Zwischensequenzen, Telefonate) → Stimme-Regler auf +2', 'Nach langen Abenden zu scharf → Punkt 8 (4 kHz) auf +2'],
    trick: null },
  { id: 'tmw4', games: ['mw4', 'dmz', 'warzone', 'bo7'], name: 'Tournament MW4', tag: 'Eigenes', tagColor: '#5fd3c0', short: 'Viel Schritt-Detail, wenig Wumms',
    en: { tag: 'Own', short: 'Lots of footstep detail, little boom', note: 'Built on Tournament (old), values from Triton, Eclipse and the Rara analysis. For multiplayer and ranked.', variantLabel: 'Test variant “quieter explosions”',
      tips: ['Explosions annoying → try the variant (bass −0.5 / voice +1 / treble +1)', 'Footsteps behind walls too quiet → point 3 (180 Hz) to +7', 'Gunshots too sharp → point 7 (3.2 kHz) to −4'] },
    note: 'Aufbau von Tournament (alt), Werte aus Triton, Eclipse und Rara-Analyse. Für Multiplayer und Ranked.',
    points: [P('lowshelf',90,-10,0.7), P('peak',20,-6,0.7), P('peak',180,6,1), P('peak',380,-5,1), P('peak',840,-1.5,1), P('peak',1400,1,1), P('peak',3200,-3,1.5), P('peak',6000,5.5,1.4)],
    sliders: { bass: 0, voice: 0, treble: 0 },
    variant: { label: 'Testvariante „Explosionen leiser“', sliders: { bass: -0.5, voice: 1, treble: 1 } },
    tips: ['Explosionen nerven → Variante testen (Bass −0,5 / Stimme +1 / Höhe +1)', 'Schritte hinter Wänden zu leise → Punkt 3 (180 Hz) auf +7', 'Schüsse zu scharf → Punkt 7 (3,2 kHz) auf −4'],
    trick: { C: 0.4, F: 0.6, S: 1, R: 1, SUB: 0.5 } },
  { id: 'triton', games: ['mw4', 'dmz', 'warzone', 'bo7'], name: 'MW4 Triton', tag: 'Ausgewogen', tagColor: '#ff7a1a', short: 'Ausgewogen für Multiplayer',
    en: { tag: 'Balanced', short: 'Balanced for multiplayer', note: 'Tuned to the MW4 sound with room echo and muffled walls. Good for long sessions.',
      tips: ['Enemies behind walls too quiet → point 2 to +6.5', 'Gunshots too sharp → point 5 to −3', 'Everything echoey → point 3 to −4'] },
    note: 'Abgestimmt auf den MW4-Sound mit Raumhall und gedämpften Wänden. Gut für lange Sessions.',
    points: [P('lowshelf',90,-10,0.7), P('peak',170,5.5,1), P('peak',380,-2.5,1), P('peak',2000,1.5,1.2), P('peak',3200,-2,1.5), P('peak',6000,5,1.4), P('highshelf',11000,-2,0.7)],
    sliders: { bass: 0, voice: 0, treble: 0 },
    tips: ['Gegner hinter Wänden zu leise → Punkt 2 auf +6,5', 'Schüsse zu scharf → Punkt 5 auf −3', 'Alles hallig → Punkt 3 auf −4'],
    trick: { C: 0.5, F: 0.7, S: 1, R: 1, SUB: 0.6 } },
  { id: 'eclipse', games: ['mw4', 'dmz', 'warzone', 'bo7'], name: 'MW4 Eclipse', tag: 'Große Karten', tagColor: '#64b5d6', short: 'Schritte stark betont',
    en: { tag: 'Big maps', short: 'Strongly boosted footsteps', note: 'More boom, very clear footsteps. Better for big maps.', tips: ['Explosions boom too much → point 2 to +3', 'Footsteps too muffled → point 5 to +7'] },
    note: 'Mehr Wumms, sehr deutliche Schritte. Eher für große Karten.',
    points: [P('lowshelf',80,-6,0.7), P('peak',180,5,0.9), P('peak',400,-2,1), P('peak',3500,-1.5,1.2), P('peak',6500,5,1.4), P('highshelf',12000,-3,0.7)],
    sliders: { bass: 0, voice: 0, treble: 0 },
    tips: ['Explosionen wummern → Punkt 2 auf +3', 'Schritte zu dumpf → Punkt 5 auf +7'],
    trick: { C: 0.5, F: 0.7, S: 1, R: 1, SUB: 0.6 } },
  { id: 'ssmw4', games: ['mw4', 'dmz', 'warzone'], name: 'SteelSeries MW4 (offiziell)', tag: 'Offiziell', tagColor: '#9aa1a9', short: 'Original-Preset aus Sonar, zum Vergleich',
    en: { tag: 'Official', short: 'Original Sonar preset, for comparison', note: 'The official “COD: Modern Warfare 4” preset from SteelSeries Sonar (GG 123.0), unchanged. Strong footsteps, but three narrow peaks at 2–4 kHz can make gunshots sharp.',
      tips: ['Gunshots too sharp → try “MW4 Hybrid”', 'Explosions too loud → bass slider −3'] },
    note: 'Das offizielle Preset „COD: Modern Warfare 4“ aus SteelSeries Sonar (GG 123.0), unverändert. Starke Schritte, aber drei schmale Spitzen bei 2–4 kHz können Schüsse stechend machen.',
    points: [P('highpass',60,0,0.707), P('peak',125,6,2), P('peak',230,6,2), P('peak',450,-2,3), P('peak',1400,3,3), P('peak',2240,5,8), P('peak',2890,6,10), P('peak',4000,3,8), P('peak',8000,6,0.707)],
    sliders: { bass: 0, voice: 0, treble: 0 },
    tips: ['Schüsse zu scharf → „MW4 Hybrid“ testen', 'Explosionen zu laut → Bass-Regler −3'],
    trick: null },
  { id: 'hybrid', games: ['mw4', 'dmz', 'warzone', 'bo7'], name: 'MW4 Hybrid', tag: 'Vorgänger', tagColor: '#8f86a8', short: 'Schritte vom Offiziellen, ruhige Schüsse wie Tournament',
    en: { tag: 'Previous', short: 'Footsteps from the official one, calm gunshots like Tournament', note: 'Footstep range (125/230 Hz) and high pass from the official SteelSeries preset, plus Tournament’s calm gunshot area and less boom.',
      tips: ['Footsteps too weak → point 4 (230 Hz) to +6', 'Too dull → point 9 (8 kHz) to +6', 'Gunshots still sharp → point 8 (3.4 kHz) to −4'] },
    note: 'Schritt-Bereich (125/230 Hz) und High Pass vom offiziellen SteelSeries-Preset, dazu die ruhigen Schüsse von Tournament und weniger Wumms.',
    points: [P('highpass',60,0,0.707), P('lowshelf',90,-5,0.7), P('peak',125,4,2), P('peak',230,5,2), P('peak',450,-3,3), P('peak',1400,2,3), P('peak',2890,2,10), P('peak',3400,-3,1.5), P('peak',8000,5,0.707)],
    sliders: { bass: 0, voice: 0, treble: 0 },
    tips: ['Schritte zu schwach → Punkt 4 (230 Hz) auf +6', 'Zu dumpf → Punkt 9 (8 kHz) auf +6', 'Schüsse noch scharf → Punkt 8 (3,4 kHz) auf −4'],
    trick: null },
  { id: 'story', games: ['story'], name: 'Kampagne', tag: 'Story', tagColor: '#9aa1a9', short: 'Voller Klang, mehr Wumms',
    en: { name: 'Campaign', short: 'Full sound, more boom', note: 'For campaign and movies: barely any changes, a bit more bass and sparkle.' },
    note: 'Für Kampagne und Filme: kaum Eingriffe, etwas mehr Bass und Glanz.',
    points: [P('lowshelf',70,2,0.7), P('peak',300,-1,1), P('peak',3000,1,1), P('highshelf',10000,1.5,0.7)],
    sliders: { bass: 0, voice: 0, treble: 0 },
    tips: [], trick: null },
  // ---------- Eigene Profile für andere Spiele (Startpunkte aus Community-Guides, eigene Abstimmung) ----------
  { id: 'bf6', games: ['bf6', 'wardogs'], name: 'BF6 Frontline', tag: 'Battlefield', tagColor: '#e0a33a', short: 'Explosionen runter, Schritte rauf',
    en: { short: 'Explosions down, footsteps up', note: 'For Battlefield 6 (and WARDOGS): big cut for explosions, tanks and helicopters, footsteps at 200 Hz and 6 kHz clearly forward, gunshot crack at 3 kHz a bit softer. In game: War Tapes mix.',
      tips: ['Tanks/explosions still too much → point 1 to −12', 'Footsteps on concrete too quiet → point 6 (6 kHz) to +6', 'Everything sharp after long rounds → point 7 to −3'] },
    note: 'Für Battlefield 6 (und WARDOGS): Explosionen, Panzer und Hubschrauber stark gesenkt, Schritte bei 200 Hz und 6 kHz deutlich nach vorne, Schuss-Knall bei 3 kHz etwas weicher. Im Spiel: Mix „War Tapes“.',
    points: [P('lowshelf',100,-10,0.7), P('peak',200,6.5,1.1), P('peak',450,-2.5,1), P('peak',1400,1,1), P('peak',3000,-3,1.4), P('peak',6000,5,1.4), P('highshelf',11000,-2,0.7)],
    sliders: { bass: 0, voice: 0, treble: 0 },
    tips: ['Panzer/Explosionen noch zu viel → Punkt 1 auf −12', 'Schritte auf Beton zu leise → Punkt 6 (6 kHz) auf +6', 'Nach langen Runden alles scharf → Punkt 7 auf −3'],
    trick: null },
  { id: 'r6', games: ['r6'], name: 'Siege Breach', tag: 'Rainbow Six', tagColor: '#7aa7e8', short: 'Schritte über und unter dir',
    en: { short: 'Footsteps above and below you', note: 'For Rainbow Six Siege X: footsteps carry their body at 100–500 Hz – important for floors above and below you. Breach and explosion boom cut hard, surface detail at 3.6 kHz and edge at 7.6 kHz slightly raised. In game: dynamic range low (Night Mode).',
      tips: ['Breaches too loud → point 1 to −12 and point 2 to +4', 'Footsteps upstairs too muffled → point 3 (260 Hz) to +5', 'Drones/gadgets too quiet → point 5 (3.6 kHz) to +3'] },
    note: 'Für Rainbow Six Siege X: Schritte haben ihren Körper bei 100–500 Hz – wichtig für Stockwerke über und unter dir. Breach- und Explosions-Wumms stark gesenkt, Oberflächen-Detail bei 3,6 kHz und Kante bei 7,6 kHz leicht angehoben. Im Spiel: Dynamikumfang niedrig (Nachtmodus).',
    points: [P('lowshelf',80,-12,0.7), P('peak',150,5,1.2), P('peak',260,4,1.2), P('peak',1000,-1,1), P('peak',3600,2,1.4), P('peak',7600,3.5,1.6), P('highshelf',12000,-2,0.7)],
    sliders: { bass: 0, voice: 0, treble: 0 },
    tips: ['Breaches zu laut → Punkt 1 auf −12 lassen und Punkt 2 auf +4', 'Schritte von oben zu dumpf → Punkt 3 (260 Hz) auf +5', 'Drohnen/Gadgets zu leise → Punkt 5 (3,6 kHz) auf +3'],
    trick: null },
  { id: 'arc', games: ['arc'], name: 'ARC Raider', tag: 'ARC Raiders', tagColor: '#5fbf8f', short: 'Schritte und Looten auf Distanz',
    en: { short: 'Footsteps and looting at distance', note: 'For ARC Raiders: footsteps sit at 200–400 Hz (body) and 6–10 kHz (detail) – both raised. ARC machines and explosions only moderately lowered so you can still hear drones coming. Highs up to 10 kHz for distant footsteps.',
      tips: ['Highs too sharp on bright headphones → points 5 and 6 −1 each', 'ARC drones too quiet → point 1 to −5', 'Footsteps indoors too muffled → point 2 (225 Hz) to +5.5'] },
    note: 'Für ARC Raiders: Schritte liegen bei 200–400 Hz (Körper) und 6–10 kHz (Detail) – beides angehoben. ARC-Maschinen und Explosionen nur mäßig gesenkt, damit du Drohnen noch kommen hörst. Höhen bis 10 kHz für entfernte Schritte.',
    points: [P('lowshelf',90,-7,0.7), P('peak',225,4.5,1.2), P('peak',380,2.5,1.8), P('peak',1175,1,2), P('peak',6750,5.5,2), P('peak',9700,3.5,2.5)],
    sliders: { bass: 0, voice: 0, treble: 0 },
    tips: ['Höhen bei hellen Kopfhörern zu scharf → Punkt 5 und 6 je −1', 'ARC-Drohnen zu leise → Punkt 1 auf −5', 'Schritte drinnen zu dumpf → Punkt 2 (225 Hz) auf +5,5'],
    trick: null },
  { id: 'valorant', games: ['valorant'], name: 'Valorant HRTF', tag: 'Valorant', tagColor: '#ff5a64', short: 'Für HRTF abgestimmt, klare Schritte',
    en: { short: 'Tuned for HRTF, clear footsteps', note: 'For Valorant with HRTF on: deep bass cut, footstep weight at 125 Hz, definition at 2.6 kHz and texture at 4.6–6.2 kHz raised. Slight roll-off above 10 kHz – less fatigue from the many ability sounds.',
      tips: ['Ability sounds too shrill → point 7 to −3', 'Footsteps too thin → point 2 (125 Hz) to +6', 'Walking enemies too quiet → point 5 (4.6 kHz) to +6'] },
    note: 'Für Valorant mit HRTF an: tiefer Bass gesenkt, Schritt-Gewicht bei 125 Hz, Klarheit bei 2,6 kHz und Struktur bei 4,6–6,2 kHz angehoben. Ab 10 kHz leicht abgesenkt – weniger anstrengend bei den vielen Fähigkeiten-Sounds.',
    points: [P('lowshelf',70,-10,0.7), P('peak',125,5.5,1.2), P('peak',720,2.5,2), P('peak',2600,3,1.3), P('peak',4600,5,1.6), P('peak',6200,4,2), P('highshelf',10000,-2,0.7)],
    sliders: { bass: 0, voice: 0, treble: 0 },
    tips: ['Fähigkeiten zu schrill → Punkt 7 auf −3', 'Schritte zu dünn → Punkt 2 (125 Hz) auf +6', 'Gehende Gegner zu leise → Punkt 5 (4,6 kHz) auf +6'],
    trick: null },
  { id: 'cs2', games: ['cs2'], name: 'CS2 Crisp', tag: 'Counter-Strike', tagColor: '#e8c25a', short: 'Schritt-Anschlag klar, kein Wumms',
    en: { short: 'Clear footstep attack, no boom', note: 'For Counter-Strike 2: footstep attack and surface sound sit at 1.5–3.5 kHz, metal details (ladders, defuse) at 4–8 kHz – both raised. HE grenades, AWP and C4 cut below 100 Hz. In game the “Natural” profile is enough, as CAO already does the “Crisp” part.',
      tips: ['Footsteps too sharp → point 5 (3.2 kHz) to +1.5', 'Ladder/defuse too quiet → point 6 (5.5 kHz) to +4.5', 'Grenades still too loud → point 1 to −11'] },
    note: 'Für Counter-Strike 2: Schritt-Anschlag und Untergrund liegen bei 1,5–3,5 kHz, Metall-Details (Leitern, Entschärfen) bei 4–8 kHz – beides angehoben. HE-Granaten, AWP und C4 unter 100 Hz gesenkt. Im Spiel reicht das Profil „Natürlich“, denn CAO übernimmt schon den „Crisp“-Teil.',
    points: [P('lowshelf',100,-9,0.7), P('peak',250,2.5,1), P('peak',500,-1.5,1), P('peak',2000,3,1.2), P('peak',3200,2.5,1.5), P('peak',5500,3.5,1.6), P('highshelf',10000,-1.5,0.7)],
    sliders: { bass: 0, voice: 0, treble: 0 },
    tips: ['Schritte zu spitz → Punkt 5 (3,2 kHz) auf +1,5', 'Leiter/Entschärfen zu leise → Punkt 6 (5,5 kHz) auf +4,5', 'Granaten noch zu laut → Punkt 1 auf −11'],
    trick: null }
];

// Bewertung je Spiel: gleiche Frequenzbereiche, aber andere Ziele und Namen (CoD = Standard)
const GAME_ZONES = {
  // MW4, DMZ, Warzone: Bereiche aus der Messung des aktuellen MW4-Spieltons (Nov 2026), Werte absolut statt relativ zu 1 kHz
  mw4: { bass: { lo: 30, hi: 100, goal: [-10, -4], name: 'Explosionen & Rumpeln', en: 'Explosions & rumble' }, tapp: { lo: 150, hi: 250, goal: [2, 6], name: 'Schritt-Stampfen', en: 'Footstep thump' }, hall: { lo: 700, hi: 1200, goal: [2, 6], name: 'Schritt-Detail', en: 'Footstep detail' }, shot: { lo: 2000, hi: 2800, goal: [-3, 1], name: 'Schuss-Schärfe', en: 'Gunshot harshness' }, detail: { lo: 3500, hi: 5000, goal: [2, 6], name: 'Klick & Richtung', en: 'Click & direction' } },
  dmz: { bass: { lo: 30, hi: 100, goal: [-10, -4], name: 'Explosionen & Rumpeln', en: 'Explosions & rumble' }, tapp: { lo: 150, hi: 250, goal: [2, 6], name: 'Schritt-Stampfen', en: 'Footstep thump' }, hall: { lo: 700, hi: 1200, goal: [2, 6], name: 'Schritt-Detail', en: 'Footstep detail' }, shot: { lo: 2000, hi: 2800, goal: [-3, 1], name: 'Schuss-Schärfe', en: 'Gunshot harshness' }, detail: { lo: 3500, hi: 5000, goal: [2, 6], name: 'Klick & Richtung', en: 'Click & direction' } },
  warzone: { bass: { lo: 30, hi: 100, goal: [-10, -4], name: 'Explosionen & Rumpeln', en: 'Explosions & rumble' }, tapp: { lo: 150, hi: 250, goal: [2, 6], name: 'Schritt-Stampfen', en: 'Footstep thump' }, hall: { lo: 700, hi: 1200, goal: [2, 6], name: 'Schritt-Detail', en: 'Footstep detail' }, shot: { lo: 2000, hi: 2800, goal: [-3, 1], name: 'Schuss-Schärfe', en: 'Gunshot harshness' }, detail: { lo: 3500, hi: 5000, goal: [2, 6], name: 'Klick & Richtung', en: 'Click & direction' } },
  bf6:      { bass: { goal: [-12, -6] }, tapp: { goal: [2, 6] }, hall: { goal: [-4, 0] }, shot: { goal: [-4, -1] }, detail: { goal: [2, 6] } },
  wardogs:  { bass: { goal: [-12, -6] }, tapp: { goal: [2, 6] }, hall: { goal: [-4, 0] }, shot: { goal: [-4, -1] }, detail: { goal: [2, 6] } },
  r6:       { bass: { goal: [-12, -6], name: 'Explosionen & Breaches', en: 'Explosions & breaches' }, tapp: { goal: [3, 7] }, hall: { goal: [0, 3], name: 'Schritt-Körper', en: 'Footstep body' }, shot: { goal: [0, 3], name: 'Schritt-Oberfläche', en: 'Footstep surface' }, detail: { goal: [1, 4] } },
  arc:      { bass: { goal: [-9, -4], name: 'Explosionen & ARC', en: 'Explosions & ARC' }, tapp: { goal: [1, 5] }, hall: { goal: [0, 3], name: 'Schritt-Körper', en: 'Footstep body' }, shot: { goal: [-2, 1] }, detail: { goal: [2, 5] } },
  valorant: { bass: { goal: [-10, -5] }, tapp: { goal: [1, 5] }, hall: { goal: [-1, 2], name: 'Mitten', en: 'Mids' }, shot: { goal: [1, 4], name: 'Schritt-Klarheit', en: 'Footstep clarity' }, detail: { goal: [2, 5] } },
  gta6:     { bass: { goal: [-3, 2] }, tapp: { goal: [-1, 2] }, hall: { goal: [-2, 1] }, shot: { goal: [-2, 1] }, detail: { goal: [1, 4] } },
  story:    { bass: { goal: [0, 3] }, tapp: { goal: [-1, 1] }, hall: { goal: [-2, 0] }, shot: { goal: [-1, 2] }, detail: { goal: [-1, 2] } },
  cs2:      { bass: { goal: [-12, -6], name: 'Granaten & AWP', en: 'Grenades & AWP' }, tapp: { goal: [-1, 3] }, hall: { goal: [-3, 0] }, shot: { goal: [1, 5], name: 'Schritt-Anschlag', en: 'Footstep attack' }, detail: { goal: [1, 5], name: 'Metall-Details', en: 'Metal details' } }
};
const ZONES_ABS = ['mw4', 'dmz', 'warzone'];
const zonesFor = gid => ZONES.map(z => ({ ...z, ...((GAME_ZONES[gid] || {})[z.k] || {}) }));
const profilesFor = gid => { const own = PROFILES.filter(p => (p.games || []).includes(gid)); return { own, other: PROFILES.filter(p => !own.includes(p)) }; };


const DEFAULT_HEADPHONES = [
  { id: 'e9', name: 'Sony INZONE E9', bauart: 'In-Ear', verbindung: 'Kabel', builtIn: true, winLoudness: true,
    corr: [P('peak',2400,-3,2), P('peak',8500,-7,4.3)], patch: { mw4steps: { 2: -3, 3: 5, 7: -3, 8: 4.5 } },
    vol: 'Eher leise. Test: In-Ears aus den Ohren nehmen und baumeln lassen – dann solltest du kaum noch etwas hören. Zu laut macht müde und überdeckt leise Schritte.',
    measured: {"name": "Sony INZONE E9", "source": "elrics.squig.link", "filters": [{"type": "peak", "f": 800, "g": 1, "q": 2, "on": true}, {"type": "peak", "f": 2400, "g": -1.7, "q": 1.3, "on": true}, {"type": "peak", "f": 3300, "g": 1.4, "q": 2, "on": true}, {"type": "peak", "f": 4200, "g": 5.6, "q": 1.5, "on": true}, {"type": "peak", "f": 6300, "g": -3.1, "q": 2, "on": true}, {"type": "peak", "f": 7800, "g": 6, "q": 2, "on": true}, {"type": "peak", "f": 9500, "g": -6, "q": 2, "on": true}], "preamp": 0}, useMeasured: false,
    note: 'Eigene Punkte aus einer YouTube-Vorlage. Neu: echte Messung (squig.link) zum Zuschalten.',
    en: { vol: 'Rather quiet. Test: take the in-ears out and let them dangle – you should barely hear anything. Too loud tires you out and masks quiet footsteps.', note: 'Own points from a YouTube template. New: real measurement (squig.link) to switch on.' } },
  { id: 'arctis', name: 'SteelSeries Arctis Nova Pro', bauart: 'Over-Ear geschlossen', verbindung: 'Basisstation', builtIn: true, winLoudness: true,
    corr: [P('peak',9266,-5.2,1.3), P('peak',1478,-2.5,1.17)], patch: { tmw4: { 6: -4.5, 7: 4 }, triton: { 4: -3.5 }, hybrid: { 7: -4.5, 8: 4 }, mw4steps: { 2: -3, 3: 5, 7: -3, 8: 4.5 } },
    vol: 'Headset-Regler um 30.',
    note: 'EQ in der Basisstation bzw. GG-Geräteeinstellungen flach lassen.',
    en: { vol: 'Headset dial around 30.', note: 'Keep the EQ in the base station / GG device settings flat.' } },
  { id: 'omni', name: 'SteelSeries Arctis Nova Pro Omni', bauart: 'Over-Ear geschlossen', verbindung: 'Funk-Dongle', builtIn: true, winLoudness: true,
    corr: [], patch: {}, measured: {"name": "SteelSeries Arctis Nova Pro Omni", "source": "igorslab.de", "filters": [{"type": "lowshelf", "f": 75, "g": 1.8, "q": 0.7, "on": true}, {"type": "peak", "f": 200, "g": -2.6, "q": 1.0, "on": true}, {"type": "peak", "f": 480, "g": 2.2, "q": 1.15, "on": true}, {"type": "peak", "f": 3000, "g": -4.0, "q": 1.45, "on": true}, {"type": "peak", "f": 4100, "g": 2.4, "q": 2.4, "on": true}, {"type": "peak", "f": 8000, "g": -5.5, "q": 4.5, "on": true}, {"type": "peak", "f": 10100, "g": -2.8, "q": 3.0, "on": true}], "preamp": -5}, useMeasured: true,
    vol: 'Headset-Regler um 30, dann nach Gehör.',
    note: 'Messung von igorslab.de (Mai 2026). Der Omni ist bei 6–12 kHz scharf – die Korrektur senkt das ab. EQ in GG / am Headset flach lassen.',
    en: { vol: 'Headset dial around 30, then by ear.', note: 'Measurement from igorslab.de (May 2026). The Omni is sharp at 6–12 kHz – the correction lowers that. Keep the EQ in GG / on the headset flat.' } }
];

const FACTS_EN = [
  ['Triton: sound reacts to rooms', 'MW4 uses Microsoft Triton. Echo depends on the location; walls muffle gunshots, footsteps and proximity chat. Behind walls, mostly the low footstep thump (150–250 Hz) gets through.'],
  ['Footsteps were made quieter', 'After the first beta day (August 2026), Infinity Ward lowered the footstep volume.'],
  ['Reduce tinnitus sound: On', 'Removes the ringing and muffling after nearby explosions.'],
  ['In-game frequency sliders', 'Only active with “Asymmetric hearing compensation” – a hearing aid feature. Leave it off; the EQ comes from CAO.'],
  ['The game mixes in 7.1', 'With 7.1 in game plus virtual surround (Sonar Spatial Audio or HeSuVi) the direction is preserved. 7.1 is required for the channel trick in Equalizer APO.'],
  ['PS5 via capture card', 'PS5 audio goes over HDMI into the capture card and from there through Sonar, so the same EQ applies as on PC. The capture card delays the audio a little – so turn PS5 3D audio off and use stereo in game.'],
  ['No VPN, no region blocker', 'CAO changes Windows sound and – only if you want – the regular MW4 settings file (the same values as the in-game menu, with backup). None of it touches the running game or matchmaking.']
];
const FACTS = [
  ['Triton: Schall reagiert auf Räume', 'MW4 nutzt Microsofts Triton. Hall hängt vom Ort ab, Wände dämpfen Schüsse, Schritte und Proximity-Chat. Hinter Wänden kommt vor allem das tiefe Schritt-Tapp (150–250 Hz) durch.'],
  ['Schritte wurden leiser gemacht', 'Nach dem ersten Beta-Tag (August 2026) hat Infinity Ward die Schritt-Lautstärke gesenkt.'],
  ['Tinnitus-Geräusch reduzieren: An', 'Nimmt das Piepen und Dumpfwerden nach nahen Explosionen weg.'],
  ['Frequenz-Regler im Spiel', 'Nur aktiv mit „Asymmetrischer Hörausgleich“ – eine Hörhilfe. Aus lassen, der EQ kommt aus CAO.'],
  ['Spiel mischt in 7.1', 'Mit 7.1 im Spiel plus Raumklang (Sonar Spatial Audio oder HeSuVi) bleibt die Richtung erhalten. Für den Kanal-Trick in Equalizer APO ist 7.1 Pflicht.'],
  ['PS5 über die Capture Card', 'Der Ton der PS5 läuft über HDMI in die Capture Card und von dort durch Sonar. So gilt derselbe EQ wie am PC. Die Capture Card verzögert den Ton etwas – darum PS5-3D-Audio aus und im Spiel Stereo.'],
  ['Kein VPN, kein Region-Blocker', 'CAO ändert Windows-Sound und – nur wenn du es willst – die normale Einstellungsdatei von MW4 (dieselben Werte wie im Spielmenü, mit Sicherung). Nichts davon greift ins laufende Spiel oder ins Matchmaking ein.']
];

// ---------- Filter-Mathe ----------
function coef(type, f0, g, q) {
  f0 = Math.min(Math.max(f0, 5), FS / 2 - 100); q = Math.max(q || 0.7, 0.05);
  const A = Math.pow(10, g / 40), w = 2 * Math.PI * f0 / FS, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), sa = 2 * Math.sqrt(A) * al;
  if (type === 'highpass') return [(1+c)/2, -(1+c), (1+c)/2, 1+al, -2*c, 1-al];
  if (type === 'lowpass') return [(1-c)/2, 1-c, (1-c)/2, 1+al, -2*c, 1-al];
  if (type === 'notch') return [1, -2*c, 1, 1+al, -2*c, 1-al];
  if (type === 'lowshelf') return [A*((A+1)-(A-1)*c+sa), 2*A*((A-1)-(A+1)*c), A*((A+1)-(A-1)*c-sa), (A+1)+(A-1)*c+sa, -2*((A-1)+(A+1)*c), (A+1)+(A-1)*c-sa];
  if (type === 'highshelf') return [A*((A+1)+(A-1)*c+sa), -2*A*((A-1)+(A+1)*c), A*((A+1)+(A-1)*c-sa), (A+1)-(A-1)*c+sa, 2*((A-1)-(A+1)*c), (A+1)-(A-1)*c-sa];
  return [1+al*A, -2*c, 1-al*A, 1+al/A, -2*c, 1-al/A];
}
function magDb(k, f) {
  const w = 2*Math.PI*f/FS, c1 = Math.cos(w), s1 = Math.sin(w), c2 = Math.cos(2*w), s2 = Math.sin(2*w);
  const nr = k[0]+k[1]*c1+k[2]*c2, ni = -(k[1]*s1+k[2]*s2), dr = k[3]+k[4]*c1+k[5]*c2, di = -(k[4]*s1+k[5]*s2);
  return 10*Math.log10(Math.max((nr*nr+ni*ni)/(dr*dr+di*di), 1e-12));
}
function sliderPoints(s) {
  const out = [];
  if (+s.bass) out.push(P('lowshelf', 120, +s.bass, 0.7));
  if (+s.voice) out.push(P('peak', 1500, +s.voice, 0.8));
  if (+s.treble) out.push(P('highshelf', 6000, +s.treble, 0.7));
  return out;
}
// Kopfhörer-Korrektur: gemessene Daten (falls geladen) oder eigene Punkte.
// Sonar hat nur 10 Punkte – dort werden die stärksten Korrekturen genommen, die noch Platz haben.
function hpCorr(hp, route, slots) {
  if (!hp) return [];
  const useMeas = hp.measured && hp.useMeasured !== false && Array.isArray(hp.measured.filters) && hp.measured.filters.length;
  let c = (useMeas ? hp.measured.filters : hp.corr) || [];
  if (useMeas) c = c.filter(p => +p.f >= (hp.bauart === 'In-Ear' ? 250 : 60) && +p.f <= 12000 && Math.abs(+p.g) >= 1).map(p => ({ ...p, g: Math.max(-6, Math.min(6, +p.g)) }));
  if (route !== 'apo' && c.length > slots) c = [...c].sort((a, b) => Math.abs(b.g) - Math.abs(a.g)).slice(0, Math.max(0, slots));
  return c;
}
// Endgültige Punkte für Profil + Kopfhörer (Patch + Korrektur)
function finalPoints(profile, hp, route) {
  const pts = profile.points.map((p, i) => {
    const x = { ...p, src: 'profil' };
    const patch = hp && hp.patch && hp.patch[profile.id];
    if (patch && patch[i] !== undefined) { x.orig = x.g; x.g = patch[i]; x.src = 'angepasst'; }
    return x;
  });
  if (profile.hasCorr) return pts;
  const meas = hp && hp.measured && hp.useMeasured !== false;
  return pts.concat(hpCorr(hp, route, 10 - pts.length).map(p => ({ ...p, src: meas ? 'messung' : 'kopfhoerer' })));
}
function responseFn(points, sliders) {
  const fl = points.filter(p => p.on !== false).concat(sliderPoints(sliders || {})).map(p => coef(p.type, +p.f, +p.g, +p.q));
  return f => fl.reduce((a, k) => a + magDb(k, f), 0);
}
function zoneValues(points, sliders, gid) {
  const r = responseFn(points, sliders), ref = ZONES_ABS.includes(gid) ? 0 : r(1000);
  return (gid ? zonesFor(gid) : ZONES).map(z => { let s = 0; for (let i = 0; i < 12; i++) s += r(z.lo * Math.pow(z.hi / z.lo, i / 11)) - ref; return s / 12; });
}
function gradeOf(v, z) {
  const d = v < z.goal[0] ? z.goal[0] - v : v > z.goal[1] ? v - z.goal[1] : 0;
  if (d < 0.25) { const mid = (z.goal[0] + z.goal[1]) / 2, half = (z.goal[1] - z.goal[0]) / 2; return Math.abs(v - mid) <= half * 0.6 ? 4 : 3; }
  return d < 1 ? 2 : d < 3 ? 1 : 0;
}
const GRADES_DE = ['Schlecht', 'Schwach', 'Okay', 'Gut', 'Perfekt'], GRADES_EN = ['Poor', 'Weak', 'Okay', 'Good', 'Perfect'];
const GRADES = new Proxy([], { get: (_, k) => (CAO_LANG === 'en' ? GRADES_EN : GRADES_DE)[k] });
function totalLabel(t) { const n = CAO_LANG === 'en' ? ['Poor', 'Weak', 'Okay', 'Good', 'Top'] : ['Schlecht', 'Schwach', 'Okay', 'Gut', 'Top']; const i = t >= 18 ? 4 : t >= 14 ? 3 : t >= 10 ? 2 : t >= 6 ? 1 : 0; return [n[i], i]; }

// ---------- Equalizer-APO-Konfiguration ----------
function apoConfig({ profile, hp, sliders, trick, hesuvi, rk }) {
  const pts = finalPoints(profile, hp, 'apo').filter(p => p.on !== false).concat(sliderPoints(sliders));
  // Vorverstärkung aus dem echten Höchstwert der Kurve, damit nichts übersteuert
  const r = responseFn(pts, {});
  let maxBoost = 0; for (let i = 0; i < 400; i++) maxBoost = Math.max(maxBoost, r(20 * Math.pow(1000, i / 399)));
  const code = { peak: 'PK', lowshelf: 'LSC', highshelf: 'HSC' };
  const room = rk && rk.on;
  const lines = [
    '# Competitive Audio Optimizer',
    `# Profile: ${L(profile, 'name')} | Headphones: ${hp ? hp.name : '-'} | ${new Date().toLocaleString(CAO_LANG === 'en' ? 'en-GB' : 'de-DE')}`,
    `Preamp: ${(-maxBoost - 0.5 - (room ? 3 : 0)).toFixed(1)} dB`
  ];
  const bass = rk && rk.bass != null ? rk.bass : 50;
  if (trick) {
    // Bass (SUB) kommt beim Raumklang erst beim Zusammenmischen dazu – sonst hier
    const sub = room ? 1 : +(bass / 100).toFixed(2);
    lines.push('# Channel trick: front and center quieter (own gun), side/rear full. Needs 7.1 in game.');
    lines.push(`Copy: L=${trick.F}*L R=${trick.F}*R C=${trick.C}*C SUB=${sub}*SUB RL=${trick.R}*RL RR=${trick.R}*RR SL=${trick.S}*SL SR=${trick.S}*SR`);
  }
  if (room) SPATIAL.apoLines({ bass, upmix: !!rk.upmix }).forEach(l => lines.push(l));
  pts.forEach((p, i) => lines.push(NOGAIN[p.type] ? `Filter ${i + 1}: ON ${NOGAIN[p.type]} Fc ${+p.f} Hz Q ${(+p.q).toFixed(3)}` : `Filter ${i + 1}: ON ${code[p.type] || 'PK'} Fc ${+p.f} Hz Gain ${(+p.g).toFixed(1)} dB Q ${(+p.q).toFixed(2)}`));
  if (!room && trick && hesuvi) lines.push('Include: HeSuVi\\hesuvi.txt');
  return lines.join('\r\n') + '\r\n';
}

// ---------- Profile aus dem Audio-Labor ----------
const LAB_STORE = 'audio-labor-mw4-v9';
const LAB_COLORS = ['#5fd3c0', '#ff7a1a', '#64b5d6', '#c58af9', '#ffd166', '#ff6b9d', '#7ccf6b', '#f4a261'];
function labProfiles() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(LAB_STORE) || 'null'); } catch {}
  if (!s || !Array.isArray(s.profiles)) return [];
  const builtin = new Set(['tmw4', 'triton', 'eclipse', 'story']);
  return s.profiles.filter(p => p && p.kind === 'sonar' && Array.isArray(p.points) && !builtin.has(p.id) && !String(p.id).startsWith('g-')).map(p => {
    const sl = Array.isArray(p.sliders) ? p.sliders : [0, 0, 0];
    return {
      id: 'lab:' + p.id, lab: true, games: Array.isArray(p.games) ? p.games : ['mw4', 'dmz', 'bo7'], name: p.name, tag: p.own ? T('Labor · eigenes', 'Lab · own') : T('Labor', 'Lab'), tagColor: LAB_COLORS[((p.c % 8) + 8) % 8],
      short: labWhat(p), note: labWhat(p) + T(' Bearbeiten kannst du es im Audio-Labor.', ' You can edit it in the Audio Lab.'), hasCorr: !!p.hasCorr,
      points: p.points.filter(x => x.on !== false).slice(0, 10).map(x => P(x.type in TYPES ? x.type : 'peak', +x.f || 1000, +x.g || 0, +x.q || 0.7)),
      sliders: { bass: +sl[0] || 0, voice: +sl[1] || 0, treble: +sl[2] || 0 },
      tips: [], trick: { C: 0.5, F: 0.7, S: 1, R: 1, SUB: 0.6 }
    };
  });
}

// Beschreibungen der Labor-Vorlagen auf Englisch (eigene Texte bleiben, wie sie sind)
const LAB_WHAT_EN = {
  triton: 'Claude’s suggestion. Balanced, for multiplayer and long sessions.',
  eclipse: 'Rebuild of Rara Eclipse. Strongly boosted footsteps, good for Warzone.',
  tiem: 'Your rework from 23 Oct. E9 correction already included.',
  talt: 'Your previous profile. Lots of boost in the mids.',
  rarason: 'Rara Eclipse original rebuilt in 5 Sonar points (about 1 dB off). Very strong thump range.',
  tmw4: 'Your new profile: structure of Tournament (old), values from Triton, Eclipse and Rara. Tuned for the E9.',
  rara: 'Original from the Rara app. For comparison only, not for Sonar.'
};
function labWhat(p) { return (CAO_LANG === 'en' && LAB_WHAT_EN[p.id] && !p.own) ? LAB_WHAT_EN[p.id] : (p.what || ''); }

// ---------- Gemessener Spielton (relativ, ohne EQ) ----------
// Aus einer Multiplayer-Aufnahme von MW4 (Nov 2026), Leistungsspektrum, 1/6 Oktave gemittelt, lautester Bereich = 0 dB.
// Zeigt, wo das Spiel laut ist (links: Explosionen) und wo leise (rechts: Schritt-Details). Gilt auch für DMZ und Warzone.
const GAME_SPECTRUM = { mw4: [[20,-4.2], [23,-3.5], [27,-3.3], [31,-2.5], [36,-1.9], [41,-1.0], [47,0.0], [55,-1.1], [63,-2.1], [73,-3.5], [84,-4.8], [97,-6.6], [112,-8.2], [130,-9.5], [150,-10.4], [173,-11.0], [200,-12.6], [231,-13.4], [267,-14.0], [308,-14.1], [356,-14.4], [411,-15.3], [474,-15.3], [548,-16.2], [632,-13.9], [730,-17.7], [843,-18.9], [974,-21.0], [1125,-21.8], [1299,-23.2], [1500,-23.6], [1732,-24.3], [2000,-25.9], [2310,-27.2], [2667,-27.9], [3080,-28.7], [3557,-29.8], [4107,-30.7], [4743,-31.5], [5477,-32.2], [6325,-34.1], [7303,-35.4], [8434,-36.8], [9739,-38.5], [11247,-40.6], [12988,-42.1], [14998,-44.1], [17319,-50.8]] };
GAME_SPECTRUM.dmz = GAME_SPECTRUM.warzone = GAME_SPECTRUM.mw4;

// ---------- Spiele ----------
// audio: '71' = Spiel liefert echtes 7.1 · 'own' = eigener Raumklang im Spiel · 'stereo' = nur Stereo
const GAMES = [
  { id: 'mw4', name: 'Call of Duty: MW4', en: { name: 'Call of Duty: MW4' }, audio: '71', plat: ['pc', 'ps', 'xbox'], opt: { file: 's.1.0.cod26.txt', label: 'MW4' } },
  { id: 'dmz', name: 'Call of Duty: MW4 – DMZ', audio: '71', plat: ['pc', 'ps', 'xbox'], opt: { file: 's.1.0.cod26.txt', label: 'MW4' } },
  { id: 'warzone', name: 'Call of Duty: Warzone', audio: '71', plat: ['pc', 'ps', 'xbox'], opt: { file: 's.1.0.cod26.txt', label: 'MW4 / Warzone' } },
  { id: 'bo7', name: 'Call of Duty: Black Ops 7', audio: '71', plat: ['pc', 'ps', 'xbox'], opt: { file: 's.1.0.cod25.txt1', label: 'BO7' } },
  { id: 'bf6', name: 'Battlefield 6', audio: 'own', plat: ['pc', 'ps', 'xbox'] },
  { id: 'r6', name: 'Rainbow Six Siege X', audio: 'own', plat: ['pc', 'ps', 'xbox'] },
  { id: 'arc', name: 'ARC Raiders', audio: 'own', plat: ['pc', 'ps', 'xbox'] },
  { id: 'wardogs', name: 'WARDOGS', audio: 'own', plat: ['pc'] },
  { id: 'valorant', name: 'Valorant', audio: 'own', plat: ['pc', 'ps', 'xbox'] },
  { id: 'cs2', name: 'Counter-Strike 2', audio: 'own', plat: ['pc'] },
  { id: 'gta6', name: 'GTA 6', audio: 'own', plat: ['ps', 'xbox'] },
  { id: 'story', name: 'Story-Spiele / Filme', en: { name: 'Story games / movies' }, audio: 'stereo', plat: ['pc'] }
];
const AUDIO_TYPE = {
  '71': { de: 'echtes 7.1', en: 'true 7.1', cls: 'c71' },
  own: { de: 'eigener Raumklang', en: 'own surround', cls: 'cown' },
  stereo: { de: 'nur Stereo', en: 'stereo only', cls: 'cst' }
};
const GAME_FACTS = {
  dmz: [
    ['Gleiche Datei wie der Multiplayer', 'DMZ nutzt die Einstellungsdatei von MW4 (s.1.0.cod26.txt). Grafik-Änderungen im Game Optimizer gelten für beide Modi.'],
    ['Ruhiger spielen, mehr hören', 'In DMZ entscheidet oft, wer den anderen zuerst hört. Musik aus, Dialoge lauter (Aufträge und Infos kommen über Sprache).'],
    ['Umgebungs-Sprachchat', 'Gegner in der Nähe hören, was du sagst – keine Pläne oder Positionen laut besprechen.'],
    ['Sound-Profile', 'Das neueste Profil „MW4 Schritte 10“ ist auch in DMZ getestet. Musik aus, Dialoge hier lauter lassen.']
  ],
  warzone: [
    ['Gleiche Datei wie MW4', 'Warzone nutzt die Einstellungsdatei von MW4 (s.1.0.cod26.txt). Grafik-Änderungen im Game Optimizer gelten für MW4, DMZ und Warzone.'],
    ['Gleicher Sound wie MW4', 'Warzone läuft auf dem MW4-Ton. Darum passt das neueste Profil „MW4 Schritte 10“ – es wurde auch in Warzone getestet.'],
    ['Erst Warzone, dann Ranked', 'Klingt es in Warzone gut, passt es meist auch im Multiplayer und Ranked – Warzone ist mit großen Karten und vielen Explosionen der härteste Test.']
  ],
  bf6: [
    ['Eigener Kopfhörer-Mix', 'Battlefield 6 mischt selbst für Kopfhörer (Soundsystem „Kopfhörer“). Sonar Spatial Audio und CAO-Raumklang aus lassen.'],
    ['War Tapes', 'Der Audio-Mix „War Tapes“ gilt als der mit der klarsten Ortung. Musik auf 0, Tinnitus-Effekt auf 0.'],
    ['Sound-Profil', 'Eigenes Profil „BF6 Frontline“: Explosionen und Fahrzeuge runter, Schritte bei 200 Hz und 6 kHz rauf. Startpunkt – nach Gefühl mit den Tipps feinjustieren.']
  ],
  r6: [
    ['Sound ist alles', 'In Siege hörst du Gegner durch Wände, Böden und Decken. Dynamikumfang „Niedrig (Nachtmodus)“ hebt leise Geräusche an – das nutzen fast alle Profis.'],
    ['Eigene 3D-Ortung', 'Siege ortet selbst in 3D. Zusätzlicher Raumklang (Windows Sonic, Sonar, CAO) macht Schritte oft ungenauer – aus lassen oder bewusst nur eins nutzen.'],
    ['Sound-Profil', 'Eigenes Profil „Siege Breach“: Schritt-Körper 100–500 Hz für Stockwerke über und unter dir, Breaches stark gesenkt.']
  ],
  arc: [
    ['Nachtmodus', 'ARC Raiders hat einen Nachtmodus für den Dynamikumfang. An = Schritte, Looten und entfernte ARC-Drohnen werden lauter, Explosionen leiser.'],
    ['Eigene Ortung', 'Das Spiel ortet selbst. Windows-Raumklang, Sonar Spatial Audio und CAO-Raumklang aus – sonst wird doppelt gerechnet.'],
    ['Sound-Profil', 'Eigenes Profil „ARC Raider“: Schritte bei 200–400 Hz und 6–10 kHz, ARC-Maschinen nur mäßig gesenkt. Mit diesem Profil den Nachtmodus auch mal aus testen.']
  ],
  wardogs: [
    ['Nur PC (Early Access)', 'WARDOGS ist seit September 2026 im Early Access auf PC. PS5 und Xbox sind erst für 2028 angekündigt.'],
    ['3D Spatial Audio', 'Das Spiel hat einen eigenen 3D-Raumklang. An lassen und dafür Windows/Sonar/CAO-Raumklang aus.'],
    ['Sound-Profil', 'Nutzt „BF6 Frontline“ (ähnlicher Militär-Shooter mit Fahrzeugen). Noch nicht eigens für WARDOGS geprüft.']
  ],
  bo7: [
    ['Eigene Datei', 'Black Ops 7 nutzt die Einstellungsdatei s.1.0.cod25.txt1. Warzone läuft inzwischen über MW4 und hat jetzt einen eigenen Eintrag.'],
    ['Spiel mischt in 7.1', 'Wie MW4: Im Spiel 7.1 wählen, dann Raumklang über Sonar Spatial Audio oder CAO-Raumklang – oder Stereo ohne Raumklang.'],
    ['Sound-Profil', '„Tournament (Original)“ ist das alte Lieblings-Profil von MrMaik240, mit dem BO7 und Ranked gespielt wurden. Die MW4-Profile passen hier weniger gut, weil BO7 anders abgemischt ist.']
  ],
  valorant: [
    ['Eigener Raumklang im Spiel', 'Valorant hat eine eigene Raumklang-Berechnung (Einstellungen → Audio → HRTF). Nutze entweder die oder Sonar/CAO-Raumklang – nie beides, sonst verschwimmt die Richtung.'],
    ['Ausgabe', 'Windows und Sonar auf Stereo lassen, Spatial Audio in Sonar aus.'],
    ['Sound-Profil', 'Eigenes Profil „Valorant HRTF“ – passend zu HRTF an. Kein zusätzlicher Raumklang.']
  ],
  cs2: [
    ['Eigener Raumklang im Spiel', 'CS2 berechnet Raumklang selbst (Audio-Einstellungen, „Erweiterte 3D-Audioverarbeitung“). Dann Sonar Spatial Audio und CAO-Raumklang aus.'],
    ['Ausgabe', 'Im Spiel Kopfhörer / Stereo wählen.'],
    ['Sound-Profil', 'Eigenes Profil „CS2 Crisp“: Schritt-Anschlag 1,5–3,5 kHz und Metall-Details rauf, Granaten runter.']
  ],
  gta6: [
    ['Plattform', 'GTA 6 gibt es seit 19.11.2026 nur für PS5 und Xbox – eine PC-Version ist noch nicht erschienen.'],
    ['Raumklang', 'Auf der PS5 soll GTA 6 Sonys 3D-Audio unterstützen, bestätigt ist das nicht überall. 3D-Audio an und aus vergleichen.'],
    ['Sound-Profil', '„GTA 6 Demon“ von MrMaik240: aus dem GTA-V-Preset von Sonar gebaut, nach Gehör abgestimmt. Weniger Wumms, klarere Stimmen.']
  ],
  story: [
    ['Nur Stereo', 'Viele Story-Spiele, Videos und Musik liefern nur Stereo. Raumklang kann daraus keine echte Richtung machen.'],
    ['Hochrechnen', 'Auf der Seite Raumklang kannst du Stereo auf 7.1 hochrechnen – klingt räumlicher, nur für Stimmung.']
  ]
};
const GAME_FACTS_EN = {
  dmz: [
    ['Same file as multiplayer', 'DMZ uses the MW4 settings file (s.1.0.cod26.txt). Graphics changes in the Game Optimizer apply to both modes.'],
    ['Play quieter, hear more', 'In DMZ, whoever hears the other first often wins. Music off, dialogue louder (missions and intel come through voice).'],
    ['Proximity chat', 'Nearby enemies hear what you say – don’t discuss plans or positions out loud.'],
    ['Sound profiles', 'The newest profile “MW4 Footsteps 10” was tested in DMZ too. Music off, keep dialogue louder here.']
  ],
  warzone: [
    ['Same file as MW4', 'Warzone uses the MW4 settings file (s.1.0.cod26.txt). Graphics changes in the Game Optimizer apply to MW4, DMZ and Warzone.'],
    ['Same sound as MW4', 'Warzone runs on the MW4 audio. That’s why the newest profile “MW4 Footsteps 10” fits – it was tested in Warzone too.'],
    ['Warzone first, then ranked', 'If it sounds good in Warzone, it usually fits multiplayer and ranked too – with big maps and lots of explosions, Warzone is the toughest test.']
  ],
  bf6: [
    ['Own headphone mix', 'Battlefield 6 mixes for headphones itself (sound system “Headphones”). Keep Sonar Spatial Audio and CAO surround off.'],
    ['War Tapes', 'The “War Tapes” audio mix is considered the clearest for positioning. Music to 0, tinnitus SFX to 0.'],
    ['Sound profile', 'Own profile “BF6 Frontline”: explosions and vehicles down, footsteps at 200 Hz and 6 kHz up. A starting point – fine-tune with the tips.']
  ],
  r6: [
    ['Sound is everything', 'In Siege you hear enemies through walls, floors and ceilings. Dynamic range “Low (Night Mode)” raises quiet sounds – almost every pro uses it.'],
    ['Own 3D positioning', 'Siege positions in 3D itself. Extra surround (Windows Sonic, Sonar, CAO) often makes footsteps less precise – keep it off or deliberately use only one.'],
    ['Sound profile', 'Own profile “Siege Breach”: footstep body at 100–500 Hz for floors above and below you, breaches cut hard.']
  ],
  arc: [
    ['Night mode', 'ARC Raiders has a night mode for dynamic range. On = footsteps, looting and distant ARC drones get louder, explosions quieter.'],
    ['Own positioning', 'The game positions sound itself. Windows spatial sound, Sonar Spatial Audio and CAO surround off – otherwise it’s processed twice.'],
    ['Sound profile', 'Own profile “ARC Raider”: footsteps at 200–400 Hz and 6–10 kHz, ARC machines only moderately lowered. With this profile, also try night mode off.']
  ],
  wardogs: [
    ['PC only (Early Access)', 'WARDOGS has been in Early Access on PC since September 2026. PS5 and Xbox are announced for 2028.'],
    ['3D Spatial Audio', 'The game has its own 3D surround. Keep it on and turn Windows/Sonar/CAO surround off.'],
    ['Sound profile', 'Uses “BF6 Frontline” (similar military shooter with vehicles). Not yet checked specifically for WARDOGS.']
  ],
  bo7: [
    ['Own file', 'Black Ops 7 uses the settings file s.1.0.cod25.txt1. Warzone now runs on MW4 and has its own entry.'],
    ['The game mixes in 7.1', 'Like MW4: choose 7.1 in game, then surround via Sonar Spatial Audio or CAO surround – or stereo without surround.'],
    ['Sound profile', '“Tournament (Original)” is MrMaik240’s old favourite profile that BO7 and ranked were played with. The MW4 profiles fit less well here because BO7 is mixed differently.']
  ],
  valorant: [
    ['Own surround in game', 'Valorant has its own surround processing (Settings → Audio → HRTF). Use either that or Sonar/CAO surround – never both, or the direction gets blurry.'],
    ['Output', 'Keep Windows and Sonar on stereo, Spatial Audio in Sonar off.'],
    ['Sound profile', 'Own profile “Valorant HRTF” – matched to HRTF on. No extra surround.']
  ],
  cs2: [
    ['Own surround in game', 'CS2 does its own surround processing (audio settings, “Advanced 3D Audio Processing”). Then turn Sonar Spatial Audio and CAO surround off.'],
    ['Output', 'Choose headphones / stereo in game.'],
    ['Sound profile', 'Own profile “CS2 Crisp”: footstep attack 1.5–3.5 kHz and metal details up, grenades down.']
  ],
  gta6: [
    ['Platform', 'GTA 6 has been out since Nov 19, 2026 on PS5 and Xbox only – no PC version yet.'],
    ['Surround', 'On PS5, GTA 6 is said to support Sony’s 3D Audio, but not every source confirms it. Compare 3D Audio on and off.'],
    ['Sound profile', '“GTA 6 Demon” by MrMaik240: built from Sonar’s GTA V preset, tuned by ear. Less boom, clearer voices.']
  ],
  story: [
    ['Stereo only', 'Many story games, videos and music only deliver stereo. Surround cannot turn that into real direction.'],
    ['Upmix', 'On the Surround page you can upmix stereo to 7.1 – sounds roomier, just for atmosphere.']
  ]
};
