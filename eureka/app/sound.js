// The sounds of the machine, with Web Audio: the pinned cylinder ("a cylinder in the interior of the machine
// performs the National Anthem" while the verse is composed), the audible notice before decomposition, and the
// worm and fly that regulate the weight. The melody of the anthem is the traditional one (public domain), in
// G major, three-four time. "Fly not yet", played while the verse is taken apart, is not reconstructed yet.

let ctx = null;
const audio = () => (ctx ??= new (window.AudioContext || window.webkitAudioContext)());

const NOTE = { G4: 392, A4: 440, "F#4": 369.99, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, G3: 196, D4: 293.66 };
// [note, beats]
export const ANTHEM = [
  ["G4", 1], ["G4", 1], ["A4", 1], ["F#4", 1.5], ["G4", 0.5], ["A4", 1],
  ["B4", 1], ["B4", 1], ["C5", 1], ["B4", 1.5], ["A4", 0.5], ["G4", 1],
  ["A4", 1], ["G4", 1], ["F#4", 1], ["G4", 3],
  ["D5", 1], ["D5", 1], ["D5", 1], ["D5", 1.5], ["C5", 0.5], ["B4", 1],
  ["C5", 1], ["C5", 1], ["C5", 1], ["C5", 1.5], ["B4", 0.5], ["A4", 1],
  ["B4", 1], ["C5", 0.5], ["B4", 0.5], ["A4", 0.5], ["G4", 0.5],
  ["B4", 1.5], ["C5", 0.5], ["D5", 1],
  ["E5", 0.5], ["C5", 0.5], ["B4", 1], ["A4", 1], ["G4", 3],
];
export const ANTHEM_BEATS = ANTHEM.reduce((a, [, b]) => a + b, 0); // 42 = fourteen bars

let playing = [];
export function stopAll() {
  playing.forEach(n => { try { n.stop(); } catch { /* already stopped */ } });
  playing = [];
}

// a plucked steel tongue: a sine with an octave partial and a fast decay
function pluck(freq, t, dur, gain = 0.18) {
  const a = audio();
  const g = a.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0008, t + Math.max(0.25, dur * 1.4));
  g.connect(a.destination);
  for (const [mul, lvl] of [[1, 1], [2, 0.35], [4.2, 0.08]]) {
    const o = a.createOscillator();
    const og = a.createGain();
    o.type = "sine"; o.frequency.value = freq * mul; og.gain.value = lvl;
    o.connect(og).connect(g);
    o.start(t); o.stop(t + Math.max(0.3, dur * 1.5));
    playing.push(o);
  }
}

// The anthem over `seconds` of real time.
export function playAnthem(seconds) {
  const a = audio();
  if (a.state === "suspended") a.resume();
  const beat = seconds / ANTHEM_BEATS;
  let t = a.currentTime + 0.05, b = 0;
  for (const [n, len] of ANTHEM) {
    pluck(NOTE[n], t, len * beat);
    if (b % 3 === 0) pluck(b % 6 === 0 ? NOTE.G3 : NOTE.D4, t, beat * 2, 0.07);   // a bass tongue on the bar
    t += len * beat; b += len;
  }
}

export function bell() {
  const a = audio();
  if (a.state === "suspended") a.resume();
  const t = a.currentTime + 0.02;
  for (const [f, lvl] of [[1318.5, 0.16], [3320, 0.05], [2105, 0.06]]) {
    const o = a.createOscillator(), g = a.createGain();
    o.frequency.value = f;
    g.gain.setValueAtTime(lvl, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 2.2);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + 2.3);
    playing.push(o);
  }
}

// the ratchet of a stave falling or rising
export function click(level = 0.05) {
  const a = audio();
  if (a.state === "suspended") return;
  const t = a.currentTime;
  const buf = a.createBuffer(1, 600, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 90);
  const s = a.createBufferSource(), g = a.createGain();
  s.buffer = buf; g.gain.value = level;
  s.connect(g).connect(a.destination); s.start(t);
}
