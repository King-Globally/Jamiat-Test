"use client";
import { X, BookOpen, Quote } from "lucide-react";
import { useEffect } from "react";
import type { Article } from "./ArticleGrid";

export default function ArticleModal({ article, onClose }: { article: Article | null; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && article) onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [article, onClose]);
  if (!article) return null;
  const paragraphs = article.body.split(/\n\n+/).filter(p => p.trim());
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 100, background: "radial-gradient(ellipse at center, rgba(11,41,32,.75) 0%, rgba(6,25,16,.92) 100%)", backdropFilter: "blur(6px)", display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "4vh 16px", overflowY: "auto" }}>
      <div onClick={e => e.stopPropagation()} className="scroll-article-enter" style={{ position: "relative", maxWidth: 820, width: "100%", margin: "0 auto" }}>
        <div style={{ height: 18, background: "linear-gradient(180deg, #8B6914 0%, #B8921E 40%, #D4A830 50%, #B8921E 60%, #8B6914 100%)", borderRadius: "9px 9px 2px 2px", boxShadow: "0 4px 12px rgba(0,0,0,.3), inset 0 1px 2px rgba(255,255,255,.2)", position: "relative" }}>
          <div style={{ position: "absolute", left: -6, top: -2, width: 22, height: 22, borderRadius: "50%", background: "radial-gradient(circle, #D4A830, #8B6914)", boxShadow: "0 2px 4px rgba(0,0,0,.3)" }} />
          <div style={{ position: "absolute", right: -6, top: -2, width: 22, height: 22, borderRadius: "50%", background: "radial-gradient(circle, #D4A830, #8B6914)", boxShadow: "0 2px 4px rgba(0,0,0,.3)" }} />
        </div>
        <div style={{ background: "radial-gradient(ellipse at 20% 10%, rgba(184,146,30,.06) 0%, transparent 50%), radial-gradient(ellipse at 80% 90%, rgba(122,31,43,.04) 0%, transparent 50%), radial-gradient(ellipse at 50% 50%, rgba(245,239,224,1) 0%, rgba(237,230,210,.95) 100%)", borderLeft: "1px solid rgba(184,146,30,.3)", borderRight: "1px solid rgba(184,146,30,.3)", boxShadow: "0 8px 40px rgba(0,0,0,.35), inset 0 0 60px rgba(184,146,30,.05)", position: "relative" }}>
          <div style={{ position: "absolute", top: 12, left: 12, right: 12, bottom: 12, border: "1px solid rgba(184,146,30,.35)", borderRadius: 2, pointerEvents: "none" }} />
          <div style={{ position: "absolute", top: 16, left: 16, right: 16, bottom: 16, border: "1px solid rgba(184,146,30,.15)", borderRadius: 2, pointerEvents: "none" }} />
          <button onClick={onClose} aria-label="Close article" style={{ position: "absolute", top: 20, right: 20, background: "rgba(184,146,30,.12)", border: "1px solid rgba(184,146,30,.4)", borderRadius: "50%", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--forest)", zIndex: 10 }}><X size={15} /></button>
          <header style={{ padding: "36px 40px 20px", textAlign: "center" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginBottom: 16 }}>
              <span style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".65rem", letterSpacing: ".15em", textTransform: "uppercase", color: "var(--gold)", fontWeight: 600, padding: "3px 12px", border: "1px solid rgba(184,146,30,.4)", borderRadius: 2, background: "rgba(184,146,30,.06)" }}>{article.catLabel}</span>
              <span style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".68rem", color: "var(--muted-foreground)", letterSpacing: ".06em" }}>{article.date}</span>
            </div>
            <h1 style={{ fontFamily: "var(--font-serif-stack)", fontSize: "1.65rem", fontWeight: 600, color: "var(--forest)", lineHeight: 1.3, margin: "0 40px", textShadow: "0 1px 0 rgba(255,255,255,.5)" }}>{article.title}</h1>
            <ScrollDivider />
          </header>
          <div style={{ padding: "0 44px 28px", fontFamily: "var(--font-serif-stack)", fontSize: "1.02rem", color: "var(--ink)", lineHeight: 1.9, textAlign: "justify", hyphens: "auto" }}>
            {paragraphs.map((para, i) => {
              const trimmed = para.trim();
              const isQ = /^Q\s*[:.]/i.test(trimmed);
              const isA = /^A\s*[:.]/i.test(trimmed);
              if (isQ) return <p key={i} style={{ marginBottom: 14, fontWeight: 600, color: "var(--forest)", fontSize: "1.05rem", lineHeight: 1.8, paddingLeft: 16, borderLeft: "3px solid var(--gold)", background: "rgba(184,146,30,.04)", padding: "10px 14px", borderRadius: 2 }}>{trimmed}</p>;
              if (isA) return <p key={i} style={{ marginBottom: 14, lineHeight: 1.9 }}><span style={{ fontWeight: 700, color: "var(--forest)", background: "rgba(11,61,46,.06)", padding: "1px 6px", borderRadius: 2, marginRight: 4 }}>A:</span>{trimmed.replace(/^A\s*[:.]\s*/i, '')}</p>;
              const isHeading = trimmed.length < 100 && !trimmed.endsWith('.') && !trimmed.endsWith(':') && !trimmed.endsWith('?') && !trimmed.endsWith('!') && (i === 0 || paragraphs[i-1].trim().endsWith('.') || paragraphs[i-1].trim().endsWith(':') || paragraphs[i-1].trim().endsWith('!'));
              if (isHeading && trimmed.length > 10) return <p key={i} style={{ marginBottom: 12, marginTop: i > 0 ? 8 : 0, fontWeight: 700, fontSize: "1.1rem", color: "var(--forest)", textAlign: "center" }}>{trimmed}</p>;
              return <p key={i} style={{ marginBottom: 14, lineHeight: 1.9 }}>{trimmed}</p>;
            })}
          </div>
          <footer style={{ padding: "16px 44px 28px", borderTop: "1px solid rgba(184,146,30,.2)", textAlign: "center" }}>
            <ScrollDivider small />
            <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 4, marginTop: 8 }}>
              <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".68rem", letterSpacing: ".12em", textTransform: "uppercase", color: "var(--gold)", fontWeight: 600 }}>Jamiatul Ulama Johannesburg</div>
              <div style={{ fontFamily: "var(--font-arabic-stack)", direction: "rtl", color: "var(--forest)", fontSize: ".95rem" }}>جمعية العلماء جوهانسبرغ</div>
              <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".62rem", color: "var(--muted-foreground)", letterSpacing: ".06em", marginTop: 2 }}>Reviewed by the Darul Iftā</div>
            </div>
            <div style={{ marginTop: 14, padding: "10px 20px", background: "rgba(11,61,46,.04)", borderRadius: 3, display: "inline-block" }}>
              <div style={{ fontFamily: "var(--font-arabic-stack)", direction: "rtl", color: "var(--forest)", fontSize: "1.1rem", lineHeight: 1.6 }}>وَمَا عَلَيْنَا إِلَّا الْبَلَاغُ الْمُبِينُ</div>
              <div style={{ fontFamily: "var(--font-serif-stack)", fontStyle: "italic", fontSize: ".72rem", color: "var(--muted-foreground)", marginTop: 4 }}>"Clear propagation is our only responsibility." — Sūrah Yāsīn 36:17</div>
            </div>
          </footer>
        </div>
        <div style={{ height: 18, background: "linear-gradient(180deg, #8B6914 0%, #B8921E 40%, #D4A830 50%, #B8921E 60%, #8B6914 100%)", borderRadius: "2px 2px 9px 9px", boxShadow: "0 -2px 8px rgba(0,0,0,.2), inset 0 1px 2px rgba(255,255,255,.2)", position: "relative" }}>
          <div style={{ position: "absolute", left: -6, top: -2, width: 22, height: 22, borderRadius: "50%", background: "radial-gradient(circle, #D4A830, #8B6914)", boxShadow: "0 2px 4px rgba(0,0,0,.3)" }} />
          <div style={{ position: "absolute", right: -6, top: -2, width: 22, height: 22, borderRadius: "50%", background: "radial-gradient(circle, #D4A830, #8B6914)", boxShadow: "0 2px 4px rgba(0,0,0,.3)" }} />
        </div>
      </div>
    </div>
  );
}

function ScrollDivider({ small = false }: { small?: boolean }) {
  const sz = small ? 8 : 12, gap = small ? 8 : 14;
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap, margin: small ? "10px 0" : "18px 0" }}>
      <div style={{ height: 1, width: 60, background: "linear-gradient(90deg, transparent, rgba(184,146,30,.5), rgba(184,146,30,.8))" }} />
      <div style={{ width: sz, height: sz, background: "var(--gold)", clipPath: "polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)" }} />
      <div style={{ width: sz * 1.4, height: sz * 1.4, background: "var(--gold-light)", clipPath: "polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)" }} />
      <div style={{ width: sz, height: sz, background: "var(--gold)", clipPath: "polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)" }} />
      <div style={{ height: 1, width: 60, background: "linear-gradient(90deg, rgba(184,146,30,.8), rgba(184,146,30,.5), transparent)" }} />
    </div>
  );
}
