"use client";
import { useEffect, useState, useCallback } from "react";
import { signOut } from "next-auth/react";
import {
  X, Plus, Edit2, Trash2, Save, RefreshCw, ShieldCheck, FileText,
  BookOpen, Download, Bell, Sparkles, Clock, ScrollText, Loader2,
} from "lucide-react";

/**
 * AdminPanel — full CRUD drawer for the editor.
 *
 * Tabs:
 *   Articles, Fatwas, Downloads, Announcements, Hadiths, DYKs, Prayer, Audit
 *
 * Every mutation POSTs/PUTs/DELETEs to /api/admin/<entity>. Each route is
 * gated by `requireEditor()` (server-side session check) and writes an
 * audit-log entry. The local list state is refreshed after every mutation
 * so the editor always sees the latest data.
 *
 * On any 401 response the drawer auto-closes and shows the login modal
 * again (session expired).
 */

type Tab = "articles" | "fatwas" | "downloads" | "announcements" | "hadiths" | "dyks" | "prayer" | "audit";

const TABS: { id: Tab; label: string; icon: typeof FileText }[] = [
  { id: "articles",      label: "Articles",      icon: FileText },
  { id: "fatwas",        label: "Fatwas",        icon: BookOpen },
  { id: "downloads",     label: "Downloads",     icon: Download },
  { id: "announcements", label: "Announcements", icon: Bell },
  { id: "hadiths",       label: "Hadiths",       icon: ScrollText },
  { id: "dyks",          label: "Did You Know",  icon: Sparkles },
  { id: "prayer",        label: "Prayer Times",  icon: Clock },
  { id: "audit",         label: "Audit Log",     icon: ShieldCheck },
];

interface AdminPanelProps {
  open: boolean;
  onClose: () => void;
  onSessionExpired: () => void;
}

export default function AdminPanel({ open, onClose, onSessionExpired }: AdminPanelProps) {
  const [tab, setTab] = useState<Tab>("articles");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [creating, setCreating] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/${tab}`, { cache: "no-store" });
      if (res.status === 401) { onSessionExpired(); return; }
      const data = await res.json();
      setItems(data.items || []);
    } catch {
      showToast("Network error while loading");
    } finally {
      setLoading(false);
    }
  }, [tab, onSessionExpired]);

  useEffect(() => {
    if (open) {
      setEditing(null);
      setCreating(false);
      loadItems();
    }
  }, [open, tab, loadItems]);

  const handleSave = async (payload: any, id?: number) => {
    const method = id ? "PUT" : "POST";
    const url = id ? `/api/admin/${tab}?id=${id}` : `/api/admin/${tab}`;
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.status === 401) { onSessionExpired(); return false; }
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      showToast("Save failed: " + (err.error || res.statusText));
      return false;
    }
    showToast(id ? "Updated successfully" : "Created successfully");
    setEditing(null);
    setCreating(false);
    await loadItems();
    return true;
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this record? This action is audit-logged and cannot be undone.")) return;
    const res = await fetch(`/api/admin/${tab}?id=${id}`, { method: "DELETE" });
    if (res.status === 401) { onSessionExpired(); return; }
    if (!res.ok) { showToast("Delete failed"); return; }
    showToast("Deleted");
    await loadItems();
  };

  if (!open) return null;

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 150,
      display: "flex", justifyContent: "flex-end",
    }}>
      {/* Backdrop */}
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(6,41,32,.55)", backdropFilter: "blur(3px)" }} />

      {/* Drawer */}
      <div style={{
        position: "relative", width: "min(1100px, 96vw)", height: "100vh",
        background: "var(--parchment)",
        borderLeft: "2px solid var(--gold)",
        boxShadow: "-12px 0 48px rgba(0,0,0,.3)",
        display: "flex", flexDirection: "column",
        overflow: "hidden",
      }} className="page-flip-enter">
        {/* Header */}
        <div style={{
          padding: "12px 20px", background: "linear-gradient(180deg, var(--forest-deep), var(--forest))",
          color: "var(--gold-pale)",
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12,
          borderBottom: "1px solid var(--gold)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <ShieldCheck size={20} style={{ color: "var(--gold-light)" }} />
            <div>
              <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".92rem", fontWeight: 600, letterSpacing: ".08em" }}>
                EDITOR PANEL
              </div>
              <div style={{ fontFamily: "var(--font-arabic-stack)", direction: "rtl", fontSize: ".9rem", color: "var(--gold-light)" }}>
                لوحة المحرر
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button type="button" onClick={loadItems} className="chip" style={{ color: "var(--gold-pale)", background: "transparent", border: "1px solid var(--gold)" }}>
              <RefreshCw size={12} /> Refresh
            </button>
            <button type="button" onClick={() => { signOut({ redirect: false }); onClose(); }} className="chip" style={{ color: "var(--gold-pale)", background: "transparent", border: "1px solid var(--maroon)" }}>
              Sign Out
            </button>
            <button type="button" onClick={onClose} style={{ background: "none", border: "none", color: "var(--gold-pale)", cursor: "pointer", padding: 4 }}>
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Body: tabs + content */}
        <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
          {/* Tab sidebar */}
          <nav style={{
            width: 200, background: "var(--parch-warm)",
            borderRight: "1px solid var(--parch-dark)",
            padding: "12px 8px", display: "flex", flexDirection: "column", gap: 2,
            overflowY: "auto",
          }} className="scroll-area">
            {TABS.map(t => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => { setTab(t.id); setEditing(null); setCreating(false); }}
                  style={{
                    padding: "10px 12px", background: active ? "var(--forest)" : "transparent",
                    border: "none", borderRadius: 3, cursor: "pointer",
                    display: "flex", alignItems: "center", gap: 8,
                    fontFamily: "var(--font-sans-stack)", fontSize: ".82rem",
                    color: active ? "var(--gold-pale)" : "var(--ink-mid)",
                    fontWeight: active ? 600 : 400, textAlign: "left",
                    transition: "all .15s",
                  }}
                >
                  <Icon size={14} />
                  {t.label}
                </button>
              );
            })}
          </nav>

          {/* Content area */}
          <div style={{ flex: 1, padding: "16px 20px", overflowY: "auto" }} className="scroll-area">
            {/* Action bar */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h3 style={{ fontFamily: "var(--font-serif-stack)", fontSize: "1.2rem", color: "var(--forest)", fontWeight: 600 }}>
                {TABS.find(t => t.id === tab)?.label}
                <span style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".72rem", color: "var(--muted-foreground)", marginLeft: 10 }}>
                  ({items.length} records)
                </span>
              </h3>
              {tab !== "audit" && (
                <button type="button" onClick={() => { setCreating(true); setEditing(null); }} className="chip active" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <Plus size={14} /> New
                </button>
              )}
            </div>

            {loading && (
              <div style={{ textAlign: "center", padding: 40, color: "var(--muted-foreground)" }}>
                <Loader2 size={20} className="animate-spin" style={{ display: "inline-block" }} />
              </div>
            )}

            {!loading && tab === "audit" && <AuditView items={items} />}
            {!loading && tab !== "audit" && creating && (
              <EditForm
                tab={tab}
                onSave={(payload) => handleSave(payload)}
                onCancel={() => setCreating(false)}
              />
            )}
            {!loading && tab !== "audit" && editing && (
              <EditForm
                tab={tab}
                initial={editing}
                onSave={(payload) => handleSave(payload, editing.id)}
                onCancel={() => setEditing(null)}
              />
            )}
            {!loading && tab !== "audit" && !creating && !editing && (
              <ListView tab={tab} items={items} onEdit={setEditing} onDelete={handleDelete} />
            )}
          </div>
        </div>

        {/* Toast */}
        {toast && (
          <div style={{
            position: "absolute", bottom: 20, left: "50%", transform: "translateX(-50%)",
            background: "var(--forest)", color: "var(--gold-pale)",
            padding: "10px 20px", borderRadius: 4, border: "1px solid var(--gold)",
            fontFamily: "var(--font-sans-stack)", fontSize: ".82rem",
            boxShadow: "0 4px 16px rgba(0,0,0,.3)",
          }}>
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── List view (read-only table of records) ─── */
function ListView({ tab, items, onEdit, onDelete }: { tab: Tab; items: any[]; onEdit: (item: any) => void; onDelete: (id: number) => void }) {
  if (items.length === 0) {
    return <p style={{ textAlign: "center", padding: 40, color: "var(--muted-foreground)", fontFamily: "var(--font-sans-stack)" }}>No records. Click "New" to create one.</p>;
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {items.map(item => (
        <div key={item.id} className="scard" style={{ padding: 0 }}>
          <div className="sbody" style={{ padding: "12px 14px", display: "flex", alignItems: "flex-start", gap: 12 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{ fontFamily: "var(--font-mono-stack)", fontSize: ".68rem", color: "var(--muted-foreground)" }}>#{item.id}</span>
                {item.cat && <span className="tag">{item.cat}</span>}
                {item.catLabel && <span className="tag">{item.catLabel}</span>}
                {item.kind && <span className="tag">{item.kind}</span>}
                {item.order !== undefined && <span className="tag">order: {item.order}</span>}
              </div>
              <div style={{ fontFamily: "var(--font-serif-stack)", fontSize: ".92rem", color: "var(--forest)", fontWeight: 500, lineHeight: 1.35, marginBottom: 4 }}>
                {item.title || item.q || item.text || item.name || item.label || "(no title)"}
              </div>
              {(item.excerpt || item.answer || item.desc || item.body || item.source || item.meaning || item.start) && (
                <div style={{ fontFamily: "var(--font-serif-stack)", fontSize: ".8rem", color: "var(--ink-mid)", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  {item.excerpt || item.answer || item.desc || item.body || (item.source ? "Source: " + item.source : "") || (item.start ? `${item.start} – ${item.end}` : "")}
                </div>
              )}
              {item.date && (
                <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".68rem", color: "var(--muted-foreground)", marginTop: 4 }}>
                  {item.date}
                </div>
              )}
            </div>
            <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
              <button type="button" onClick={() => onEdit(item)} className="chip" style={{ padding: "4px 8px" }} aria-label="Edit">
                <Edit2 size={12} />
              </button>
              <button type="button" onClick={() => onDelete(item.id)} className="chip" style={{ padding: "4px 8px", color: "var(--maroon)", borderColor: "var(--maroon)" }} aria-label="Delete">
                <Trash2 size={12} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Edit / Create form (schema varies by tab) ─── */
function EditForm({ tab, initial, onSave, onCancel }: { tab: Tab; initial?: any; onSave: (payload: any) => Promise<boolean>; onCancel: () => void }) {
  const [draft, setDraft] = useState<any>(initial ? { ...initial } : {});
  const [saving, setSaving] = useState(false);

  const fields = SCHEMAS[tab] || [];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onSave(draft);
    setSaving(false);
  };

  return (
    <form onSubmit={submit} className="scard" style={{ padding: 0 }}>
      <div className="sbody" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".78rem", color: "var(--muted-foreground)", letterSpacing: ".08em", textTransform: "uppercase" }}>
          {initial ? `Editing #${initial.id}` : "New record"}
        </div>
        {fields.map(f => (
          <div key={f.key}>
            <label style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".78rem", color: "var(--muted-foreground)", display: "block", marginBottom: 4 }}>
              {f.label} {f.required && <span style={{ color: "var(--maroon)" }}>*</span>}
            </label>
            {f.type === "textarea" ? (
              <textarea
                value={draft[f.key] ?? ""}
                onChange={e => setDraft({ ...draft, [f.key]: e.target.value })}
                required={f.required}
                rows={f.rows || 4}
                className="input-parch"
                style={{ resize: "vertical", minHeight: 80 }}
                maxLength={f.maxlength || 50000}
              />
            ) : f.type === "select" ? (
              <select
                value={draft[f.key] ?? ""}
                onChange={e => setDraft({ ...draft, [f.key]: e.target.value })}
                required={f.required}
                className="input-parch"
              >
                <option value="">— select —</option>
                {f.options?.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <input
                type={f.type === "number" ? "number" : "text"}
                value={draft[f.key] ?? ""}
                onChange={e => setDraft({ ...draft, [f.key]: f.type === "number" ? Number(e.target.value) : e.target.value })}
                required={f.required}
                className="input-parch"
                maxLength={f.maxlength || 500}
                pattern={f.pattern}
                placeholder={f.placeholder}
              />
            )}
          </div>
        ))}
        <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
          <button type="submit" disabled={saving} className="chip active" style={{ display: "inline-flex", alignItems: "center", gap: 6, opacity: saving ? 0.6 : 1 }}>
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} {initial ? "Save Changes" : "Create"}
          </button>
          <button type="button" onClick={onCancel} className="chip">Cancel</button>
        </div>
      </div>
    </form>
  );
}

/* ─── Audit log view ─── */
function AuditView({ items }: { items: any[] }) {
  if (items.length === 0) return <p style={{ textAlign: "center", padding: 40, color: "var(--muted-foreground)" }}>No audit entries yet.</p>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {items.map(l => (
        <div key={l.id} style={{
          padding: "8px 12px", background: "var(--parch-warm)",
          border: "1px solid var(--parch-dark)", borderRadius: 3,
          display: "grid", gridTemplateColumns: "100px 80px 100px 1fr 120px", gap: 12, alignItems: "center",
          fontFamily: "var(--font-sans-stack)", fontSize: ".76rem",
        }}>
          <span style={{ color: "var(--muted-foreground)" }}>{new Date(l.createdAt).toLocaleString()}</span>
          <span style={{
            padding: "2px 6px", borderRadius: 2, textAlign: "center", fontWeight: 600,
            background: l.action === "create" ? "rgba(11,100,50,.15)" : l.action === "update" ? "rgba(184,146,30,.20)" : l.action === "delete" ? "rgba(122,31,43,.18)" : "rgba(11,61,46,.08)",
            color: l.action === "create" ? "#0a5c1a" : l.action === "update" ? "var(--gold)" : l.action === "delete" ? "var(--maroon)" : "var(--forest)",
          }}>
            {l.action}
          </span>
          <span style={{ color: "var(--forest)", fontWeight: 500 }}>{l.entity}{l.entityId ? ` #${l.entityId}` : ""}</span>
          <span style={{ color: "var(--ink-mid)", fontFamily: "var(--font-mono-stack)", fontSize: ".7rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {l.username} {l.ip && `· ${l.ip}`}
          </span>
          <span style={{ color: "var(--muted-foreground)", fontSize: ".68rem", textAlign: "right" }}>
            {l.userAgent?.slice(0, 40) || "—"}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ─── Per-tab field schemas (drives the dynamic edit form) ─── */
const SCHEMAS: Record<Tab, { key: string; label: string; type?: "text" | "textarea" | "select" | "number"; required?: boolean; options?: string[]; rows?: number; maxlength?: number; pattern?: string; placeholder?: string }[]> = {
  articles: [
    { key: "title", label: "Title", required: true, maxlength: 500 },
    { key: "cat", label: "Category key", required: true, maxlength: 50, placeholder: "fiqh / salah / zakah / akhlaq / bidah" },
    { key: "catLabel", label: "Category label", required: true, maxlength: 50 },
    { key: "date", label: "Hijri date", required: true, maxlength: 100, placeholder: "e.g. 12 Dhul-Hijjah 1446" },
    { key: "excerpt", label: "Excerpt", required: true, type: "textarea", rows: 3, maxlength: 1000 },
    { key: "body", label: "Full body", required: true, type: "textarea", rows: 12, maxlength: 50000 },
  ],
  fatwas: [
    { key: "q", label: "Question", required: true, type: "textarea", rows: 3, maxlength: 1000 },
    { key: "cat", label: "Category", required: true, maxlength: 50 },
    { key: "answer", label: "Answer", required: true, type: "textarea", rows: 8, maxlength: 20000 },
    { key: "source", label: "Source citation", required: true, maxlength: 300 },
  ],
  downloads: [
    { key: "title", label: "Title", required: true, maxlength: 300 },
    { key: "cat", label: "Category key", required: true, maxlength: 50 },
    { key: "catLabel", label: "Category label", required: true, maxlength: 50 },
    { key: "meta", label: "Meta (e.g. 'PDF · 24 pages')", required: true, maxlength: 200 },
    { key: "desc", label: "Description", required: true, type: "textarea", rows: 3, maxlength: 1000 },
    { key: "filename", label: "Filename (must end in .pdf)", required: true, maxlength: 200, pattern: "^[\\w.-]+\\.pdf$", placeholder: "my-booklet.pdf" },
  ],
  announcements: [
    { key: "title", label: "Title", required: true, maxlength: 300 },
    { key: "body", label: "Body", required: true, type: "textarea", rows: 6, maxlength: 5000 },
    { key: "date", label: "Date label", required: true, maxlength: 100 },
    { key: "kind", label: "Kind", required: true, type: "select", options: ["urgent", "info", "moon", "ramadan"] },
  ],
  hadiths: [
    { key: "text", label: "Hadith text (English)", required: true, type: "textarea", rows: 3, maxlength: 1000 },
    { key: "source", label: "Source (specific book + number)", required: true, maxlength: 300, placeholder: "Ṣaḥīḥ al-Bukhārī 6018 · Ṣaḥīḥ Muslim 47" },
  ],
  dyks: [
    { key: "text", label: "Did-You-Know text (with citation)", required: true, type: "textarea", rows: 4, maxlength: 1000 },
  ],
  prayer: [
    { key: "name", label: "Name (e.g. Fajr)", required: true, maxlength: 50 },
    { key: "arabic", label: "Arabic name", required: true, maxlength: 50 },
    { key: "start", label: "Azaan time (HH:MM)", required: true, pattern: "^\\d{2}:\\d{2}$", placeholder: "06:00" },
    { key: "end", label: "Jama'ah time (HH:MM)", required: true, pattern: "^\\d{2}:\\d{2}$", placeholder: "06:15" },
    { key: "order", label: "Sort order", required: true, type: "number" },
  ],
  audit: [],
};
