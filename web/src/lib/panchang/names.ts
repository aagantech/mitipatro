type Names = { readonly latin: readonly string[]; readonly devanagari: readonly string[] };

/** The 15 tithis of each half; the 15th is Purnima in the bright half and Aunsi in the dark. */
export const TITHIS: Names = {
  latin: [
    "Pratipada",
    "Dwitiya",
    "Tritiya",
    "Chaturthi",
    "Panchami",
    "Shashthi",
    "Saptami",
    "Ashtami",
    "Navami",
    "Dashami",
    "Ekadashi",
    "Dwadashi",
    "Trayodashi",
    "Chaturdashi",
  ],
  devanagari: [
    "प्रतिपदा",
    "द्वितीया",
    "तृतीया",
    "चतुर्थी",
    "पञ्चमी",
    "षष्ठी",
    "सप्तमी",
    "अष्टमी",
    "नवमी",
    "दशमी",
    "एकादशी",
    "द्वादशी",
    "त्रयोदशी",
    "चतुर्दशी",
  ],
};

export const FULL_MOON = { latin: "Purnima", devanagari: "पूर्णिमा" } as const;
export const NEW_MOON = { latin: "Aunsi", devanagari: "औंसी" } as const;

export const PAKSHAS = {
  latin: ["Shukla paksha", "Krishna paksha"],
  devanagari: ["शुक्ल पक्ष", "कृष्ण पक्ष"],
} as const;

export const NAKSHATRAS: Names = {
  latin: [
    "Ashwini",
    "Bharani",
    "Krittika",
    "Rohini",
    "Mrigashira",
    "Ardra",
    "Punarvasu",
    "Pushya",
    "Ashlesha",
    "Magha",
    "Purva Phalguni",
    "Uttara Phalguni",
    "Hasta",
    "Chitra",
    "Swati",
    "Vishakha",
    "Anuradha",
    "Jyeshtha",
    "Mula",
    "Purva Ashadha",
    "Uttara Ashadha",
    "Shravana",
    "Dhanishta",
    "Shatabhisha",
    "Purva Bhadrapada",
    "Uttara Bhadrapada",
    "Revati",
  ],
  devanagari: [
    "अश्विनी",
    "भरणी",
    "कृत्तिका",
    "रोहिणी",
    "मृगशिरा",
    "आर्द्रा",
    "पुनर्वसु",
    "पुष्य",
    "आश्लेषा",
    "मघा",
    "पूर्वाफाल्गुनी",
    "उत्तराफाल्गुनी",
    "हस्त",
    "चित्रा",
    "स्वाती",
    "विशाखा",
    "अनुराधा",
    "ज्येष्ठा",
    "मूल",
    "पूर्वाषाढा",
    "उत्तराषाढा",
    "श्रवण",
    "धनिष्ठा",
    "शतभिषा",
    "पूर्वभाद्रपदा",
    "उत्तरभाद्रपदा",
    "रेवती",
  ],
};

export const YOGAS: Names = {
  latin: [
    "Vishkambha",
    "Priti",
    "Ayushman",
    "Saubhagya",
    "Shobhana",
    "Atiganda",
    "Sukarma",
    "Dhriti",
    "Shula",
    "Ganda",
    "Vriddhi",
    "Dhruva",
    "Vyaghata",
    "Harshana",
    "Vajra",
    "Siddhi",
    "Vyatipata",
    "Variyan",
    "Parigha",
    "Shiva",
    "Siddha",
    "Sadhya",
    "Shubha",
    "Shukla",
    "Brahma",
    "Indra",
    "Vaidhriti",
  ],
  devanagari: [
    "विष्कम्भ",
    "प्रीति",
    "आयुष्मान्",
    "सौभाग्य",
    "शोभन",
    "अतिगण्ड",
    "सुकर्मा",
    "धृति",
    "शूल",
    "गण्ड",
    "वृद्धि",
    "ध्रुव",
    "व्याघात",
    "हर्षण",
    "वज्र",
    "सिद्धि",
    "व्यतीपात",
    "वरीयान्",
    "परिघ",
    "शिव",
    "सिद्ध",
    "साध्य",
    "शुभ",
    "शुक्ल",
    "ब्रह्म",
    "ऐन्द्र",
    "वैधृति",
  ],
};

/** The seven karanas that repeat, then the four fixed ones. */
const MOVING_KARANAS = {
  latin: ["Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti"],
  devanagari: ["बव", "बालव", "कौलव", "तैतिल", "गर", "वणिज", "विष्टि"],
};

/** Karana k (0–59) of the lunar month: half a tithi each. */
export function karanaName(k: number, script: keyof Names): string {
  if (k === 0) return script === "latin" ? "Kimstughna" : "किंस्तुघ्न";
  if (k >= 57) {
    const fixed = { latin: ["Shakuni", "Chatushpada", "Naga"], devanagari: ["शकुनि", "चतुष्पद", "नाग"] };
    return fixed[script][k - 57];
  }
  return MOVING_KARANAS[script][(k - 1) % 7];
}

/** Tithi t (0–29) of the lunar month, without its paksha. */
export function tithiName(t: number, script: keyof Names): string {
  if (t === 14) return FULL_MOON[script];
  if (t === 29) return NEW_MOON[script];
  return TITHIS[script][t % 15];
}
