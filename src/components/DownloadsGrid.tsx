"use client";
import { useState } from "react";
import { Search, Download, X } from "lucide-react";

export interface DownloadItem {
  id: number;
  title: string;
  cat: string;
  catLabel: string;
  meta: string;
  desc: string;
  filename: string;
}

const DOWNLOAD_CATS = [
  { key: "all", label: "All" },
  { key: "fiqh", label: "Fiqh" },
  { key: "salah", label: "Ṣalāh" },
  { key: "zakah", label: "Zakāh" },
  { key: "urdu", label: "Urdu" },
];

export default function DownloadsGrid({ initial }: { initial: DownloadItem[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const filtered = initial.filter(d => {
    const matchCat = filter === "all" || d.cat === filter;
    const q = query.toLowerCase().trim();
    const matchQ = !q || d.title.toLowerCase().includes(q) || d.desc.toLowerCase().includes(q) || d.catLabel.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  return (
    <div>
      <div className="archive-search" style={{ marginBottom: 12, position: "relative" }}>
        <input
          className="input-parch"
          type="text"
          placeholder="Search downloads…"
          value={query}
          onChange={e => setQuery(e.target.value)}
          style={{ paddingLeft: 36, paddingRight: 36 }}
        />
        <Search size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--muted-foreground)" }} />
        {query && (
          <button onClick={() => setQuery("")} style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "var(--muted-foreground)", cursor: "pointer" }}>
            <X size={14} />
          </button>
        )}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
        {DOWNLOAD_CATS.map(c => (
          <button key={c.key} onClick={() => setFilter(c.key)} className={`chip ${filter === c.key ? "active" : ""}`}>
            {c.label}
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14 }}>
        {filtered.length === 0 && (
          <p style={{ gridColumn: "1 / -1", textAlign: "center", color: "var(--muted-foreground)", padding: 32, fontFamily: "var(--font-sans-stack)", fontSize: ".9rem" }}>
            No downloads match your search.
          </p>
        )}
        {filtered.map(d => {
          const isBahishti = d.title.toLowerCase().includes("bahishti");
          return (
            <div key={d.id} className="scard glow-on-hover" style={{ padding: 0 }}>
              <div style={{ display: "flex", gap: 14 }} className="download-card-inner">
                {/* Book Cover Thumbnail Section */}
                <div style={{
                  width: 90,
                  height: 130,
                  flexShrink: 0,
                  background: isBahishti ? "var(--parch-dark)" : "linear-gradient(135deg, var(--forest) 0%, #06221a 100%)",
                  borderRight: "1px solid rgba(176,141,76,0.25)",
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: 8,
                  boxShadow: "2px 0 6px rgba(0,0,0,0.15)",
                  overflow: "hidden"
                }} className="book-cover-thumbnail">
                  {/* Spine effect */}
                  <div style={{
                    position: "absolute", left: 0, top: 0, bottom: 0, width: 5,
                    background: "rgba(0,0,0,0.25)",
                    boxShadow: "1px 0 2px rgba(0,0,0,0.2)",
                    zIndex: 2
                  }} />
                  {isBahishti ? (
                    <img
                      src="/images/bahishti_zewar_cover.png"
                      alt="Bahishti Zewar Cover"
                      style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute", inset: 0 }}
                      className="duotone-filter"
                    />
                  ) : (
                    <img
                      src={`/api/pdf-thumbnail?title=${encodeURIComponent(d.title)}&cat=${encodeURIComponent(d.catLabel)}`}
                      alt={d.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute", inset: 0 }}
                    />
                  )}
                </div>

                <div className="sbody" style={{ padding: "14px 16px 14px 0", flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <span className="tag">{d.catLabel}</span>
                    <span style={{ fontFamily: "var(--font-mono-stack)", fontSize: ".62rem", color: "var(--muted-foreground)" }}>{d.meta}</span>
                  </div>
                  <h4 style={{ fontFamily: "var(--font-serif-stack)", fontSize: ".92rem", fontWeight: 600, color: "var(--forest)", lineHeight: 1.3, marginBottom: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {d.title}
                  </h4>
                  <p style={{ fontFamily: "var(--font-serif-stack)", fontSize: ".8rem", color: "var(--ink-mid)", lineHeight: 1.5, marginBottom: 10, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                    {d.desc}
                  </p>
                  <a
                    href={`/api/download?file=${encodeURIComponent(d.filename)}&title=${encodeURIComponent(d.title)}`}
                    className="chip active"
                    style={{ display: "inline-flex", alignItems: "center", gap: 6, textDecoration: "none", padding: "4px 10px", fontSize: ".72rem" }}
                  >
                    <Download size={11} /> Download PDF
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
