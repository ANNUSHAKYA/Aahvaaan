const PHRASE_MAP: Record<string, string> = {
  namaste: 'नमस्ते',
  shri: 'श्री',
  shrimati: 'श्रीमती',
  smt: 'श्रीमती',
  late: 'स्वर्गीय',
  and: 'और',
  weds: 'संग',
  sang: 'संग',
  haldi: 'हल्दी',
  mehendi: 'मेहंदी',
  mehndi: 'मेहंदी',
  sangeet: 'संगीत',
  vivaah: 'विवाह',
  vivah: 'विवाह',
  phere: 'फेरे',
  baraat: 'बारात',
  barat: 'बारात',
  reception: 'स्वागत समारोह',
  roka: 'रोका',
  tilak: 'तिलक',
  sagai: 'सगाई',
  engagement: 'सगाई',
  anand: 'आनंद',
  karaj: 'कारज',
  nikah: 'निकाह',
  walima: 'वलीमा',
  ananya: 'अनन्या',
  kabir: 'कबीर',
  aarav: 'आरव',
  divya: 'दिव्या',
  sharma: 'शर्मा',
  mehta: 'मेहता',
  verma: 'वर्मा',
  gupta: 'गुप्ता',
  kapoor: 'कपूर',
  singh: 'सिंह',
  kaur: 'कौर',
  jaipur: 'जयपुर',
  udaipur: 'उदयपुर',
  delhi: 'दिल्ली',
  mumbai: 'मुंबई',
  palace: 'पैलेस',
  gardens: 'गार्डन्स',
  hotel: 'होटल',
  mandir: 'मंदिर',
  gurudwara: 'गुरुद्वारा',
  family: 'परिवार',
  parivar: 'परिवार',
};

const INDEP_VOWELS: Array<[string, string]> = [
  ['aa', 'आ'],
  ['ai', 'ऐ'],
  ['au', 'औ'],
  ['ee', 'ई'],
  ['oo', 'ऊ'],
  ['a', 'अ'],
  ['i', 'इ'],
  ['u', 'उ'],
  ['e', 'ए'],
  ['o', 'ओ'],
];

const MATRAS: Array<[string, string]> = [
  ['aa', 'ा'],
  ['ai', 'ै'],
  ['au', 'ौ'],
  ['ee', 'ी'],
  ['oo', 'ू'],
  ['a', ''],
  ['i', 'ि'],
  ['u', 'ु'],
  ['e', 'े'],
  ['o', 'ो'],
];

const CONSONANTS: Array<[string, string]> = [
  ['ksh', 'क्ष'],
  ['gya', 'ज्ञ'],
  ['kh', 'ख'],
  ['gh', 'घ'],
  ['ch', 'च'],
  ['chh', 'छ'],
  ['jh', 'झ'],
  ['th', 'थ'],
  ['dh', 'ध'],
  ['ph', 'फ'],
  ['bh', 'भ'],
  ['sh', 'श'],
  ['ng', 'ं'],
  ['ny', 'न्य'],
  ['k', 'क'],
  ['g', 'ग'],
  ['j', 'ज'],
  ['t', 'त'],
  ['d', 'द'],
  ['n', 'न'],
  ['p', 'प'],
  ['f', 'फ'],
  ['b', 'ब'],
  ['m', 'म'],
  ['y', 'य'],
  ['r', 'र'],
  ['l', 'ल'],
  ['v', 'व'],
  ['w', 'व'],
  ['s', 'स'],
  ['h', 'ह'],
  ['z', 'ज़'],
];

function transliterateWord(rawWord: string): string {
  if (!rawWord) return '';
  if (/[\u0900-\u097F]/.test(rawWord)) return rawWord;
  if (!/[a-zA-Z]/.test(rawWord)) return rawWord;

  const lower = rawWord.toLowerCase();
  if (PHRASE_MAP[lower]) return PHRASE_MAP[lower];

  let i = 0;
  let out = '';
  let prevWasConsonant = false;

  while (i < lower.length) {
    const slice = lower.slice(i);

    if (prevWasConsonant) {
      if (slice.startsWith('n') && i + 1 < lower.length && !'aeiou'.includes(lower[i + 1])) {
        out += 'ं';
        i += 1;
        prevWasConsonant = false;
        continue;
      }
      const matra = MATRAS.find(([rom]) => slice.startsWith(rom));
      if (matra) {
        out += matra[1];
        i += matra[0].length;
        prevWasConsonant = false;
        continue;
      }
    }

    const cons = CONSONANTS.find(([rom]) => slice.startsWith(rom));
    if (cons) {
      if (prevWasConsonant && i > 0) {
        out += '्';
      }
      out += cons[1];
      i += cons[0].length;
      prevWasConsonant = true;
      continue;
    }

    const vowel = INDEP_VOWELS.find(([rom]) => slice.startsWith(rom));
    if (vowel) {
      out += vowel[1];
      i += vowel[0].length;
      prevWasConsonant = false;
      continue;
    }

    out += rawWord[i];
    i += 1;
    prevWasConsonant = false;
  }

  return out;
}

/**
 * Lightweight phonetic Roman-to-Devanagari helper for names, ceremonies, and venues.
 */
export function transliterateToDevanagari(input: string): string {
  if (!input || !input.trim()) return '';
  return input
    .split(/(\s+|[.,&!?\-/]+)/)
    .map((token) => (/^[a-zA-Z]+$/.test(token) ? transliterateWord(token) : token))
    .join('');
}
