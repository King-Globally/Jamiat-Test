"use client";
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import CategoryGlyph, { getNormalizedCategory } from "./CategoryGlyph";

interface Dyk { id: number; text: string; }

const getDykCategory = (text: string): string => {
  const t = text.toLowerCase();
  if (t.includes("salah") || t.includes("prayer") || t.includes("rows")) return "salah";
  if (t.includes("fast") || t.includes("mondays")) return "sawm";
  if (t.includes("la ilaha") || t.includes("blessings") || t.includes("words are light") || t.includes("scale")) return "aqidah";
  if (t.includes("eating") || t.includes("plate") || t.includes("hand") || t.includes("meeting") || t.includes("shaking")) return "akhlaq";
  return "fiqh";
};

export default function DidYouKnow({ initial }: { initial: Dyk[] }) {
  const [idx, setIdx] = useState(0);
  const [list] = useState(initial);
  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i + 1) % list.length), 11000);
    return () => clearInterval(t);
  }, [list.length]);

  if (!list.length) return null;
  const cur = list[idx];
  const cat = getDykCategory(cur.text);

  return (
    <div className="scard">
      <div className="shead">
        <span>Did You Know</span>
        <span className="ar">هل تعلم</span>
      </div>
      <div className="sbody" style={{ display: "flex", flexDirection: "column", minHeight: 180 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start", flex: 1 }}>
          <div style={{
            padding: 8,
            background: "rgba(176,141,76,0.06)",
            border: "1px solid rgba(176,141,76,0.15)",
            borderRadius: "50%",
            flexShrink: 0,
            marginTop: 2
          }} className="dyk-glyph-wrap">
            <CategoryGlyph category={cat} size={18} />
          </div>
          <p style={{
            fontFamily: "var(--font-serif-stack)",
            fontSize: ".88rem",
            lineHeight: 1.65,
            color: "var(--ink-mid)",
            fontStyle: "italic",
            margin: 0,
          }}>"{cur.text.replace(/^"|"$/g, "")}"</p>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
          <button onClick={() => setIdx(i => (i - 1 + list.length) % list.length)} className="chip" aria-label="Previous" style={{ padding: "4px 8px" }}>
            <ChevronLeft size={14} />
          </button>
          <span style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".7rem", color: "var(--muted-foreground)", letterSpacing: ".06em" }}>
            {idx + 1} / {list.length}
          </span>
          <button onClick={() => setIdx(i => (i + 1) % list.length)} className="chip" aria-label="Next" style={{ padding: "4px 8px" }}>
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

