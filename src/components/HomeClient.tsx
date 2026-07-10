"use client";
import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, Menu, X, Moon, Mail, MessageSquare, MapPin, FileText, BookOpen, Calendar as CalendarIcon, Bell, Info, Download, Home, ChevronRight, ShieldCheck, Lock, Link2 } from "lucide-react";
import WavingFlag from "./WavingFlag";
import PeacockFeatherCursor from "./PeacockFeatherCursor";
import PrayerTimes from "./PrayerTimes";
import IslamicCalendar from "./IslamicCalendar";
import DidYouKnow from "./DidYouKnow";
import FatwaList, { type Fatwa } from "./FatwaList";
import ArticleGrid, { type Article } from "./ArticleGrid";
import DownloadsGrid, { type DownloadItem } from "./DownloadsGrid";
import SearchOverlay from "./SearchOverlay";
import ArticleModal from "./ArticleModal";
import AdminLogin from "./AdminLogin";
import AdminPanel from "./AdminPanel";
import FatwaModal from "./FatwaModal";
import RandIcon from "./RandIcon";

import CategoryGlyph, { getNormalizedCategory } from "./CategoryGlyph";
import PageBanner from "./PageBanner";

interface HomeClientProps {
  articles: Article[];
  fatwas: Fatwa[];
  downloads: DownloadItem[];
  announcements: { id: number; title: string; body: string; date: string; kind: string }[];
  hadiths: { id: number; text: string; source: string }[];
  dyks: { id: number; text: string }[];
  searchParams?: { page?: string; article?: string; fatwa?: string };
}

type PageId = "home" | "fatwas" | "articles" | "calendar" | "financials" | "downloads" | "announcements" | "links" | "contact";

const NAV: { id: PageId; label: string; arabic: string; icon: typeof Home }[] = [
  { id: "home",          label: "Home",          arabic: "الرئيسية",        icon: Home },
  { id: "fatwas",        label: "Fatwas & Q&A",  arabic: "فتاوى",          icon: BookOpen },
  { id: "articles",      label: "Articles",      arabic: "مقالات",         icon: FileText },
  { id: "calendar",      label: "Calendar",      arabic: "التقويم",        icon: CalendarIcon },
  { id: "financials",    label: "Financials",    arabic: "المؤشرات",       icon: RandIcon },
  { id: "downloads",     label: "Downloads",     arabic: "مكتبة",          icon: Download },
  { id: "announcements", label: "Announcements", arabic: "إعلانات",        icon: Bell },
  { id: "links",          label: "Useful Links",  arabic: "روابط",           icon: Link2 },
  { id: "contact",       label: "Contact",       arabic: "تواصل",          icon: Mail },
];

export default function HomeClient(props: HomeClientProps) {
  const { articles, fatwas, downloads, announcements, hadiths, dyks, searchParams } = props;
  const { data: session, status } = useSession();
  const isEditor = status === "authenticated" && (session?.user as any)?.role === "editor";

  const initialPage = (searchParams?.page as PageId) || "home";
  const [page, setPage] = useState<PageId>(initialPage);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeArticle, setActiveArticle] = useState<Article | null>(null);
  const [navOpen, setNavOpen] = useState(false);
  const [hadithIdx, setHadithIdx] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [activeFatwa, setActiveFatwa] = useState<Fatwa | null>(null);

  // Sync state with initial searchParams
  useEffect(() => {
    if (searchParams?.article) {
      const art = articles.find(a => a.id === parseInt(searchParams.article!, 10));
      if (art) {
        setActiveArticle(art);
        setPage("articles");
      }
    }
    if (searchParams?.fatwa) {
      const fat = fatwas.find(f => f.id === parseInt(searchParams.fatwa!, 10));
      if (fat) {
        setActiveFatwa(fat);
        setPage("fatwas");
      }
    }
  }, [searchParams, articles, fatwas]);

  // Sync state on back/forward browser popstate
  useEffect(() => {
    const handlePopState = () => {
      if (typeof window !== "undefined") {
        const urlParams = new URLSearchParams(window.location.search);
        const p = urlParams.get("page") as PageId || "home";
        const art = urlParams.get("article");
        const fat = urlParams.get("fatwa");
        
        if (art) {
          const found = articles.find(a => a.id === parseInt(art, 10));
          if (found) {
            setActiveArticle(found);
            setPage("articles");
          }
        } else if (fat) {
          const found = fatwas.find(f => f.id === parseInt(fat, 10));
          if (found) {
            setActiveFatwa(found);
            setPage("fatwas");
          }
        } else {
          setPage(p);
          setActiveArticle(null);
          setActiveFatwa(null);
        }
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [articles, fatwas]);

  // Rotate hadith bar
  useEffect(() => {
    const t = setInterval(() => setHadithIdx(i => (i + 1) % hadiths.length), 9000);
    return () => clearInterval(t);
  }, [hadiths.length]);

  // Keyboard shortcuts:
  //   Cmd/Ctrl + K           → search
  //   Cmd/Ctrl + Shift + A   → admin login (if not signed in) or admin panel (if signed in)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        if (isEditor) setPanelOpen(true);
        else setLoginOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isEditor]);

  // When session becomes available after a fresh login, auto-open the panel.
  // Suppressed lint: this is a one-time side-effect of session state change.
  useEffect(() => {
    if (status === "authenticated" && loginOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reactive to external session state
      setLoginOpen(false);
      setPanelOpen(true);
    }
  }, [status, loginOpen]);

  const navigate = useCallback((p: string, params?: { article?: number; fatwa?: number }) => {
    setPage(p as PageId);
    setNavOpen(false);

    if (typeof window !== "undefined") {
      let url = `/?page=${p}`;
      if (params?.article !== undefined) {
        url = `/?article=${params.article}`;
      } else if (params?.fatwa !== undefined) {
        url = `/?fatwa=${params.fatwa}`;
      } else if (p === "home") {
        url = "/";
      }
      window.history.pushState({ page: p, ...params }, "", url);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const onSubmitQuestion = (q: string) => {
    showToast("Your question has been submitted to the Darul Iftā. We will respond via WhatsApp or email, in shā’ Allah.");
  };

  const onSubmitContact = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget; // capture before any await
    const fd = new FormData(form);
    const payload = { name: fd.get("name"), contact: fd.get("contact"), message: fd.get("message") };
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        showToast("Your message has been received. The Jamiat will respond, in shā’ Allah.");
        form.reset();
      } else {
        showToast("There was a problem submitting. Please WhatsApp us directly.");
      }
    } catch {
      showToast("Network error. Please WhatsApp +27 786 786 713.");
    }
  };

  const curHadith = hadiths[hadithIdx] || hadiths[0];

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--parchment)" }}>
      <PeacockFeatherCursor />
      {/* Skip-to-content link for screen reader / keyboard users */}
      <a href="#main-content" className="skip-link">Skip to content</a>

      {/* ── Masthead ── */}
      <header style={{
        background: "linear-gradient(180deg, #0F1A23 0%, var(--ink-navy) 100%)",
        color: "var(--parchment)",
        padding: "0 0 0",
        borderBottom: "2px solid var(--gold)",
      }} className="islamic-pattern-bg">
        <div style={{ maxWidth: 1400, margin: "0 auto", padding: "18px 24px 8px" }} className="masthead-inner">
          {/* Top row: flag (left, moderately large) + bilingual title (right) */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 20 }} className="masthead-row">
            <div className="flag-wrap" style={{ flex: "0 0 auto", padding: "10px 14px 12px", minWidth: 300 }}>
              <WavingFlag width={420} height={180} />
              <div className="flag-caption">
                <span className="en">Jamiatul Ulama Johannesburg</span>
                <span className="ar">جمعية العلماء جوهانسبرغ</span>
              </div>
            </div>
            <div style={{ flex: "1 1 400px", textAlign: "center", minWidth: 280 }}>
              <div style={{ fontFamily: "var(--font-arabic-stack)", direction: "rtl", fontSize: "2.4rem", color: "var(--gold-pale)", lineHeight: 1.2 }}>
                جمعية العلماء جوهانسبرغ
              </div>
              <div style={{ fontFamily: "var(--font-serif-stack)", fontSize: "1.7rem", fontWeight: 600, color: "var(--parch-warm)", lineHeight: 1.15, marginTop: 4 }}>
                Jamiatul Ulama Johannesburg
              </div>
              <div style={{ marginTop: 8, padding: "8px 16px", background: "rgba(184,146,30,.10)", border: "1px solid var(--gold)", borderRadius: 3, display: "inline-block", fontFamily: "var(--font-arabic-stack)", direction: "rtl", color: "var(--gold-pale)", fontSize: "1.05rem" }}>
                وَمَا عَلَيْنَا إِلَّا الْبَلَاغُ الْمُبِينُ
                <span style={{ display: "block", fontFamily: "var(--font-sans-stack)", direction: "ltr", fontSize: ".65rem", color: "var(--gold-light)", letterSpacing: ".08em", marginTop: 2 }}>
                  "Clear propagation is our only responsibility." — Sūrah Yāsīn 36:17
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Headline Banner — creative rotating display ──
            Alternates between:
            1. Hadith of the moment (gold bar, italic)
            2. Latest announcement (teal alert bar with pulse)
            3. Another hadith
            Crossfades every 7s with a smooth slide. */}
        <HeadlineBanner
          hadiths={hadiths}
          announcements={announcements}
          hadithIdx={hadithIdx}
          onNavigate={navigate}
        />

        {/* Nav */}
        <nav style={{ background: "var(--forest-deep)", borderTop: "1px solid var(--gold)", borderBottom: "1px solid var(--gold)" }}>
          <div style={{ maxWidth: 1400, margin: "0 auto", padding: "0 12px", display: "flex", alignItems: "center", gap: 0 }}>
            {/* Mobile menu toggle */}
            <button onClick={() => setNavOpen(o => !o)} className="chip" style={{ display: "none", color: "var(--parchment)", background: "transparent", border: "1px solid var(--gold)" }} id="mobile-menu-btn">
              {navOpen ? <X size={14} /> : <Menu size={14} />}
            </button>
            <div style={{ display: "flex", overflowX: "auto", flex: 1 }} className="nav-scroll no-scrollbar">
              {NAV.map(n => {
                const Icon = n.icon;
                const active = page === n.id;
                return (
                  <button
                    key={n.id}
                    onClick={() => navigate(n.id)}
                    style={{
                      padding: "12px 16px",
                      background: "transparent",
                      border: "none",
                      borderBottom: active ? "2px solid var(--gold-light)" : "2px solid transparent",
                      color: active ? "var(--gold-pale)" : "var(--parch-warm)",
                      fontFamily: "var(--font-sans-stack)",
                      fontSize: ".82rem",
                      letterSpacing: ".04em",
                      cursor: "pointer",
                      display: "flex", alignItems: "center", gap: 6,
                      whiteSpace: "nowrap",
                      transition: "all .18s",
                    }}
                    onMouseEnter={e => { if (!active) { e.currentTarget.style.color = "var(--gold-light)"; e.currentTarget.style.borderBottomColor = "var(--gold)"; } }}
                    onMouseLeave={e => { if (!active) { e.currentTarget.style.color = "var(--parch-warm)"; e.currentTarget.style.borderBottomColor = "transparent"; } }}
                  >
                    <Icon size={13} />
                    {n.label}
                    <span style={{ fontFamily: "var(--font-arabic-stack)", direction: "rtl", fontSize: ".92rem", opacity: .75 }}>{n.arabic}</span>
                    {n.id === "announcements" && <span className="dot-pulse" />}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => setSearchOpen(true)}
              style={{
                padding: "8px 14px", margin: "6px 8px",
                background: "rgba(184,146,30,.12)",
                border: "1px solid var(--gold)",
                color: "var(--gold-pale)",
                borderRadius: 3,
                fontFamily: "var(--font-sans-stack)",
                fontSize: ".78rem",
                cursor: "pointer",
                display: "inline-flex", alignItems: "center", gap: 6,
              }}
            >
              <Search size={13} /> Search <kbd style={{ marginLeft: 4, padding: "1px 5px", border: "1px solid var(--gold)", borderRadius: 2, fontSize: ".65rem" }}>⌘K</kbd>
            </button>
          </div>
          {/* Mobile drawer — all 9 items in a scrollable grid */}
          {navOpen && (
            <div style={{ background: "var(--forest-deep)", padding: "8px 12px", borderTop: "1px solid var(--gold)", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 6, maxHeight: "60vh", overflowY: "auto" }} className="mobile-nav-drawer scroll-area">
              {NAV.map(n => (
                <button key={n.id} onClick={() => navigate(n.id)} style={{
                  padding: "10px 12px", background: page === n.id ? "rgba(184,146,30,.18)" : "transparent",
                  border: "1px solid var(--gold)", color: "var(--gold-pale)",
                  fontFamily: "var(--font-sans-stack)", fontSize: ".78rem",
                  display: "flex", alignItems: "center", gap: 6, justifyContent: "flex-start", cursor: "pointer",
                  borderRadius: 3, whiteSpace: "nowrap",
                }}>
                  <n.icon size={13} /> {n.label}
                </button>
              ))}
            </div>
          )}
        </nav>
      </header>

      {/* ── Page body (animated transitions) ── */}
      <main id="main-content" style={{ flex: 1, maxWidth: 1400, margin: "0 auto", padding: "22px 16px", width: "100%" }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 14, rotateX: -6, filter: "blur(2px)" }}
            animate={{ opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -10, filter: "blur(2px)" }}
            transition={{ duration: .45, ease: [0.4, 0, 0.2, 1] }}
          >
            {page === "home" && (
              <HomeView
                articles={articles}
                fatwas={fatwas}
                downloads={downloads}
                announcements={announcements}
                dyks={dyks}
                onNavigate={navigate}
                onOpenArticle={a => setActiveArticle(a)}
                onOpenFatwa={f => setActiveFatwa(f)}
                onSubmitQuestion={onSubmitQuestion}
              />
            )}
            {page === "fatwas" && (
              <FullPage
                title="Fatwa Archive & Q&A"
                arabic="فتاوى"
                sub="Verified Ḥanafī rulings from the Darul Iftā"
                pageId="fatwas"
              >
                <FatwaList initial={fatwas} onSubmitQuestion={onSubmitQuestion} onOpenFatwa={f => setActiveFatwa(f)} />
              </FullPage>
            )}
            {page === "articles" && (
              <FullPage title="Articles & Publications" arabic="مقالات" sub="Islamic guidance, fiqh, and educational content — complete archive" pageId="articles">
                <ArticleGrid initial={articles} onOpenArticle={a => setActiveArticle(a)} />
              </FullPage>
            )}
            {page === "calendar" && (
              <FullPage title="Islamic Calendar" arabic="التقويم الهجري" sub="Hijri–Gregorian calendar with Sunnah fast days, verified against the Ṣiḥāḥ Sittah" pageId="calendar">
                <IslamicCalendar />
              </FullPage>
            )}
            {page === "financials" && <FinancialsView />}
            {page === "downloads" && (
              <FullPage title="Resource Library" arabic="مكتبة" sub="PDF booklets, guides, posters and scholarly works" pageId="downloads">
                <DownloadsGrid initial={downloads} />
              </FullPage>
            )}
            {page === "announcements" && <AnnouncementsView announcements={announcements} />}
            {page === "links" && <UsefulLinksView />}
            {page === "contact" && <ContactView onSubmit={onSubmitContact} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ── Footer (sticky bottom) ── */}
      <footer style={{ marginTop: "auto" }}>
        <div className="footer-rule" />
        <div className="footer-main">
          <div>
            <div style={{ fontFamily: "var(--font-display-stack)", fontSize: "1.1rem", color: "var(--ink-navy)", fontWeight: 600, marginBottom: 4 }}>
              Jamiatul Ulama Johannesburg
            </div>
            <div style={{ fontFamily: "var(--font-arabic-stack)", direction: "rtl", color: "var(--zellige-teal)", fontSize: "1.05rem", marginBottom: 8 }}>
              جمعية العلماء جوهانسبرغ
            </div>
            <p style={{ fontFamily: "var(--font-serif-stack)", fontSize: ".88rem", color: "var(--ink-mid)", lineHeight: 1.65, maxWidth: 400 }}>
              Serving the Muslim community with verified Islamic guidance, resources, and education — grounded in the Ḥanafī school of jurisprudence.
            </p>
          </div>
          <FooterCol title="Knowledge" items={[
            { label: "Fatwa Archive", onClick: () => navigate("fatwas") },
            { label: "Articles", onClick: () => navigate("articles") },
            { label: "Resource Library", onClick: () => navigate("downloads") },
            { label: "Financial Indicators", onClick: () => navigate("financials") },
          ]} />
          <FooterCol title="Organisation" items={[
            { label: "Useful Links", onClick: () => navigate("links") },
            { label: "Contact Us", onClick: () => navigate("contact") },
            { label: "Announcements", onClick: () => navigate("announcements") },
            { label: "Islamic Calendar", onClick: () => navigate("calendar") },
          ]} />
          <FooterCol title="Contact" items={[
            { label: "Fatwā Q&A — WhatsApp Only", href: "https://wa.me/27786786713" },
            { label: "+27 786 786 713 (WhatsApp Only, NO Calls)", href: "https://wa.me/27786786713" },
            { label: "admin@jamiat.joburg", href: "mailto:admin@jamiat.joburg" },
            { label: "P.O. Box 961195, Brixton, 2019, Johannesburg, South Africa", href: null },
          ]} />
          {/* Banking Details — definition list per §7 of the redesign brief */}
          <div className="banking-block-card">
            <h5 style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".78rem", letterSpacing: ".1em", textTransform: "uppercase", color: "var(--brass)", marginBottom: 10, marginTop: 0 }}>Banking Details</h5>
            <dl className="banking-block">
              <dt>Account Name</dt>
              <dd>Jamiatul Ulama Johannesburg NPC</dd>
              <dt>Bank</dt>
              <dd>FNB</dd>
              <dt>Branch Code</dt>
              <dd>210 835</dd>
              <dt>Account Number</dt>
              <dd>
                6321 4722 399
                <button className="copy-btn" onClick={(e) => { navigator.clipboard?.writeText("63214722399"); e.currentTarget.textContent = "✓ Copied"; e.currentTarget.classList.add("copied"); setTimeout(() => { e.currentTarget.textContent = "Copy"; e.currentTarget.classList.remove("copied"); }, 2000); }}>Copy</button>
              </dd>
              <dt>Swift Code</dt>
              <dd>FIRNZAJJ</dd>
              <dt>Note</dt>
              <dd style={{ fontSize: ".68rem", color: "var(--parch-dark)", lineHeight: 1.5, marginTop: 4 }}>
                Please specify whether the contribution is Lillah, interest, or Zakaat. Add an extra amount for cash deposit Zakaat.
              </dd>
            </dl>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 1448 AH · Jamiatul Ulama Johannesburg · All content verified by the Darul Iftā</span>
          <span style={{ fontFamily: "var(--font-arabic-stack)", direction: "rtl", color: "rgba(200,191,166,.5)" }}>
            وَمَا عَلَيْنَا إِلَّا الْبَلَاغُ الْمُبِينُ · يس ١٧
          </span>
          {/* Discreet Editor entry — invisible to casual visitors; the only
              way to open the admin login without the keyboard shortcut. */}
          <button
            onClick={() => isEditor ? setPanelOpen(true) : setLoginOpen(true)}
            aria-label="Editor access"
            title={isEditor ? "Open Editor Panel (Cmd+Shift+A)" : "Editor sign-in (Cmd+Shift+A)"}
            style={{
              position: "absolute", right: 12, bottom: 10,
              background: "transparent", border: "none",
              color: "rgba(200,191,166,.18)", cursor: "pointer",
              padding: 4, transition: "color .25s",
              display: "inline-flex", alignItems: "center", gap: 4,
              fontFamily: "var(--font-sans-stack)", fontSize: ".68rem",
            }}
            onMouseEnter={e => e.currentTarget.style.color = "var(--gold-light)"}
            onMouseLeave={e => e.currentTarget.style.color = "rgba(200,191,166,.18)"}
          >
            {isEditor ? <ShieldCheck size={11} /> : <Lock size={11} />}
            {isEditor ? "Editor" : ""}
          </button>
        </div>
      </footer>

      {/* Overlays */}
      <SearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        articles={articles}
        fatwas={fatwas}
        downloads={downloads}
        onOpenArticle={a => { setActiveArticle(a); }}
        onOpenFatwa={f => setActiveFatwa(f)}
        onNavigate={navigate}
      />
      <ArticleModal article={activeArticle} onClose={() => setActiveArticle(null)} />
      <FatwaModal fatwa={activeFatwa} onClose={() => setActiveFatwa(null)} />

      {/* Editor auth + admin panel */}
      <AdminLogin
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSuccess={() => {
          // The useEffect watching `status` will close the login modal and
          // open the panel automatically. This callback is a fallback.
          setLoginOpen(false);
        }}
      />
      <AdminPanel
        open={panelOpen && isEditor}
        onClose={() => setPanelOpen(false)}
        onSessionExpired={() => { setPanelOpen(false); setLoginOpen(true); showToast("Session expired. Please sign in again."); }}
      />

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)",
          background: "var(--forest)", color: "var(--gold-pale)",
          padding: "12px 22px", borderRadius: 4, border: "1px solid var(--gold)",
          fontFamily: "var(--font-sans-stack)", fontSize: ".85rem",
          boxShadow: "0 6px 24px rgba(0,0,0,.3)", zIndex: 200,
          maxWidth: "90vw", textAlign: "center",
        }} className="page-flip-enter">
          {toast}
        </div>
      )}
    </div>
  );
}


/* ─── Page-frame helpers ─── */
function FullPage({ title, arabic, sub, pageId, children }: { title: string; arabic: string; sub: string; pageId?: string; children: React.ReactNode }) {
  const isBannerPage = pageId && ["articles", "fatwas", "downloads"].includes(pageId);
  return (
    <div>
      {isBannerPage ? (
        <PageBanner page={pageId as any} />
      ) : (
        <>
          <div className="bilingual-title" style={{ marginBottom: 8 }}>
            <span className="ar">{arabic}</span>
            <span className="en">{title}</span>
          </div>
          <p className="bilingual-sub" style={{ marginBottom: 18 }}>{sub}</p>
        </>
      )}
      {children}
    </div>
  );
}

function FooterCol({ title, items }: { title: string; items: { label: string; onClick?: () => void; href?: string | null }[] }) {
  return (
    <div>
      <h5 style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".78rem", letterSpacing: ".1em", textTransform: "uppercase", color: "var(--gold)", marginBottom: 10 }}>{title}</h5>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {items.map((it, i) => (
          it.href !== undefined && it.href !== null ? (
            <a key={i} href={it.href || "#"} target={it.href?.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" style={{ fontFamily: "var(--font-serif-stack)", fontSize: ".85rem", color: "var(--ink-mid)", textDecoration: "none", cursor: "pointer", transition: "color .15s" }}
              onMouseEnter={e => e.currentTarget.style.color = "var(--forest)"}
              onMouseLeave={e => e.currentTarget.style.color = "var(--ink-mid)"}
            >{it.label}</a>
          ) : (
            <button key={i} onClick={it.onClick} style={{ textAlign: "left", background: "none", border: "none", padding: 0, fontFamily: "var(--font-serif-stack)", fontSize: ".85rem", color: "var(--ink-mid)", cursor: "pointer", transition: "color .15s" }}
              onMouseEnter={e => e.currentTarget.style.color = "var(--forest)"}
              onMouseLeave={e => e.currentTarget.style.color = "var(--ink-mid)"}
            >{it.label}</button>
          )
        ))}
      </div>
    </div>
  );
}

/* ─── Headline Banner — creative rotating display ─── */
/* Alternates between hadith and latest announcements with crossfade slides.
   Each "slide" is 7 seconds. The announcement slide has a pulsing teal dot
   and "NEW ANNOUNCEMENT" label to draw attention. Clicking the announcement
   navigates to the Announcements page. */
function HeadlineBanner({ hadiths, announcements, hadithIdx, onNavigate }: {
  hadiths: { id: number; text: string; source: string }[];
  announcements: { id: number; title: string; body: string; date: string; kind: string }[];
  hadithIdx: number;
  onNavigate: (p: string) => void;
}) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  // Build slides: interleave hadiths with the latest announcements
  const latestAnn = announcements[0];
  const slides: { type: "hadith" | "announcement"; text: string; source?: string; title?: string; date?: string; kind?: string }[] = [];
  if (hadiths.length > 0) {
    const h = hadiths[hadithIdx % hadiths.length];
    slides.push({ type: "hadith", text: h.text, source: h.source });
  }
  if (latestAnn) {
    // For the banner: use ONLY the title — sweet, short, professional
    slides.push({ type: "announcement", text: latestAnn.title, title: latestAnn.title, date: latestAnn.date, kind: latestAnn.kind });
  }
  if (hadiths.length > 1) {
    const h2 = hadiths[(hadithIdx + 1) % hadiths.length];
    slides.push({ type: "hadith", text: h2.text, source: h2.source });
  }
  if (latestAnn && announcements.length > 1) {
    slides.push({ type: "announcement", text: announcements[1].title, title: announcements[1].title, date: announcements[1].date, kind: announcements[1].kind });
  }

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const t = setInterval(() => setSlideIdx(i => (i + 1) % slides.length), 7000);
    return () => clearInterval(t);
  }, [paused, slides.length]);

  if (slides.length === 0) return null;

  const slide = slides[slideIdx % slides.length];
  const isAnn = slide.type === "announcement";

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onClick={() => { if (isAnn) onNavigate("announcements"); }}
      style={{
        marginTop: 8,
        position: "relative",
        overflow: "hidden",
        cursor: isAnn ? "pointer" : "default",
        background: isAnn
          ? "linear-gradient(90deg, #2E6E6A, #1a5450)"
          : "linear-gradient(90deg, #B08D4C, #9a7a3a)",
        color: "#F1E9D8",
        padding: isAnn ? "14px 24px" : "10px 20px",
        fontFamily: "var(--font-serif-stack)",
        fontSize: ".85rem",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        minHeight: isAnn ? 52 : 44,
        borderTop: isAnn ? "1px solid rgba(255,255,255,.2)" : "1px solid rgba(0,0,0,.1)",
        borderBottom: isAnn ? "1px solid rgba(255,255,255,.2)" : "1px solid rgba(0,0,0,.1)",
        transition: "background .8s cubic-bezier(0.65,0,0.35,1), padding .4s ease, min-height .4s ease",
      }}
    >
      {/* Slide indicator dots */}
      <div style={{ position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)", display: "flex", gap: 4, opacity: .4 }}>
        {slides.map((_, i) => (
          <div key={i} style={{
            width: 5, height: 5, borderRadius: "50%",
            background: i === slideIdx % slides.length ? "#F1E9D8" : "rgba(255,255,255,.3)",
            transition: "background .3s",
          }} />
        ))}
      </div>

      {/* Slide content — keyed for re-animation on each change */}
      <div key={slideIdx} style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        maxWidth: 1100,
        animation: "headlineSlide .8s cubic-bezier(0.65,0,0.35,1) both",
      }}>
        {isAnn ? (
          <>
            {/* Pulsing alert dot */}
            <span style={{
              width: 9, height: 9, borderRadius: "50%",
              background: "#5dd4a1", flexShrink: 0,
              boxShadow: "0 0 10px #5dd4a1",
              animation: "livepulse 1.5s infinite",
            }} />
            {/* "ANNOUNCEMENT" label badge */}
            <span style={{
              fontFamily: "var(--font-sans-stack)", fontSize: ".58rem", letterSpacing: ".18em",
              textTransform: "uppercase", fontWeight: 700, flexShrink: 0,
              padding: "3px 8px", background: "rgba(255,255,255,.12)", borderRadius: 2,
            }}>Announcement</span>
            {/* Title only — sweet, short, professional */}
            <span style={{
              fontWeight: 600, fontSize: ".88rem", letterSpacing: ".01em",
              whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
              maxWidth: 700,
            }}>
              {slide.title}
            </span>
            {/* Click-to-read hint */}
            <span style={{
              fontFamily: "var(--font-sans-stack)", fontSize: ".62rem", opacity: .6,
              flexShrink: 0, whiteSpace: "nowrap",
            }}>Read →</span>
          </>
        ) : (
          <>
            <span style={{ fontFamily: "var(--font-arabic-display)", fontSize: "1rem", opacity: .6, flexShrink: 0 }}>ﷺ</span>
            <span style={{ fontStyle: "italic", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>&ldquo;{slide.text}&rdquo;</span>
            <span style={{ fontFamily: "var(--font-mono-stack)", fontSize: ".62rem", opacity: .7, flexShrink: 0, whiteSpace: "nowrap" }}>{slide.source}</span>
          </>
        )}
      </div>
    </div>
  );
}

/* ─── Home view ─── */
function HomeView({ articles, fatwas, downloads, announcements, dyks, onNavigate, onOpenArticle, onOpenFatwa, onSubmitQuestion }: {
  articles: Article[];
  fatwas: Fatwa[];
  downloads: DownloadItem[];
  announcements: { id: number; title: string; body: string; date: string; kind: string }[];
  dyks: { id: number; text: string }[];
  onNavigate: (p: string) => void;
  onOpenArticle: (a: Article) => void;
  onOpenFatwa: (f: Fatwa) => void;
  onSubmitQuestion: (q: string) => void;
}) {
  const featuredArticle = articles.find(a => getNormalizedCategory(a.catLabel) === "qurbani") || articles[0];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 360px", gap: 28 }} className="home-grid">
      <div>
        {/* Featured */}
        <SectionHead en="Featured" ar="مميز" />
        {featuredArticle && (
          <div
            className="scard glow-on-hover clickable"
            style={{ cursor: "pointer", padding: 0, marginBottom: 22, position: "relative" }}
            onClick={() => onOpenArticle(featuredArticle)}
          >
            {/* Verified-Content Seal Overlay */}
            <div className="verified-seal-badge" title="Verified by the Darul Iftā">
              <img
                src="/images/verified_seal.svg"
                alt="Verified by the Darul Ifta"
                style={{ width: "100%", height: "100%" }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 220px", gap: 16 }} className="featured-banner-grid">
              <div className="sbody" style={{ padding: "22px 24px" }}>
                <p style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".68rem", letterSpacing: ".12em", textTransform: "uppercase", color: "var(--gold)", marginBottom: 6 }}>
                  {featuredArticle.catLabel}
                </p>
                <h3 style={{ fontFamily: "var(--font-serif-stack)", fontSize: "1.45rem", fontWeight: 600, color: "var(--forest)", lineHeight: 1.25, marginBottom: 8, paddingRight: 40 }}>
                  {featuredArticle.title}
                </h3>
                <p style={{ fontFamily: "var(--font-serif-stack)", fontSize: ".95rem", color: "var(--ink-mid)", lineHeight: 1.7 }}>
                  {featuredArticle.excerpt}
                </p>
                <div style={{ marginTop: 14, display: "inline-flex", alignItems: "center", gap: 6, color: "var(--gold)", fontFamily: "var(--font-sans-stack)", fontSize: ".85rem", letterSpacing: ".04em" }}>
                  Read the full article <ChevronRight size={14} />
                </div>
              </div>
              <div style={{ padding: "16px 24px 16px 16px", display: "flex", alignItems: "center", justifyContent: "center" }} className="featured-banner-img-wrap">
                <div className="star-clip-frame duotone-filter" style={{ width: 160, height: 160, overflow: "hidden", background: "var(--parch-dark)" }}>
                  <img
                    src="/images/sheep_tailless.png"
                    alt="Tail-docked sheep"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Recent articles */}
        <SectionHead en="Recent Articles" ar="مقالات" actionLabel="View All" onAction={() => onNavigate("articles")} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14, marginBottom: 22 }}>
          {articles.slice(0, 4).map(a => {
            const isQurbani = getNormalizedCategory(a.catLabel) === "qurbani";
            return (
              <div key={a.id} className="scard glow-on-hover clickable" style={{ cursor: "pointer", padding: 0 }} onClick={() => onOpenArticle(a)}>
                {isQurbani && (
                  <div style={{ display: "flex", justifyContent: "center", padding: "16px 16px 0" }} className="article-card-img-wrap">
                    <div className="star-clip-frame duotone-filter" style={{ height: 100, width: 100, overflow: "hidden", background: "var(--parch-dark)" }}>
                      <img
                        src="/images/sheep_tailless.png"
                        alt="Sheep without tails"
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    </div>
                  </div>
                )}
                <div className="sbody" style={{ padding: "14px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                    <span className="tag">{a.catLabel}</span>
                    {!isQurbani && (
                      <div style={{ padding: 4, background: "rgba(176,141,76,0.06)", borderRadius: "50%" }}>
                        <CategoryGlyph category={a.catLabel} size={16} />
                      </div>
                    )}
                  </div>
                  <h4 style={{ fontFamily: "var(--font-serif-stack)", fontSize: ".98rem", fontWeight: 600, color: "var(--forest)", lineHeight: 1.35, marginBottom: 6 }}>
                    {a.title}
                  </h4>
                  <p style={{ fontFamily: "var(--font-serif-stack)", fontSize: ".82rem", color: "var(--ink-mid)", lineHeight: 1.55, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                    {a.excerpt}
                  </p>
                  <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: "var(--font-sans-stack)", fontSize: ".7rem", color: "var(--muted-foreground)" }}>
                    <span>{a.date}</span>
                    <span style={{ color: "var(--gold)" }}>Read →</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <GeometricDivider />

        {/* Fatwa list preview */}
        <SectionHead en="Fatwa Q&A" ar="فتاوى" actionLabel="View All" onAction={() => onNavigate("fatwas")} />
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
          {fatwas.slice(0, 4).map(f => (
            <div key={f.id} className="scard glow-on-hover clickable" style={{ cursor: "pointer", padding: 0 }} onClick={() => onOpenFatwa(f)}>
              <div className="sbody" style={{ padding: "12px 16px", display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  flexShrink: 0,
                  background: "rgba(176,141,76,0.06)",
                  border: "1px solid rgba(176,141,76,0.15)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 8
                }} className="fatwa-glyph-wrap">
                  <CategoryGlyph category={f.cat} size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontFamily: "var(--font-serif-stack)", fontSize: ".92rem", color: "var(--forest)", fontWeight: 500, lineHeight: 1.45, marginBottom: 4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                    {f.q}
                  </p>
                  <span className="tag" style={{ background: "rgba(184,146,30,.12)", color: "var(--forest)", fontSize: ".62rem" }}>{f.cat}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, flexShrink: 0 }}>
                  <span style={{ fontFamily: "var(--font-mono-stack)", fontSize: ".72rem", color: "var(--gold)", fontWeight: 600 }}>
                    № {String(f.id + 1).padStart(3, "0")}
                  </span>
                  <ChevronRight size={14} style={{ color: "var(--gold)" }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <GeometricDivider />

        {/* Latest announcement */}
        <SectionHead en="Latest Announcement" ar="إعلان" actionLabel="View All" onAction={() => onNavigate("announcements")} />
        <AnnouncementCard announcement={announcements[0]} />
      </div>

      {/* Sidebar */}
      <aside style={{ display: "flex", flexDirection: "column", gap: 14 }} className="home-sidebar">
        <PrayerTimes />
        <IslamicCalendar variant="compact" />
        <DidYouKnow initial={dyks} />
        <FinancialCard onNavigate={onNavigate} />
        <ContactCard />
        <DownloadsCard downloads={downloads} onNavigate={onNavigate} />
      </aside>
    </div>
  );
}

function AnnouncementCard({ announcement }: { announcement: { id: number; title: string; body: string; date: string; kind: string } }) {
  if (!announcement) return null;
  const isMoon = announcement.kind === "moon";
  const color = isMoon ? "var(--teal)" :
                announcement.kind === "urgent" ? "var(--maroon)" :
                announcement.kind === "ramadan" ? "var(--forest)" : "var(--gold)";
  return (
    <div className="scard" style={{ padding: 0, borderLeft: `4px solid ${color}` }}>
      <div style={{ display: "flex", gap: 14, alignItems: "center" }} className="announcement-card-inner">
        <div className="sbody" style={{ padding: "14px 18px", flex: 1 }}>
          <h4 style={{ fontFamily: "var(--font-serif-stack)", fontSize: "1.05rem", fontWeight: 600, color: "var(--forest)", marginBottom: 6 }}>
            {announcement.title}
          </h4>
          <p style={{ fontFamily: "var(--font-serif-stack)", fontSize: ".88rem", color: "var(--ink-mid)", lineHeight: 1.65 }}>
            {announcement.body}
          </p>
          <p style={{ marginTop: 8, fontFamily: "var(--font-sans-stack)", fontSize: ".7rem", color: "var(--muted-foreground)", letterSpacing: ".05em" }}>
            {announcement.date}
          </p>
        </div>
        {isMoon && (
          <div style={{ padding: "14px 20px 14px 14px", display: "flex", alignItems: "center", justifyContent: "center" }} className="announcement-img-wrap">
            <div className="star-clip-frame duotone-filter" style={{ width: 80, height: 80, overflow: "hidden", background: "var(--parch-dark)" }}>
              <img
                src="/images/hilal_crescent.png"
                alt="Hilal Crescent Moon"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SectionHead({ en, ar, actionLabel, onAction }: { en: string; ar: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
      <h2 style={{ fontFamily: "var(--font-serif-stack)", fontSize: "1.3rem", fontWeight: 600, color: "var(--forest)" }}>
        {en}
      </h2>
      <span style={{ fontFamily: "var(--font-arabic-stack)", direction: "rtl", color: "var(--gold)", fontSize: "1.15rem" }}>{ar}</span>
      <div style={{ flex: 1, height: 1, background: "linear-gradient(90deg, var(--gold-pale), transparent)" }} />
      {actionLabel && (
        <button onClick={onAction} style={{ background: "none", border: "none", fontFamily: "var(--font-sans-stack)", fontSize: ".78rem", color: "var(--gold)", cursor: "pointer", letterSpacing: ".04em" }}>
          {actionLabel} →
        </button>
      )}
    </div>
  );
}

function GeometricDivider() {
  return (
    <div className="geometric-divider" aria-hidden="true">
      <div className="line" />
      <div className="diamond" />
      <div className="star" />
      <div className="star big" />
      <div className="star" />
      <div className="diamond" />
      <div className="line" />
    </div>
  );
}



function FinancialCard({ onNavigate }: { onNavigate: (p: string) => void }) {
  return (
    <div className="scard clickable" style={{ cursor: "pointer", padding: 0 }} onClick={() => onNavigate("financials")}>
      <div className="shead">
        <span>Financial Indicators</span>
        <span className="ar">المؤشرات المالية</span>
      </div>
      <div style={{ height: "1px", background: "linear-gradient(90deg, var(--gold), var(--parch-dark))" }} />
      <div className="sbody">
        <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--font-sans-stack)", fontSize: ".78rem" }}>
          <tbody>
            <tr style={{ background: "rgba(11,61,46,.06)" }}><td style={{ padding: "5px 6px", color: "var(--ink-mid)" }}><strong>Zakāt Niṣāb</strong></td><td style={{ padding: "5px 6px", textAlign: "right", color: "var(--forest)", fontWeight: 600 }}>R22,136.44</td></tr>
            <tr><td style={{ padding: "5px 6px", color: "var(--ink-mid)" }}>Mahr Fāṭimī</td><td style={{ padding: "5px 6px", textAlign: "right", color: "var(--forest)" }}>R55,342.04</td></tr>
            <tr><td style={{ padding: "5px 6px", color: "var(--ink-mid)" }}>Gold 24 kt/g</td><td style={{ padding: "5px 6px", textAlign: "right", color: "var(--forest)" }}>R2,252.68</td></tr>
            <tr><td style={{ padding: "5px 6px", color: "var(--ink-mid)" }}>Silver/g</td><td style={{ padding: "5px 6px", textAlign: "right", color: "var(--forest)" }}>R36.15</td></tr>
            <tr><td style={{ padding: "5px 6px", color: "var(--ink-mid)" }}>Fidyah (Ḥanafī)</td><td style={{ padding: "5px 6px", textAlign: "right", color: "var(--forest)" }}>R38.00</td></tr>
          </tbody>
        </table>
        <p style={{ marginTop: 10, fontFamily: "var(--font-sans-stack)", fontSize: ".66rem", color: "var(--muted-foreground)", textAlign: "center" }}>
          As at 22 June 2026 · 06 Muḥarram 1448
        </p>
      </div>
    </div>
  );
}

function ContactCard() {
  return (
    <div className="scard">
      <div className="shead">
        <span>Contact &amp; WhatsApp</span>
        <span className="ar">تواصل</span>
      </div>
      <div className="sbody" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <a href="https://wa.me/27786786713" target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", background: "rgba(37,211,102,.10)", border: "1px solid rgba(37,211,102,.3)", borderRadius: 3, textDecoration: "none" }}>
          <MessageSquare size={16} style={{ color: "#25D366", flexShrink: 0 }} />
          <div>
            <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".72rem", color: "var(--muted-foreground)" }}>Fatwā Q&A · WhatsApp Only</div>
            <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".88rem", color: "var(--forest)", fontWeight: 600 }}>+27 786 786 713</div>
          </div>
        </a>
        <a href="mailto:admin@jamiat.joburg" style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", background: "rgba(184,146,30,.10)", border: "1px solid var(--parch-dark)", borderRadius: 3, textDecoration: "none" }}>
          <Mail size={16} style={{ color: "var(--gold)", flexShrink: 0 }} />
          <div>
            <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".72rem", color: "var(--muted-foreground)" }}>Email</div>
            <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".85rem", color: "var(--forest)", fontWeight: 600 }}>admin@jamiat.joburg</div>
          </div>
        </a>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "8px 10px", background: "rgba(11,61,46,.04)", borderRadius: 3 }}>
          <MapPin size={16} style={{ color: "var(--forest)", flexShrink: 0, marginTop: 2 }} />
          <div>
            <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".72rem", color: "var(--muted-foreground)" }}>Postal Address</div>
            <div style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".78rem", color: "var(--ink-mid)", lineHeight: 1.5 }}>
              P.O. Box 961195, Brixton, 2019<br />Johannesburg, South Africa
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DownloadsCard({ downloads, onNavigate }: { downloads: DownloadItem[]; onNavigate: (p: string) => void }) {
  return (
    <div className="scard">
      <div className="shead">
        <span>Resource Library</span>
        <span className="ar">مكتبة</span>
      </div>
      <div className="sbody" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {downloads.slice(0, 3).map(d => (
          <a key={d.id} href={`/api/download?file=${encodeURIComponent(d.filename)}&title=${encodeURIComponent(d.title)}`} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", border: "1px solid var(--parch-dark)", borderRadius: 3, textDecoration: "none", transition: "background .15s" }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(11,61,46,.05)"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >
            <FileText size={14} style={{ color: "var(--gold)", flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "var(--font-serif-stack)", fontSize: ".82rem", color: "var(--forest)", fontWeight: 500 }}>{d.title}</div>
              <div style={{ fontFamily: "var(--font-mono-stack)", fontSize: ".62rem", color: "var(--muted-foreground)" }}>{d.meta}</div>
            </div>
            <Download size={12} style={{ color: "var(--gold)" }} />
          </a>
        ))}
        <button onClick={() => onNavigate("downloads")} className="chip active" style={{ marginTop: 6, justifyContent: "center" }}>
          View All Downloads →
        </button>
      </div>
    </div>
  );
}

/* ─── Financials view ─── */
function FinancialsView() {
  return (
    <div>
      <PageBanner page="financials" />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }} className="fin-grid">
        <div className="scard">
          <div className="shead"><span>Zakāh &amp; Mahr Values</span><span className="ar">الزكاة والمهر</span></div>
          <div className="sbody">
            <FinTable rows={[
              { sec: "Zakāh Obligations" },
              { l: "Zakāt Niṣāb", r: "R22,136.44", hi: true, bold: true },
              { sec: "Mahr" },
              { l: "Mahr Fāṭimī / Mahr Azwājin Nabī ﷺ", r: "R55,342.04", hi: true },
              { l: "Minimum Mahr", r: "R1,106.84" },
              { sec: "Fidyah & Expiation" },
              { l: "Fidyah — Ḥanafī", r: "R38.00" },
              { l: "Fidyah — Shāfi'ī", r: "R13.00" },
            ]} />
          </div>
        </div>
        <div className="scard">
          <div className="shead"><span>Gold &amp; Silver Prices</span><span className="ar">الذهب والفضة</span></div>
          <div className="sbody">
            <FinTable rows={[
              { sec: "Gold (per gram)" },
              { l: "9 karat/g", r: "R844.76" },
              { l: "14 karat/g", r: "R1,306.55", hi: true },
              { l: "18 karat/g", r: "R1,689.51" },
              { l: "21 karat/g", r: "R1,971.10", hi: true },
              { l: "22 karat/g", r: "R2,065.03" },
              { l: "24 karat/g", r: "R2,252.68", hi: true },
              { sec: "Silver" },
              { l: "Silver/g", r: "R36.15" },
              { sec: "Krugerrand (Selling Price)" },
              { l: "1 Krugerrand (1 oz)", r: "R73,300" },
              { l: "½ Krugerrand (0.5 oz)", r: "R36,700", hi: true },
              { l: "¼ Krugerrand (0.25 oz)", r: "R18,450" },
              { l: "1/10 Krugerrand (0.10 oz)", r: "R8,300", hi: true },
            ]} />
            <p style={{ marginTop: 10, fontFamily: "var(--font-sans-stack)", fontSize: ".68rem", color: "var(--muted-foreground)", textAlign: "center" }}>
              As at 17:00 · 06 Muḥarram 1448 · 22 June 2026
            </p>
            <p style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".65rem", color: "var(--muted-foreground)", textAlign: "center", fontStyle: "italic" }}>
              * Krugerrand values are selling price (market value)
            </p>
          </div>
        </div>
      </div>
      <div className="scard" style={{ marginTop: 22, borderLeft: "4px solid var(--gold)" }}>
        <div className="sbody" style={{ padding: "16px 20px" }}>
          <h4 style={{ fontFamily: "var(--font-serif-stack)", fontSize: "1.1rem", color: "var(--forest)", marginBottom: 8 }}>
            About the Niṣāb Threshold
          </h4>
          <p style={{ fontFamily: "var(--font-serif-stack)", fontSize: ".92rem", color: "var(--ink-mid)", lineHeight: 1.75 }}>
            The Niṣāb is the minimum amount of wealth a Muslim must possess before Zakāh becomes obligatory. It is calculated as the equivalent of 612.35 grams of silver or 87.48 grams of gold. The South African Rand values above are updated periodically by the Jamiat based on current precious metal prices. Any Muslim possessing this amount (or equivalent assets) for a full lunar year must pay 2.5% as Zakāh.
          </p>
        </div>
      </div>
    </div>
  );
}

function FinTable({ rows }: { rows: ({ sec: string } | { l: string; r: string; hi?: boolean; bold?: boolean })[] }) {
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--font-sans-stack)", fontSize: ".85rem" }}>
      <tbody>
        {rows.map((row, i) => "sec" in row ? (
          <tr key={i} style={{ background: "rgba(184,146,30,.10)" }}>
            <td colSpan={2} style={{ padding: "6px 8px", color: "var(--forest)", fontWeight: 600, letterSpacing: ".05em", fontSize: ".72rem", textTransform: "uppercase" }}>
              {row.sec}
            </td>
          </tr>
        ) : (
          <tr key={i} style={{ background: row.hi ? "rgba(11,61,46,.04)" : "transparent", borderBottom: "1px solid var(--parch-dark)" }}>
            <td style={{ padding: "6px 8px", color: "var(--ink)", fontWeight: row.bold ? 600 : 400 }}>{row.l}</td>
            <td style={{ padding: "6px 8px", textAlign: "right", color: "var(--forest)", fontWeight: row.bold ? 700 : 500 }}>{row.r}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ─── Announcements view ─── */
function AnnouncementsView({ announcements }: { announcements: { id: number; title: string; body: string; date: string; kind: string }[] }) {
  return (
    <div>
      <PageBanner page="announcements" />
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {announcements.map(a => <AnnouncementCard key={a.id} announcement={a} />)}
      </div>
    </div>
  );
}

/* ─── Useful Links view ─── */
const USEFUL_LINKS = [
  { name: "Jamiatul Ulama of South Africa", url: "http://jusa.co.za", domain: "jusa.co.za", desc: "National body of Muslim scholars" },
  { name: "The Mujlisul Ulama of South Africa", url: "http://www.themajlis.co.za", domain: "themajlis.co.za", desc: "Islamic guidance and publications" },
  { name: "Beneficial Islamic Literature", url: "http://www.asic-sa.co.za", domain: "asic-sa.co.za", desc: "Authentic Islamic literature resource" },
  { name: "Jamiatul Ulama Gauteng", url: "http://www.thejamiat.co.za", domain: "thejamiat.co.za", desc: "Sister organisation — Gauteng region" },
  { name: "Jamiatul Ulama (Northern Cape)", url: "http://www.jamiatnc.co.za", domain: "jamiatnc.co.za", desc: "Sister organisation — Northern Cape" },
  { name: "The Majlis Publications", url: "http://www.themajlis.info", domain: "themajlis.info", desc: "Islamic publications and articles" },
];

function UsefulLinksView() {
  return (
    <div>
      <PageBanner page="links" />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 16 }}>
        {USEFUL_LINKS.map((link, i) => (
          <a
            key={i}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="scard glow-on-hover"
            style={{
              padding: 0, textDecoration: "none",
              cursor: "pointer",
            }}
          >
            <div className="sbody" style={{ padding: "18px 20px" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 8 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 4, flexShrink: 0,
                  background: "linear-gradient(135deg, rgba(46,110,106,.12), rgba(176,141,76,.12))",
                  border: "1px solid rgba(46,110,106,.2)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <Link2 size={16} style={{ color: "#2E6E6A" }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontFamily: "var(--font-serif-stack)", fontSize: ".95rem", fontWeight: 600,
                    color: "#1B2A38", lineHeight: 1.35, marginBottom: 2,
                  }}>
                    {link.name}
                  </div>
                  <div style={{
                    fontFamily: "var(--font-mono-stack)", fontSize: ".68rem",
                    color: "#2E6E6A", letterSpacing: ".02em",
                  }}>
                    {link.domain}
                  </div>
                </div>
                <ChevronRight size={14} style={{ color: "#B08D4C", marginTop: 4, flexShrink: 0 }} />
              </div>
              <p style={{
                fontFamily: "var(--font-serif-stack)", fontSize: ".8rem", color: "#5A5750",
                lineHeight: 1.5, margin: 0,
              }}>
                {link.desc}
              </p>
            </div>
          </a>
        ))}
      </div>

      {/* Mission verse footer */}
      <div style={{
        marginTop: 28, padding: "20px 24px",
        background: "linear-gradient(135deg, rgba(46,110,106,.06), rgba(176,141,76,.06))",
        border: "1px solid rgba(176,141,76,.25)", borderRadius: 4,
        textAlign: "center",
      }}>
        <p style={{
          fontFamily: "var(--font-arabic-stack)", direction: "rtl",
          fontSize: "1.4rem", color: "#1B2A38", lineHeight: 1.5, marginBottom: 8,
        }}>
          وَمَا عَلَيْنَا إِلَّا الْبَلَاغُ الْمُبِينُ
        </p>
        <p style={{
          fontFamily: "var(--font-serif-stack)", fontStyle: "italic",
          fontSize: ".88rem", color: "#5A5750",
        }}>
          &ldquo;Clear propagation is our only responsibility.&rdquo; — Sūrah Yāsīn 36:17
        </p>
      </div>
    </div>
  );
}

/* ─── Contact view ─── */
function ContactView({ onSubmit }: { onSubmit: (e: React.FormEvent<HTMLFormElement>) => void }) {
  return (
    <div>
      <div className="bilingual-title" style={{ marginBottom: 8 }}>
        <span className="ar">تواصل معنا</span>
        <span className="en">Contact Us</span>
      </div>
      <p className="bilingual-sub" style={{ marginBottom: 18 }}>Get in touch with the Jamiat</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }} className="contact-grid">
        <div className="scard">
          <div className="shead"><span>Office &amp; Postal Address</span><span className="ar">العنوان</span></div>
          <div className="sbody">
            <div style={{ fontFamily: "var(--font-serif-stack)", fontSize: ".95rem", lineHeight: 1.75, color: "var(--ink)", marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 6 }}>
                <MapPin size={15} style={{ color: "var(--forest)", marginTop: 3, flexShrink: 0 }} />
                <div>
                  Jamiatul Ulama Johannesburg<br />
                  P.O. Box 961195, Brixton, 2019<br />
                  Johannesburg, South Africa
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <Mail size={15} style={{ color: "var(--gold)", flexShrink: 0 }} />
                <a href="mailto:admin@jamiat.joburg" style={{ color: "var(--forest)", textDecoration: "none" }}>admin@jamiat.joburg</a>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <Mail size={15} style={{ color: "var(--gold)", flexShrink: 0 }} />
                <a href="mailto:jamiat.joburg@gmail.com" style={{ color: "var(--forest)", textDecoration: "none" }}>jamiat.joburg@gmail.com</a>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <FileText size={15} style={{ color: "var(--maroon)", flexShrink: 0 }} />
                Fax: 0865 777 786
              </div>
            </div>
            <iframe
              className="map-frame"
              height={200}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src="https://www.google.com/maps?q=Brixton,Johannesburg,South+Africa&output=embed"
              title="Map: Brixton, Johannesburg"
            />
          </div>
        </div>

        <div className="scard">
          <div className="shead"><span>WhatsApp &amp; Send a Message</span><span className="ar">رسالة</span></div>
          <div className="sbody">
            <div style={{ marginBottom: 14, padding: "10px 12px", background: "rgba(37,211,102,.10)", border: "1px solid rgba(37,211,102,.3)", borderRadius: 3 }}>
              <strong style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".85rem", color: "var(--forest)" }}>
                Fatwā Q&A — WhatsApp Only:
              </strong>
              <a href="https://wa.me/27786786713" target="_blank" rel="noopener noreferrer" style={{ display: "block", fontFamily: "var(--font-mono-stack)", fontSize: "1rem", color: "var(--forest)", marginTop: 4, textDecoration: "none" }}>
                +27 786 786 713
              </a>
              <p style={{ marginTop: 6, color: "var(--maroon)", fontStyle: "italic", fontFamily: "var(--font-sans-stack)", fontSize: ".78rem" }}>
                Please submit queries via WhatsApp message only — no voice calls on this number.
              </p>
            </div>
            <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <label style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".78rem", color: "var(--muted-foreground)", display: "block", marginBottom: 4 }}>Your Name</label>
                <input name="name" type="text" placeholder="Full name" required className="input-parch" />
              </div>
              <div>
                <label style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".78rem", color: "var(--muted-foreground)", display: "block", marginBottom: 4 }}>Email / Phone</label>
                <input name="contact" type="text" placeholder="How to reach you" required className="input-parch" />
              </div>
              <div>
                <label style={{ fontFamily: "var(--font-sans-stack)", fontSize: ".78rem", color: "var(--muted-foreground)", display: "block", marginBottom: 4 }}>Message</label>
                <textarea name="message" rows={4} placeholder="Your enquiry..." required className="input-parch" style={{ resize: "vertical" }} />
              </div>
              <button type="submit" className="chip active" style={{ alignSelf: "flex-start", padding: "10px 20px" }}>
                Send Message →
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
