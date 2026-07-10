"use client";
import { useEffect, useState } from "react";
import { usePrayerSchedule, useNextPrayer, type PrayerSlot } from "@/lib/prayer";
import { Pencil, Check, X, RefreshCw } from "lucide-react";

/**
 * PrayerTimes — sidebar dashboard.
 * - Shows the 6 daily prayer slots (Azaan & Jama'ah) for Masjid Al-Farooq.
 * - Live countdown to the next prayer.
 * - Admin mode (pencil icon): inline-edit each time; saved to localStorage.
 * - Reset button restores the baseline schedule.
 *
 * Hydration safety: `now` starts as null on both server and first client
 * render, so the countdown shows "—". After mount, an effect sets the real
 * time and starts the interval — avoiding any server/client time mismatch.
 */
export default function PrayerTimes() {
  const { schedule, setSchedule } = usePrayerSchedule();
  const [now, setNow] = useState<Date | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<PrayerSlot[]>(schedule);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time init of live clock (hydration-safe: starts null)
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const { next, countdown } = useNextPrayer(schedule, now ?? new Date(0));
  const mounted = now !== null;

  const beginEdit = () => { setDraft(schedule); setEditing(true); };
  const save = () => { setSchedule(draft); setEditing(false); };
  const cancel = () => { setDraft(schedule); setEditing(false); };
  const reset = () => {
    const DEFAULTS: Record<string, { start: string; end: string }> = {
      Fajr: { start: "06:00", end: "06:15" },
      Sunrise: { start: "06:35", end: "06:35" },
      Dhuhr: { start: "13:00", end: "13:15" },
      Asr: { start: "16:30", end: "16:45" },
      Maghrib: { start: "17:31", end: "17:36" },
      Isha: { start: "19:00", end: "19:15" },
    };
    const baseline = schedule.map(s => {
      const d = DEFAULTS[s.name];
      return d ? { ...s, ...d } : s;
    });
    setSchedule(baseline);
  };

  return (
    <div className="scard">
      <div className="shead">
        <span className="live-dot" aria-hidden="true" />
        <span>Prayer Times · Johannesburg</span>
        <span className="ar">أوقات الصلاة</span>
      </div>
      <div className="sbody mosque-watermark">
        {/* Live countdown to next prayer */}
        <div style={{
          background: "linear-gradient(135deg, rgba(11,61,46,.08), rgba(184,146,30,.10))",
          border: "1px solid rgba(184,146,30,.25)",
          borderRadius: 4,
          padding: "12px 14px",
          textAlign: "center",
          marginBottom: 12,
        }}>
          <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".72rem", letterSpacing: ".12em", color: "var(--muted-foreground)", textTransform: "uppercase" }}>
            Next: {mounted ? next?.name : "—"}
          </div>
          <div style={{ fontFamily: "var(--font-mono-stack)", fontSize: "1.6rem", fontWeight: 600, color: "var(--forest)", lineHeight: 1.1, marginTop: 2 }}>
            {mounted ? countdown : "—:—"}
          </div>
          <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".68rem", color: "var(--muted-foreground)", marginTop: 2 }}>
            {mounted ? `at ${next?.start} · Azaan` : "Loading…"}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
          {(editing ? draft : schedule).map(slot => (
            <div key={slot.name} style={{
              display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
              padding: "8px 4px",
              border: "1px solid var(--parch-dark)",
              borderRadius: 3,
              background: mounted && next?.name === slot.name ? "rgba(11,61,46,.06)" : "transparent",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".78rem", color: "var(--ink)", fontWeight: 500 }}>{slot.name}</span>
                <span style={{ fontFamily: "var(--font-arabic-stack)", fontSize: ".9rem", color: "var(--forest)", direction: "rtl" }}>{slot.arabic}</span>
              </div>
              {editing ? (
                <div style={{ display: "flex", gap: 4, alignItems: "center", marginTop: 4 }}>
                  <input
                    type="time"
                    value={slot.start}
                    onChange={e => setDraft(d => d.map(s => s.name === slot.name ? { ...s, start: e.target.value } : s))}
                    style={{
                      padding: "2px 4px", fontSize: ".72rem", border: "1px solid var(--parch-dark)",
                      borderRadius: 2, background: "var(--parch-warm)", color: "var(--ink)", width: 70,
                    }}
                  />
                  <input
                    type="time"
                    value={slot.end}
                    onChange={e => setDraft(d => d.map(s => s.name === slot.name ? { ...s, end: e.target.value } : s))}
                    style={{
                      padding: "2px 4px", fontSize: ".72rem", border: "1px solid var(--parch-dark)",
                      borderRadius: 2, background: "var(--parch-warm)", color: "var(--ink)", width: 70,
                    }}
                  />
                </div>
              ) : (
                <div style={{ marginTop: 2, textAlign: "center" }}>
                  <div style={{ fontFamily: "var(--font-mono-stack)", fontSize: ".88rem", fontWeight: 600, color: "var(--forest)" }}>{slot.start}</div>
                  {slot.name !== "Sunrise" && (
                    <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".65rem", color: "var(--muted-foreground)", letterSpacing: ".06em" }}>
                      Jama&apos;ah {slot.end}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 6, marginTop: 12, justifyContent: "flex-end" }}>
          {!editing ? (
            <button
              onClick={beginEdit}
              className="chip"
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              aria-label="Edit prayer schedule"
            >
              <Pencil size={12} /> Admin Edit
            </button>
          ) : (
            <>
              <button onClick={cancel} className="chip" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <X size={12} /> Cancel
              </button>
              <button onClick={save} className="chip active" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Check size={12} /> Save
              </button>
            </>
          )}
          <button onClick={reset} className="chip" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <RefreshCw size={12} /> Reset
          </button>
        </div>

        <p style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".66rem", color: "var(--muted-foreground)", marginTop: 10, textAlign: "center", lineHeight: 1.4 }}>
          Baseline for Masjid Al-Farooq (Crosby, Johannesburg) · Ḥanafī method.
          Times stored locally; refreshes automatically.
        </p>
      </div>
    </div>
  );
}
