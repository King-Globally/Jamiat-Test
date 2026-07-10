"use client";
import { useState, useEffect, useRef } from "react";
import { Search, X } from "lucide-react";
import type { Article } from "./ArticleGrid";
import type { Fatwa } from "./FatwaList";
import type { DownloadItem } from "./DownloadsGrid";

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
  articles: Article[];
  fatwas: Fatwa[];
  downloads: DownloadItem[];
  onOpenArticle: (a: Article) => void;
  onOpenFatwa: (f: Fatwa) => void;
  onNavigate: (page: string) => void;
}

export default function SearchOverlay({ open, onClose, articles, fatwas, downloads, onOpenArticle, onNavigate }: SearchOverlayProps) {
  // Re-mount the inner component each time the overlay opens so the
  // query is reset cleanly without calling setState from an effect.
  return open ? (
    <SearchOverlayInner
      key={Date.now()}
      onClose={onClose}
      articles={articles}
      fatwas={fatwas}
      downloads={downloads}
      onOpenArticle={onOpenArticle}
      onNavigate={onNavigate}
    />
  ) : null;
}

function SearchOverlayInner({ onClose, articles, fatwas, downloads, onOpenArticle, onNavigate }: Omit<SearchOverlayProps, "open">) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const q = query.toLowerCase().trim();
  const matchedArticles = q ? articles.filter(a => a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q) || a.catLabel.toLowerCase().includes(q)).slice(0, 6) : [];
  const matchedFatwas = q ? fatwas.filter(f => f.q.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q) || f.cat.toLowerCase().includes(q)).slice(0, 6) : [];
  const matchedDownloads = q ? downloads.filter(d => d.title.toLowerCase().includes(q) || d.desc.toLowerCase().includes(q) || d.catLabel.toLowerCase().includes(q)).slice(0, 6) : [];

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 100,
        background: "rgba(11,41,32,.65)", backdropFilter: "blur(4px)",
        display: "flex", alignItems: "flex-start", justifyContent: "center",
        padding: "8vh 16px 16px", overflowY: "auto",
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: "var(--parchment)", border: "1px solid var(--gold)",
          borderRadius: 6, maxWidth: 720, width: "100%",
          boxShadow: "0 12px 48px rgba(0,0,0,.4)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", borderBottom: "1px solid var(--parch-dark)" }}>
          <Search size={16} style={{ color: "var(--gold)" }} />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search fatwas, articles, downloads, topics…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            style={{
              flex: 1, background: "transparent", border: "none", outline: "none",
              fontFamily: "var(--font-serif-stack)", fontSize: "1rem", color: "var(--ink)",
            }}
          />
          <button onClick={onClose} className="chip" style={{ padding: "4px 8px" }}>
            <X size={14} /> Close
          </button>
        </div>
        <div style={{ maxHeight: "60vh", overflowY: "auto" }} className="scroll-area">
          {!q && (
            <p style={{ padding: 32, textAlign: "center", color: "var(--muted-foreground)", fontFamily: "var(--font-sans-stack)", fontSize: ".85rem" }}>
              Start typing to search the entire site…
            </p>
          )}
          {q && !matchedArticles.length && !matchedFatwas.length && !matchedDownloads.length && (
            <p style={{ padding: 32, textAlign: "center", color: "var(--muted-foreground)", fontFamily: "var(--font-sans-stack)", fontSize: ".85rem" }}>
              No results found for &ldquo;{query}&rdquo;.
            </p>
          )}
          {matchedArticles.length > 0 && (
            <div style={{ padding: "12px 16px" }}>
              <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".68rem", letterSpacing: ".12em", textTransform: "uppercase", color: "var(--gold)", marginBottom: 8 }}>Articles</div>
              {matchedArticles.map(a => (
                <button key={a.id} onClick={() => { onOpenArticle(a); onClose(); }} style={{ display: "block", width: "100%", textAlign: "left", background: "none", border: "none", padding: "8px 10px", borderRadius: 3, cursor: "pointer", fontFamily: "var(--font-serif-stack)" }}
                  className="search-result-item"
                >
                  <div style={{ fontWeight: 600, color: "var(--forest)", fontSize: ".92rem" }}>{a.title}</div>
                  <div style={{ fontSize: ".78rem", color: "var(--muted-foreground)", marginTop: 2 }}>{a.catLabel} · {a.date}</div>
                </button>
              ))}
            </div>
          )}
          {matchedFatwas.length > 0 && (
            <div style={{ padding: "12px 16px", borderTop: "1px solid var(--parch-dark)" }}>
              <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".68rem", letterSpacing: ".12em", textTransform: "uppercase", color: "var(--gold)", marginBottom: 8 }}>Fatwas</div>
              {matchedFatwas.map(f => (
                <button key={f.id} onClick={() => { onOpenFatwa(f); onClose(); }} style={{ display: "block", width: "100%", textAlign: "left", background: "none", border: "none", padding: "8px 10px", borderRadius: 3, cursor: "pointer", fontFamily: "var(--font-serif-stack)" }}
                  className="search-result-item"
                >
                  <div style={{ fontWeight: 600, color: "var(--forest)", fontSize: ".92rem" }}>{f.q}</div>
                  <div style={{ fontSize: ".78rem", color: "var(--muted-foreground)", marginTop: 2 }}>{f.cat} · № {String(f.id + 1).padStart(3, "0")}</div>
                </button>
              ))}
            </div>
          )}
          {matchedDownloads.length > 0 && (
            <div style={{ padding: "12px 16px", borderTop: "1px solid var(--parch-dark)" }}>
              <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".68rem", letterSpacing: ".12em", textTransform: "uppercase", color: "var(--gold)", marginBottom: 8 }}>Downloads</div>
              {matchedDownloads.map(d => (
                <a key={d.id} href={`/api/download?file=${encodeURIComponent(d.filename)}&title=${encodeURIComponent(d.title)}`} style={{ display: "block", padding: "8px 10px", borderRadius: 3, textDecoration: "none" }}
                  className="search-result-item"
                >
                  <div style={{ fontWeight: 600, color: "var(--forest)", fontSize: ".92rem" }}>{d.title}</div>
                  <div style={{ fontSize: ".78rem", color: "var(--muted-foreground)", marginTop: 2 }}>{d.catLabel} · {d.meta}</div>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
