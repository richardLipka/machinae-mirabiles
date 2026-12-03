// Kircher's example for the pinned cylinder, MU II lib. IX (1650): the four-voice cantilena printed on p. 313
// and its pinned grid on p. 315. Our own transcription from the e-rara scan (Public Domain Mark).
// Pitches: scientific names (C4 = middle C); values as in the tables (Sb, Mn, Sm, Fs; trailing D = dotted); R = rest.
export const CYLINDRUS = {
  page: 313, scan: 8404359, platePage: 315, plateScan: 8404361, plateBox: [330, 780, 2170, 1980],
  mensura: "duple",
  voices: {
    C: [["B4", "Sb"], ["B4", "Sm"], ["G4", "Fs"], ["A4", "Fs"], ["B4", "Fs"], ["C5", "Fs"], ["D5", "Fs"], ["E5", "Fs"], ["C5", "Sm"], ["A4", "Fs"], ["B4", "Fs"], ["C5", "Fs"], ["D5", "Fs"], ["E5", "Fs"], ["C5", "Fs"], ["B4", "Sm"], ["B4", "Sm"], ["G4", "Fs"], ["A4", "Fs"], ["B4", "Fs"], ["C5", "Fs"], ["D5", "Sm"], ["D4", "Fs"], ["E4", "Fs"], ["F4", "Fs"], ["G4", "Fs"], ["A4", "Fs"], ["B4", "Fs"], ["C5", "Sm"], ["D5", "SmD"], ["C5", "Fs"], ["C5", "Fs"], ["B4", "Sf"], ["C#5", "Sf"], ["D5", "Sb"], ["R", "Mn"], ["A4", "Mn"], ["A4", "Sm"], ["A4", "Sm"], ["A4", "Sm"], ["A4", "Sm"], ["A4", "Fs"], ["G4", "Fs"], ["A4", "Fs"], ["B4", "Fs"], ["A4", "Sm"], ["D5", "Sm"], ["C5", "Fs"], ["D5", "Fs"], ["E5", "Fs"], ["D5", "Fs"], ["C5", "Fs"], ["B4", "Fs"], ["A4", "Fs"], ["G4", "Fs"], ["F#4", "Sm"], ["G4", "Mn"], ["F#4", "Sm"], ["G4", "Sb"]],
    A: [["G4", "Sb"], ["G4", "Mn"], ["G4", "Mn"], ["F4", "Mn"], ["E4", "Mn"], ["G4", "Mn"], ["D4", "Mn"], ["D4", "Mn"], ["D4", "Mn"], ["G4", "Sb"], ["F#4", "Sb"], ["R", "Mn"], ["F4", "Mn"], ["F4", "Sm"], ["F4", "Sm"], ["F4", "Sm"], ["F4", "Sm"], ["F4", "MnD"], ["G4", "Sm"], ["G4", "MnD"], ["E4", "Sm"], ["D4", "Sb"], ["D4", "Sb"]],
    T: [["D4", "Sb"], ["D4", "MnD"], ["B3", "Sm"], ["C4", "Mn"], ["C4", "Mn"], ["D4", "Mn"], ["B3", "Mn"], ["B3", "Mn"], ["A3", "Mn"], ["G3", "Sb"], ["A3", "Sb"], ["R", "Mn"], ["D4", "Mn"], ["D4", "Sm"], ["D4", "Sm"], ["D4", "Sm"], ["D4", "Sm"], ["D4", "MnD"], ["D4", "Sm"], ["E4", "Fs"], ["D4", "Fs"], ["C4", "Fs"], ["D4", "Fs"], ["E4", "Fs"], ["D4", "Fs"], ["C4", "Fs"], ["B3", "Fs"], ["A3", "Sm"], ["B3", "Sm"], ["A3", "Mn"], ["B3", "Sb"]],
    B: [["G3", "Sb"], ["G3", "Mn"], ["G3", "Mn"], ["A3", "Mn"], ["A3", "Mn"], ["G3", "MnD"], ["G3", "Sm"], ["G3", "Mn"], ["F3", "Mn"], ["E3", "Sb"], ["D3", "Sb"], ["R", "Mn"], ["D3", "Mn"], ["D3", "Sm"], ["D3", "Sm"], ["D3", "Sm"], ["D3", "Sm"], ["D3", "MnD"], ["B2", "Sm"], ["C3", "Mn"], ["C3", "Mn"], ["D3", "Sb"], ["G2", "Sb"]],
  },
  // Check against the pinned grid on p. 315: every pin the cantilena gives (one per key and onset; a unison of two
  // voices is one pin) was looked for on the scan. [tactus (1-based), key (0 = F), onset in eighths of the tactus]
  plate: {
    pins: 132, found: 127,
    notFound: [[2, 30, 0], [2, 28, 3], [6, 32, 7.5], [10, 26, 6], [11, 33, 1]],
    // seen on the plate but not in the notation on p. 313
    added: [
      { tactus: 8, key: 25, at: 4, cs: "kolík f♯' (altus) vedle f' — kde notace žádné ♯ nemá", en: "a pin on f♯' (altus) beside f' — where the notation prints no ♯" },
      { tactus: 14, key: 2, at: 0, cs: "závěrečný akord G drží ještě jeden takt (14. řádek)", en: "the final G chord is held one more tactus (row 14)" },
    ],
  },
  uncertain: [
    "C m2/7, m3/6, m11/3: E5 (F5 possible, a short ledger stroke above the head)",
    "A m8–10: F4 (no sign printed; the grid has an f♯' pin in m8)",
    "T m11/7: C4 (B3 possible); T m2/2: B3 (C4 possible); B m10/2: B2 (Bb possible)",
  ],
};
