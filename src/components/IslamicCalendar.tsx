"use client";
import { useEffect, useMemo, useState } from "react";
import {
  gregorianToHijri, hijriToGregorian,
  toArabicDigits, HIJRI_MONTHS_LATIN, HIJRI_MONTHS_ARABIC,
  type HijriDate,
} from "@/lib/hijri";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";

// Metadata for each Hijri month — for special-day logic + display
interface MonthMeta { number: number; latin: string; arabic: string; note: string; }
const HIJRI_META: MonthMeta[] = [
  { number:1,  latin:"Muḥarram",         arabic:"مُحَرَّم",        note:"Sunnah fast on 9th & 10th (Āshūrā), or 10th & 11th." },
  { number:2,  latin:"Ṣafar",            arabic:"صَفَر",          note:"No special Sunnah fast." },
  { number:3,  latin:"Rabī' al-Awwal",   arabic:"رَبِيع الأَوَّل", note:"Month of the Mawlid of the Prophet ﷺ." },
  { number:4,  latin:"Rabī' al-Ākhir",   arabic:"رَبِيع الآخِر",  note:"Also known as Rabī' ath-Thānī." },
  { number:5,  latin:"Jumādā al-Ūlā",    arabic:"جُمَادَى الأُولَى", note:"No special Sunnah fast." },
  { number:6,  latin:"Jumādā al-Ākhirah",arabic:"جُمَادَى الآخِرَة", note:"Also known as Jumādā ath-Thāniyah." },
  { number:7,  latin:"Rajab",            arabic:"رَجَب",          note:"One of the four sacred months." },
  { number:8,  latin:"Sha'bān",          arabic:"شَعْبَان",       note:"The Prophet ﷺ used to fast most of Sha'bān." },
  { number:9,  latin:"Ramaḍān",          arabic:"رَمَضَان",       note:"Fardh fasting — entire month, 29 or 30 days, for all Muslims regardless of geography." },
  { number:10, latin:"Shawwāl",          arabic:"شَوَّال",        note:"Eid al-Fiṭr on 1st. Fasting 6 days in Shawwāl is Sunnah." },
  { number:11, latin:"Dhul-Qa'dah",      arabic:"ذُو الْقَعْدَة",  note:"One of the four sacred months." },
  { number:12, latin:"Dhul-Ḥijjah",      arabic:"ذُو الْحِجَّة",   note:"Month of Ḥajj. Fasting the 9th (Day of 'Arafah) is Sunnah for non-pilgrims." },
];

const WEEKDAYS_EN = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

// A stable placeholder used before client-side mount — year=-1 guarantees
// it will never match any real Hijri date, so no cell gets "today"
// highlighting during SSR / first client render.
const NULL_HIJRI: HijriDate = {
  year: -1, month: 1, day: 1,
  monthLatin: "", monthArabic: "", weekdayArabic: "",
  formattedLatin: "—", formattedArabic: "—",
};

// Compute which cell classes apply to a given Hijri day in a given month
function cellClasses(year: number, month: number, day: number, todayHijri: HijriDate): string[] {
  const out: string[] = [];
  const greg = hijriToGregorian(year, month, day);
  const weekday = greg.getDay(); // 0=Sun
  if (todayHijri.year === year && todayHijri.month === month && todayHijri.day === day) {
    out.push("today");
  }
  // Sunnah fasts: Mondays (1) and Thursdays (4)
  if (weekday === 1 || weekday === 4) out.push("fast-mon-thu");
  // Bright days: 13, 14, 15 of every month
  if ([13, 14, 15].includes(day)) out.push("fast-bright");
  // Ḥijāmah days: 17, 19, 21
  if ([17, 19, 21].includes(day)) out.push("hijaam");

  // ─── Special Islamic dates throughout the year (each with its own colour) ───
  // 1st Muḥarram — Islamic New Year (notable day, no fast prescribed)
  if (month === 1 && day === 1) out.push("day-new-year");
  // 9th & 10th Muḥarram — Āshūrā (and 11th as recommended alternative)
  if (month === 1 && (day === 9 || day === 10 || day === 11)) out.push("fast-ashura");
  // 12th Rabī' al-Awwal — Mawlid of the Prophet ﷺ (notable day)
  if (month === 3 && day === 12) out.push("day-mawlid");
  // 27th Rajab — Laylat al-Mi'rāj (commonly observed)
  if (month === 7 && day === 27) out.push("day-miraj");
  // 15th Sha'bān — Laylat al-Barā'ah (Shab-e-Barā't)
  if (month === 8 && day === 15) out.push("day-barakah");
  // Entire Ramaḍān — Fardh fasting for all Muslims regardless of geography
  if (month === 9) out.push("fast-ramadan");
  // Laylat al-Qadr — odd nights of the last 10 of Ramaḍān (overrides Ramaḍān colour)
  if (month === 9 && [21, 23, 25, 27, 29].includes(day)) out.push("day-qadr");
  // 1st Shawwāl — Eid al-Fiṭr (NO fasting on this day)
  if (month === 10 && day === 1) out.push("eid-day");
  // 2nd–7th Shawwāl — Sunnah fasts (six days of Shawwāl)
  if (month === 10 && day >= 2 && day <= 7) out.push("fast-mon-thu");
  // 9th Dhul-Ḥijjah — Day of 'Arafah (Sunnah fast for non-pilgrims)
  if (month === 12 && day === 9) out.push("fast-arafah");
  // 10th Dhul-Ḥijjah — Eid al-Aḍḥā (NO fasting)
  if (month === 12 && day === 10) out.push("eid-day");
  // 8th–13th Dhul-Ḥijjah — Days of Tashrīq (no fasting for pilgrims; for non-pilgrims, the 9th & 10th are mentioned above)
  return out;
}

// Special-day lookup for the calendar's "About this month" panel
function specialDaysForMonth(month: number): { day: number; label: string }[] {
  const days: { day: number; label: string }[] = [];
  switch (month) {
    case 1:
      days.push({ day: 1, label: "Islamic New Year — 1 Muḥarram" });
      days.push({ day: 10, label: "Āshūrā — 10 Muḥarram (fast on 9th & 10th, or 10th & 11th)" });
      break;
    case 3:
      days.push({ day: 12, label: "Mawlid of the Prophet ﷺ — 12 Rabī' al-Awwal" });
      break;
    case 7:
      days.push({ day: 27, label: "Laylat al-Mi'rāj — 27 Rajab (commonly observed)" });
      break;
    case 8:
      days.push({ day: 15, label: "Laylat al-Barā'ah — 15 Sha'bān" });
      break;
    case 9:
      days.push({ day: 0, label: "Entire month — Fardh fasting for all Muslims" });
      days.push({ day: 21, label: "Likely Laylat al-Qadr — 21 Ramaḍān (odd night)" });
      days.push({ day: 23, label: "Likely Laylat al-Qadr — 23 Ramaḍān (odd night)" });
      days.push({ day: 25, label: "Likely Laylat al-Qadr — 25 Ramaḍān (odd night)" });
      days.push({ day: 27, label: "Most likely Laylat al-Qadr — 27 Ramaḍān" });
      days.push({ day: 29, label: "Likely Laylat al-Qadr — 29 Ramaḍān (odd night)" });
      break;
    case 10:
      days.push({ day: 1, label: "Eid al-Fiṭr — 1 Shawwāl (no fasting)" });
      days.push({ day: 2, label: "Begin six days of Shawwāl Sunnah fasts" });
      break;
    case 12:
      days.push({ day: 8, label: "Day of Tarwiyah — 8 Dhul-Ḥijjah (Ḥajj)" });
      days.push({ day: 9, label: "Day of 'Arafah — 9 Dhul-Ḥijjah (Sunnah fast for non-pilgrims)" });
      days.push({ day: 10, label: "Eid al-Aḍḥā — 10 Dhul-Ḥijjah (no fasting)" });
      days.push({ day: 11, label: "Ayyām al-Tashrīq — 11 Dhul-Ḥijjah" });
      days.push({ day: 12, label: "Ayyām al-Tashrīq — 12 Dhul-Ḥijjah" });
      days.push({ day: 13, label: "Ayyām al-Tashrīq — 13 Dhul-Ḥijjah" });
      break;
  }
  return days;
}

// Build the context-aware legend for the currently displayed month.
// Only the always-applicable categories + the ones that apply to THIS month
// are shown — so e.g. when viewing Ṣafar, the legend only lists
// Mon/Thu, Bright days, and Ḥijāmah (3 entries), and when viewing
// Ramaḍān it lists those + Ramaḍān + Laylat al-Qadr (5 entries).
interface LegendEntry { color: string; label: string; }
function legendEntriesForMonth(month: number, compact: boolean): LegendEntry[] {
  const out: LegendEntry[] = [];

  // ─── Always-applicable (every Hijri month) ───
  out.push({
    color: "rgba(11,100,50,.18)",
    label: compact ? "Fast: Mon & Thu" : "Sunnah fast: Mondays & Thursdays",
  });
  out.push({
    color: "rgba(100,149,237,.25)",
    label: compact ? "Bright days (13,14,15)" : "Sunnah fast: Bright days (13, 14, 15)",
  });
  out.push({
    color: "rgba(210,180,140,.4)",
    label: compact ? "Ḥijāmah (cupping) days" : "Sunnah Ḥijāmah: cupping days (17, 19, 21)",
  });

  // ─── Month-specific ───
  if (month === 1) {
    out.push({
      color: "#455A64",
      label: compact ? "Islamic New Year (1 Muḥarram)" : "Islamic New Year — 1 Muḥarram (notable day)",
    });
    out.push({
      color: "#00bcd4",
      label: compact ? "Āshūrā fast (9, 10, 11 Muḥarram)" : "Āshūrā fast — 9, 10, 11 Muḥarram (Sunnah)",
    });
  }
  if (month === 3) {
    out.push({
      color: "#B8921E",
      label: compact ? "Mawlid (12 Rabī' al-Awwal)" : "Mawlid of the Prophet ﷺ — 12 Rabī' al-Awwal",
    });
  }
  if (month === 7) {
    out.push({
      color: "#6A1B9A",
      label: compact ? "Laylat al-Mi'rāj (27 Rajab)" : "Laylat al-Mi'rāj — 27 Rajab",
    });
  }
  if (month === 8) {
    out.push({
      color: "#AD1457",
      label: compact ? "Laylat al-Barā'ah (15 Sha'bān)" : "Laylat al-Barā'ah — 15 Sha'bān",
    });
  }
  if (month === 9) {
    out.push({
      color: "#4A148C",
      label: compact ? "Ramaḍān — Fardh fast (entire month)" : "Ramaḍān — Fardh fast, entire month (all Muslims)",
    });
    out.push({
      color: "#1A237E",
      label: compact ? "Laylat al-Qadr (odd nights, last 10)" : "Laylat al-Qadr — odd nights of the last 10 of Ramaḍān",
    });
  }
  if (month === 10) {
    out.push({
      color: "#7A1F2B",
      label: compact ? "Eid al-Fiṭr (1 Shawwāl) — no fasting" : "Eid al-Fiṭr — 1 Shawwāl (no fasting)",
    });
  }
  if (month === 12) {
    out.push({
      color: "#E65100",
      label: compact ? "'Arafah fast (9 Dhul-Ḥijjah)" : "'Arafah fast — 9 Dhul-Ḥijjah (Sunnah for non-pilgrims)",
    });
    out.push({
      color: "#7A1F2B",
      label: compact ? "Eid al-Aḍḥā (10 Dhul-Ḥijjah) — no fasting" : "Eid al-Aḍḥā — 10 Dhul-Ḥijjah (no fasting)",
    });
  }

  return out;
}

function buildMonthGrid(year: number, month: number) {
  // Compute the days-in-month for the given Hijri month.
  // A Hijri month is 29 or 30 days. Determine by checking when the next month starts.
  const startGreg = hijriToGregorian(year, month, 1);
  let days = 30;
  // Try day 30 — does it still belong to this month?
  const testGreg = hijriToGregorian(year, month, 30);
  // Validate by converting back
  const back = gregorianToHijri(testGreg);
  if (back.month !== month) {
    days = 29;
  }
  // Build a 6-week (42-cell) grid starting from Sunday
  const startWeekday = startGreg.getDay(); // 0=Sun
  const cells: ({ day: number; greg: Date } | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= days; d++) {
    const g = hijriToGregorian(year, month, d);
    cells.push({ day: d, greg: g });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  while (cells.length < 42) cells.push(null);
  return { cells, days };
}

interface CalendarMonthViewProps {
  year: number;
  month: number;
  todayHijri: HijriDate;
  compact?: boolean;
}

export function CalendarMonthView({ year, month, todayHijri, compact }: CalendarMonthViewProps) {
  const { cells } = useMemo(() => buildMonthGrid(year, month), [year, month]);
  const meta = HIJRI_META[month - 1];
  const specialDays = specialDaysForMonth(month);

  return (
    <div>
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
        padding: compact ? "4px 0 8px" : "8px 0 14px",
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: "var(--font-serif-stack)", fontSize: compact ? "1rem" : "1.4rem", fontWeight: 600, color: "var(--forest)" }}>
            {meta.latin} {year} AH
          </div>
          <div style={{ fontFamily: "var(--font-arabic-stack)", direction: "rtl", color: "var(--gold)", fontSize: compact ? ".95rem" : "1.2rem", marginTop: 2 }}>
            {meta.arabic} {toArabicDigits(year)}
          </div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2, textAlign: "center", marginBottom: 4 }}>
        {WEEKDAYS_EN.map(d => (
          <div key={d} style={{
            fontFamily: "var(--font-sans-stack)", fontSize: compact ? ".6rem" : ".68rem",
            letterSpacing: ".06em", color: "var(--muted-foreground)", textTransform: "uppercase",
            padding: compact ? "2px 0" : "4px 0", fontWeight: 600,
          }}>{d}</div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2 }}>
        {cells.map((cell, idx) => {
          if (!cell) return <div key={idx} className={`cal-cell muted ${compact ? "" : ""}`} />;
          const classes = cellClasses(year, month, cell.day, todayHijri);
          return (
            <div key={idx} className={`cal-cell ${classes.join(" ")}`} title={`${cell.day} ${meta.latin} ${year} AH · ${cell.greg.toDateString()}`}>
              <div>{toArabicDigits(cell.day)}</div>
              <div className="greg">{cell.greg.getDate()}</div>
            </div>
          );
        })}
      </div>
      {!compact && specialDays.length > 0 && (
        <div style={{ marginTop: 12, padding: 10, background: "rgba(184,146,30,.08)", border: "1px solid var(--gold-pale)", borderRadius: 3 }}>
          <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".68rem", letterSpacing: ".1em", textTransform: "uppercase", color: "var(--gold)", marginBottom: 6, fontWeight: 600 }}>
            Special Days This Month
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {specialDays.map((d, i) => (
              <div key={i} style={{ display: "flex", gap: 8, fontFamily: "var(--font-serif-stack)", fontSize: ".78rem", color: "var(--ink-mid)", lineHeight: 1.4 }}>
                {d.day > 0 ? (
                  <span style={{ fontFamily: "var(--font-mono-stack)", color: "var(--forest)", fontWeight: 600, minWidth: 24 }}>{toArabicDigits(d.day)}</span>
                ) : (
                  <span style={{ color: "var(--maroon)", fontWeight: 600, minWidth: 24 }}>★</span>
                )}
                <span>{d.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * IslamicCalendar — full-page calendar section.
 * - Sidebar (compact) is rendered via prop `variant="compact"`.
 * - Full-page version shows month-view + Gregorian↔Hijri converter + archive.
 */
export default function IslamicCalendar({ variant = "full" }: { variant?: "full" | "compact" }) {
  // Hydration safety: today/todayHijri start as null on both server and
  // first client render, then are computed in an effect after mount.
  // The year/month state starts at a fixed default (1 Muḥarram 1448) and
  // is updated to the real current Hijri month after mount.
  const [todayHijri, setTodayHijri] = useState<HijriDate | null>(null);
  const [year, setYear] = useState(1448);
  const [month, setMonth] = useState(1);
  const [converterValue, setConverterValue] = useState<string>("");
  const [converterResult, setConverterResult] = useState<HijriDate | null>(null);
  const [showArchive, setShowArchive] = useState(false);

  useEffect(() => {
    const now = new Date();
    const hijri = gregorianToHijri(now);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time init of current Hijri date (hydration-safe: starts null)
    setTodayHijri(hijri);
    setYear(hijri.year);
    setMonth(hijri.month);
  }, []);

  const goPrev = () => {
    if (month === 1) { setMonth(12); setYear(year - 1); }
    else setMonth(month - 1);
  };
  const goNext = () => {
    if (month === 12) { setMonth(1); setYear(year + 1); }
    else setMonth(month + 1);
  };

  const convert = (gregStr: string) => {
    setConverterValue(gregStr);
    if (!gregStr) { setConverterResult(null); return; }
    const [y, m, d] = gregStr.split("-").map(Number);
    if (!y || !m || !d) { setConverterResult(null); return; }
    setConverterResult(gregorianToHijri(new Date(y, m - 1, d)));
  };

  if (variant === "compact") {
    return (
      <div className="scard">
        <div className="shead">
          <span>Islamic Calendar</span>
          <span className="ar">التقويم الهجري</span>
        </div>
        <div className="sbody ornamental-corner">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <button onClick={goPrev} aria-label="Previous month" className="chip" style={{ padding: "4px 8px" }}>
              <ChevronLeft size={14} />
            </button>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "var(--font-serif-stack)", fontSize: ".95rem", fontWeight: 600, color: "var(--forest)" }}>
                {HIJRI_MONTHS_LATIN[month - 1]} {year}
              </div>
              <div style={{ fontFamily: "var(--font-arabic-stack)", direction: "rtl", color: "var(--gold)", fontSize: ".85rem" }}>
                {HIJRI_MONTHS_ARABIC[month - 1]} {toArabicDigits(year)}
              </div>
            </div>
            <button onClick={goNext} aria-label="Next month" className="chip" style={{ padding: "4px 8px" }}>
              <ChevronRight size={14} />
            </button>
          </div>
          <CalendarMonthView year={year} month={month} todayHijri={todayHijri ?? NULL_HIJRI} compact />
          <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 8 }}>
            {legendEntriesForMonth(month, true).map((e, i) => (
              <LegendDot key={i} color={e.color} label={e.label} />
            ))}
          </div>
          <div style={{ marginTop: 10, padding: "8px 10px", background: "rgba(11,61,46,.06)", border: "1px solid rgba(11,61,46,.1)", borderRadius: 3, textAlign: "center" }}>
            <div style={{ fontFamily: "var(--font-arabic-stack)", direction: "rtl", color: "var(--forest)", fontSize: "1.05rem" }}>
              {todayHijri ? todayHijri.formattedArabic : "—"}
            </div>
            <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".68rem", color: "var(--muted-foreground)", marginTop: 2 }}>
              {todayHijri ? todayHijri.formattedLatin : "Loading…"}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const meta = HIJRI_META[month - 1];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, marginTop: 20 }} className="cal-full-grid-wrap">
      <div className="scard">
        <div className="shead" style={{ justifyContent: "space-between" }}>
          <span>Calendar · {meta.latin} {year} AH</span>
          <span className="ar">{meta.arabic} {toArabicDigits(year)}</span>
        </div>
        <div className="sbody">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <button onClick={goPrev} className="chip"><ChevronLeft size={14} /> Prev</button>
            <button onClick={() => { if (todayHijri) { setMonth(todayHijri.month); setYear(todayHijri.year); } }} className="chip">Today</button>
            <button onClick={goNext} className="chip">Next <ChevronRight size={14} /></button>
          </div>

          <CalendarMonthView year={year} month={month} todayHijri={todayHijri ?? NULL_HIJRI} />

          <div style={{ marginTop: 14, padding: 12, background: "rgba(11,61,46,.05)", borderRadius: 3, fontSize: ".82rem", color: "var(--ink-mid)", lineHeight: 1.7 }}>
            <strong style={{ color: "var(--forest)", display: "block", marginBottom: 4 }}>About this month</strong>
            {meta.note}
          </div>

          <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 6 }}>
            {legendEntriesForMonth(month, false).map((e, i) => (
              <LegendDot key={i} color={e.color} label={e.label} />
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="scard" style={{ marginBottom: 16 }}>
          <div className="shead">
            <span>Today&apos;s Hijri Date</span>
            <span className="ar">اليوم</span>
          </div>
          <div className="sbody" style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "var(--font-arabic-stack)", direction: "rtl", fontSize: "1.7rem", color: "var(--forest)" }}>
              {todayHijri ? todayHijri.formattedArabic : "—"}
            </div>
            <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".85rem", color: "var(--muted-foreground)", marginTop: 6 }}>
              {todayHijri ? `${todayHijri.formattedLatin} · ${todayHijri.weekdayArabic}` : "Loading…"}
            </div>
            <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".75rem", color: "var(--muted-foreground)", marginTop: 8 }}>
              {todayHijri ? `Gregorian: ${new Date().toDateString()}` : ""}
            </div>
          </div>
        </div>

        <div className="scard" style={{ marginBottom: 16 }}>
          <div className="shead">
            <span>Hijri–Gregorian Converter</span>
            <span className="ar">تحويل التاريخ</span>
          </div>
          <div className="sbody">
            <label style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".78rem", color: "var(--muted-foreground)", display: "block", marginBottom: 6 }}>
              Gregorian Date
            </label>
            <input
              type="date"
              value={converterValue}
              onChange={e => convert(e.target.value)}
              className="input-parch"
            />
            <div style={{ marginTop: 12, padding: 12, background: "rgba(11,61,46,.06)", border: "1px solid rgba(11,61,46,.1)", borderRadius: 3, textAlign: "center" }}>
              {converterResult ? (
                <>
                  <div style={{ fontFamily: "var(--font-arabic-stack)", direction: "rtl", fontSize: "1.3rem", color: "var(--forest)" }}>
                    {converterResult.formattedArabic}
                  </div>
                  <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".8rem", color: "var(--muted-foreground)", marginTop: 4 }}>
                    {converterResult.formattedLatin}
                  </div>
                </>
              ) : (
                <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".78rem", color: "var(--muted-foreground)" }}>
                  Enter a date to convert
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="scard">
          <div className="shead">
            <span>Browse All Months</span>
            <span className="ar">تصفح الأشهر</span>
          </div>
          <div className="sbody">
            <button onClick={() => setShowArchive(s => !s)} className="chip" style={{ width: "100%", justifyContent: "center", marginBottom: 10 }}>
              <Search size={12} /> {showArchive ? "Hide" : "Show"} All 12 Islamic Months
            </button>
            {showArchive && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginTop: 8 }}>
                {HIJRI_META.map(m => (
                  <button
                    key={m.number}
                    onClick={() => { setMonth(m.number); setShowArchive(false); }}
                    className="chip"
                    style={{
                      justifyContent: "flex-start",
                      padding: "8px 10px",
                      flexDirection: "column",
                      alignItems: "flex-start",
                      gap: 0,
                      background: m.number === month ? "rgba(11,61,46,.08)" : "transparent",
                    }}
                  >
                    <span style={{ fontFamily: "var(--font-serif-stack)", fontSize: ".82rem", color: "var(--forest)" }}>
                      {m.number}. {m.latin}
                    </span>
                    <span style={{ fontFamily: "var(--font-arabic-stack)", direction: "rtl", fontSize: ".9rem", color: "var(--gold)" }}>
                      {m.arabic}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: "var(--font-sans-stack)", fontSize: ".72rem", color: "var(--ink-mid)" }}>
      <div style={{ width: 11, height: 11, borderRadius: 2, background: color, flexShrink: 0 }} />
      {label}
    </div>
  );
}
