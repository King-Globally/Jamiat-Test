"use client";
import { useEffect, useMemo, useState } from "react";

export interface PrayerSlot {
  name: string;
  arabic: string;
  start: string;       // "HH:MM" — Azaan time
  end: string;         // "HH:MM" — Jama'ah time (same as start for Sunrise)
  order: number;
}

// Masjid Al-Farooq baseline schedule (configurable; user can edit and the
// change is persisted to localStorage so the dashboard immediately reflects
// seasonal or circumstantial shifts).
const DEFAULT: PrayerSlot[] = [
  { name: "Fajr",    arabic: "الفجر",     start: "06:00", end: "06:15", order: 0 },
  { name: "Sunrise", arabic: "الشروق",    start: "06:35", end: "06:35", order: 1 },
  { name: "Dhuhr",   arabic: "الظهر",     start: "13:00", end: "13:15", order: 2 },
  { name: "Asr",     arabic: "العصر",     start: "16:30", end: "16:45", order: 3 },
  { name: "Maghrib", arabic: "المغرب",    start: "17:31", end: "17:36", order: 4 },
  { name: "Isha",    arabic: "العشاء",    start: "19:00", end: "19:15", order: 5 },
];

const STORAGE_KEY = "jamiat.joburg.prayer.v1";

function toMin(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function usePrayerSchedule() {
  // Always start with DEFAULT on both server and first client render
  // to guarantee hydration matching. Read from localStorage in an effect
  // after mount — this updates the state on the client only, after React
  // has hydrated, avoiding any server/client mismatch.
  const [schedule, setSchedule] = useState<PrayerSlot[]>(DEFAULT);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PrayerSlot[];
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time localStorage read on mount (hydration-safe pattern)
        if (Array.isArray(parsed) && parsed.length === 6) setSchedule(parsed);
      }
    } catch { /* ignore */ }
  }, []);

  const persist = (next: PrayerSlot[]) => {
    setSchedule(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };

  return { schedule, setSchedule: persist };
}

/** Compute the next prayer slot + countdown, given the schedule + current time */
export function useNextPrayer(schedule: PrayerSlot[], now: Date) {
  return useMemo(() => {
    const curMin = now.getHours() * 60 + now.getMinutes();
    // Sort by start time
    const sorted = [...schedule].sort((a, b) => toMin(a.start) - toMin(b.start));
    for (const slot of sorted) {
      const start = toMin(slot.start);
      if (start > curMin) {
        const diff = start - curMin;
        return {
          next: slot,
          diffMin: diff,
          countdown: `${String(Math.floor(diff / 60)).padStart(2, "0")}:${String(diff % 60).padStart(2, "0")}`,
        };
      }
    }
    // Tomorrow's Fajr
    const fajr = sorted.find(s => s.name === "Fajr")!;
    const start = toMin(fajr.start) + 24 * 60;
    const diff = start - curMin;
    return {
      next: fajr,
      diffMin: diff,
      countdown: `${String(Math.floor(diff / 60)).padStart(2, "0")}:${String(diff % 60).padStart(2, "0")}`,
    };
  }, [schedule, now]);
}

export { DEFAULT as DEFAULT_SCHEDULE };
