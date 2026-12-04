// The verses the Eureka is known to have made in 1845, as printed: the only public-domain record of its
// vocabulary. Our transcription from the page images (archive.org). `words` are the forms on the drums;
// `printed` keeps the print where it differs (a misprint is emended, with the reason).

const ATH921 = {
  src: "The Athenæum no. 921, 21 June 1845, p. 621",
  page: "https://archive.org/details/sim_athenaeum-uk_1845-06-21_921/page/n20/mode/1up",
};
const ATH922 = {
  src: "The Athenæum no. 922, 28 June 1845, p. 638 (P. A. Nuttall)",
  page: "https://archive.org/details/sim_athenaeum-uk_1845-06-28_922/page/n13/mode/1up",
};

const v = (id, from, n, text, extra = {}) => ({ id, ...from, n, text, words: text.toLowerCase().replace(/\.$/, "").split(" "), ...extra });

export const VERSES = [
  // "The actual verses produced in my presence are the following" (a correspondent of the Athenæum)
  v("a1", ATH921, 1, "Horrida sponsa reis promittunt tempora densa."),
  v("a2", ATH921, 2, "Sontia tela bonis causabunt agmina crebra.", {
    printed: "Sontia tela bonis causabunt agmina creba.",
    emend: {
      cs: "Tisk má „creba“, slovo, které neexistuje; tentýž dopisovatel otiskl o pět řádků níž „crebra“ (verš 7). Jde o tiskovou chybu.",
      en: "The print has “creba”, which is not a word; the same correspondent printed “crebra” five lines below (verse 7). A misprint.",
    },
  }),
  v("a3", ATH921, 3, "Bellica vota modis promulgant crimina fusca."),
  v("a4", ATH921, 4, "Aspera pila patet depromunt prælia quædam."),
  v("a5", ATH921, 5, "Effera sponsa fere confirmant vincula nequam."),
  v("a6", ATH921, 6, "Barbara tela reis præmonstrant nubila dura."),
  v("a7", ATH921, 7, "Horrida vota bonis progignunt jurgia crebra."),
  v("a8", ATH921, 8, "Sontia castra modis prositant somnia fusca."),
  v("a9", ATH921, 9, "Trucida regna quidem conquirunt opera cara."),
  // "I will take four of the verses produced by this machine as illustrative of my position"
  v("n1", ATH922, 1, "Aspera fræna cito promittunt nubila mœsta."),
  v("n2", ATH922, 2, "Lurida verba malis corradunt vincula dira."),
  v("n3", ATH922, 3, "Bellica facta domi prænarrant tempora fusca."),
  v("n4", ATH922, 4, "Impia sacra focis depromunt fulgura mira."),
];

// Clark's own example with his own translation, as quoted by Sharples (2023, §4) from the Clark archive.
export const CLARK = v("clark", {
  src: "J. Clark, quoted by P. Sharples 2023, §4",
  page: "https://arxiv.org/abs/2301.05570",
}, null, "Martia castra foris prænarrant prœlia multa.", {
  trans: {
    cs: "Clarkův překlad: „martial encampments foreshow many oppositions abroad“ (válečné tábory předpovídají mnohé střety v cizině).",
    en: "Clark’s translation: “martial encampments foreshow many oppositions abroad”.",
  },
});

// The scansion printed above the nine verses of 21 June 1845.
export const PRINTED_SCANSION = "— ⏑ ⏑ | — ⏑ ⏑ | — — | — — | — ⏑ ⏑ | — —";

// The tablet on the front of the machine, "above the line of verse" (ILN 19 July 1845, p. 37): four lines of
// Gray's Elegy and eight of Clark's own.
export const TABLET = [
  "Full many a gem, of purest ray serene,",
  "The dark, unfathom’d caves of ocean bear,",
  "And many a flower is born to blush unseen,",
  "And waste its fragrance on the desert air.",
  "Full many a thought, of character sublime,",
  "Conceived in darkness, here shall be unrolled,",
  "The mystery of number and of time",
  "Is here displayed in characters of gold.",
  "Transcribe each line composed by this machine,",
  "‘Record the fleeting thoughts as they arise;’",
  "A line, once lost, may ne’er again be seen,",
  "‘A thought, once flown, perhaps for ever flies.’",
];
