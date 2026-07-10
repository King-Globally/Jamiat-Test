// Hijri date utilities — Umm al-Qura approximation (Kuwaiti algorithm).
// Pure function, works fully client-side. Good to ~1 day; for moon-sighting-confirmed
// dates, the calendar engine can override.

const HIJRI_MONTHS_LATIN = [
  "Muḥarram", "Ṣafar", "Rabī' al-Awwal", "Rabī' al-Ākhir",
  "Jumādā al-Ūlā", "Jumādā al-Ākhirah", "Rajab", "Sha'bān",
  "Ramaḍān", "Shawwāl", "Dhul-Qa'dah", "Dhul-Ḥijjah",
];

const HIJRI_MONTHS_ARABIC = [
  "مُحَرَّم", "صَفَر", "رَبِيع الأَوَّل", "رَبِيع الآخِر",
  "جُمَادَى الأُولَى", "جُمَادَى الآخِرَة", "رَجَب", "شَعْبَان",
  "رَمَضَان", "شَوَّال", "ذُو الْقَعْدَة", "ذُو الْحِجَّة",
];

const HIJRI_DAYS_ARABIC = [
  "الأحد", "الإثنين", "الثلاثاء", "الأربعاء",
  "الخميس", "الجمعة", "السبت",
];

// Convert Gregorian Date → Julian Day Number (integer)
function gregorianToJD(year: number, month: number, day: number): number {
  if (month < 3) {
    year -= 1;
    month += 12;
  }
  const a = Math.floor(year / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (year + 4716)) +
         Math.floor(30.6001 * (month + 1)) +
         day + b - 1524;
}

// Convert Julian Day Number → Hijri (year, month, day) — Kuwaiti algorithm
function jdToHijri(jd: number): { year: number; month: number; day: number } {
  jd = Math.floor(jd) + 0.5;
  const year = Math.floor((30 * (jd - 1948439.5) + 10646) / 10631);
  const month = Math.min(12, Math.ceil((jd - (29 + hijriToJD(year, 1, 1))) / 29.5) + 1);
  const day = jd - hijriToJD(year, month, 1) + 1;
  return { year, month, day: Math.floor(day) };
}

function hijriToJD(year: number, month: number, day: number): number {
  return (
    day +
    Math.ceil(29.5 * (month - 1)) +
    (year - 1) * 354 +
    Math.floor((3 + 11 * year) / 30) +
    1948439.5 -
    1
  );
}

export interface HijriDate {
  year: number;     // 1448 etc.
  month: number;    // 1..12
  day: number;      // 1..30
  monthLatin: string;
  monthArabic: string;
  weekdayArabic: string;
  formattedLatin: string;  // e.g. "6 Muḥarram 1448"
  formattedArabic: string; // e.g. "٦ مُحَرَّم ١٤٤٨"
}

export function gregorianToHijri(date: Date): HijriDate {
  const jd = gregorianToJD(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const h = jdToHijri(jd);
  const idx = h.month - 1;
  return {
    ...h,
    monthLatin: HIJRI_MONTHS_LATIN[idx],
    monthArabic: HIJRI_MONTHS_ARABIC[idx],
    weekdayArabic: HIJRI_DAYS_ARABIC[date.getDay()],
    formattedLatin: `${h.day} ${HIJRI_MONTHS_LATIN[idx]} ${h.year} AH`,
    formattedArabic: `${toArabicDigits(h.day)} ${HIJRI_MONTHS_ARABIC[idx]} ${toArabicDigits(h.year)}`,
  };
}

export function hijriToGregorian(year: number, month: number, day: number): Date {
  const jd = hijriToJD(year, month, day);
  // JD → Gregorian
  const z = Math.floor(jd + 0.5);
  const a = Math.floor((z - 1867216.25) / 36524.25);
  const b = z + 1 + a - Math.floor(a / 4);
  const c = b + 1524;
  const d = Math.floor((c - 122.1) / 365.25);
  const e = Math.floor(365.25 * d);
  const f = Math.floor((c - e) / 30.6001);
  const dayGreg = c - e - Math.floor(30.6001 * f);
  const monthGreg = f < 14 ? f - 1 : f - 13;
  const yearGreg = monthGreg > 2 ? d - 4716 : d - 4715;
  return new Date(yearGreg, monthGreg - 1, dayGreg);
}

// Convert Western digits → Arabic-Indic digits for display
export function toArabicDigits(n: number | string): string {
  const map = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
  return String(n).replace(/[0-9]/g, d => map[+d]);
}

export { HIJRI_MONTHS_LATIN, HIJRI_MONTHS_ARABIC };
