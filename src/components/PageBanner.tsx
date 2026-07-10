"use client";
import React from "react";

interface PageBannerProps {
  page: "articles" | "fatwas" | "calendar" | "financials" | "downloads" | "announcements" | "links";
}

export default function PageBanner({ page }: PageBannerProps) {
  const getBannerConfig = () => {
    switch (page) {
      case "articles":
        return {
          title: "Articles & Publications",
          arabic: "مقالات علمية",
          sub: "Islamic guidance, fiqh, and educational content — complete archive",
          color: "var(--zellige-teal)",
          bgGradient: "linear-gradient(135deg, rgba(46,110,106,0.06) 0%, rgba(176,141,76,0.04) 100%)",
          borderColor: "rgba(46,110,106,0.25)",
          svg: (
            <svg viewBox="0 0 100 100" width="80" height="80" fill="none" stroke="var(--zellige-teal)" strokeWidth="1.2">
              {/* Stacked manuscripts & quill */}
              <rect x="20" y="25" width="50" height="60" rx="3" strokeWidth="1.5" />
              <line x1="28" y1="38" x2="62" y2="38" />
              <line x1="28" y1="48" x2="62" y2="48" />
              <line x1="28" y1="58" x2="62" y2="58" />
              <line x1="28" y1="68" x2="50" y2="68" />
              {/* Second document behind */}
              <path d="M30 15h38c2 0 4 2 4 4v50" strokeDasharray="3,3" />
              {/* Quill */}
              <path d="M78 22c-3-3-10-3-15 2L42 45l-2 8 8-2 21-21c5-5 5-12 2-15z" fill="rgba(46,110,106,0.1)" />
              <path d="M45 42l15 15M40 53l3-3" />
            </svg>
          )
        };
      case "fatwas":
        return {
          title: "Fatwa Archive & Q&A",
          arabic: "فتاوى دار الإفتاء",
          sub: "Verified Ḥanafī rulings and community queries from the Darul Iftā",
          color: "var(--rubric-maroon)",
          bgGradient: "linear-gradient(135deg, rgba(122,46,46,0.06) 0%, rgba(176,141,76,0.04) 100%)",
          borderColor: "rgba(122,46,46,0.25)",
          svg: (
            <svg viewBox="0 0 100 100" width="80" height="80" fill="none" stroke="var(--rubric-maroon)" strokeWidth="1.2">
              {/* Scales of Justice & Quill */}
              <line x1="50" y1="20" x2="50" y2="80" strokeWidth="2" />
              <line x1="25" y1="32" x2="75" y2="32" strokeWidth="2" strokeLinecap="round" />
              {/* Scale bowls */}
              <path d="M25 32l-8 25h16z" fill="rgba(122,46,46,0.08)" />
              <path d="M75 32l-8 25h16z" fill="rgba(122,46,46,0.08)" />
              <line x1="50" y1="80" x2="30" y2="80" strokeWidth="1.5" />
              <line x1="50" y1="80" x2="70" y2="80" strokeWidth="1.5" />
              {/* Quill overlay */}
              <path d="M56 40c2.5-2.5 7.5-2.5 10 0l16 16-2 5 5-2-16-16c-2.5-2.5-2.5-7.5 0-10z" strokeWidth="1" />
            </svg>
          )
        };
      case "financials":
        return {
          title: "Islamic Financial Indicators",
          arabic: "المؤشرات المالية الإسلامية",
          sub: "Updated values for Zakāh Niṣāb, Mahr Fāṭimī, gold, and silver",
          color: "var(--brass)",
          bgGradient: "linear-gradient(135deg, rgba(176,141,76,0.08) 0%, rgba(27,42,56,0.04) 100%)",
          borderColor: "rgba(176,141,76,0.3)",
          svg: (
            <svg viewBox="0 0 100 100" width="80" height="80" fill="none" stroke="var(--brass)" strokeWidth="1.2">
              {/* Gold/silver hairline coin layout */}
              <circle cx="42" cy="45" r="18" strokeWidth="1.5" fill="rgba(176,141,76,0.05)" />
              <circle cx="42" cy="45" r="14" strokeDasharray="2,2" />
              <text x="42" y="50" font-family="serif" font-size="14" font-weight="bold" fill="var(--brass)" text-anchor="middle">Au</text>
              
              <circle cx="62" cy="58" r="16" strokeWidth="1.2" fill="rgba(207,196,168,0.1)" />
              <circle cx="62" cy="58" r="12" strokeDasharray="2,2" />
              <text x="62" y="63" font-family="serif" font-size="12" fill="var(--brass)" text-anchor="middle">Ag</text>
              
              {/* Hairline geometric rule indicator */}
              <line x1="15" y1="80" x2="85" y2="80" stroke="url(#goldSilverGrad)" strokeWidth="1" strokeLinecap="round" />
              <defs>
                <linearGradient id="goldSilverGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#B08D4C" />
                  <stop offset="100%" stop-color="#CFC4A8" />
                </linearGradient>
              </defs>
            </svg>
          )
        };
      case "downloads":
        return {
          title: "Resource Library",
          arabic: "مكتبة المصادر والكتب",
          sub: "PDF booklets, guides, posters, and classical Urdu scholarly works",
          color: "var(--zellige-teal)",
          bgGradient: "linear-gradient(135deg, rgba(46,110,106,0.06) 0%, rgba(27,42,56,0.04) 100%)",
          borderColor: "rgba(46,110,106,0.25)",
          svg: (
            <svg viewBox="0 0 100 100" width="80" height="80" fill="none" stroke="var(--zellige-teal)" strokeWidth="1.2">
              {/* Library manuscripts shelf */}
              <rect x="15" y="65" width="70" height="8" rx="1" strokeWidth="1.5" />
              {/* Books */}
              <rect x="22" y="25" width="12" height="40" rx="1" fill="rgba(46,110,106,0.1)" />
              <line x1="28" y1="30" x2="28" y2="60" strokeDasharray="1,2" />
              
              <rect x="37" y="20" width="14" height="45" rx="1" fill="rgba(176,141,76,0.15)" stroke="var(--brass)" />
              <line x1="44" y1="25" x2="44" y2="60" stroke="var(--brass)" />
              
              <rect x="54" y="32" width="11" height="33" rx="1" fill="rgba(46,110,106,0.05)" />
              
              {/* Slanted book */}
              <g transform="rotate(14 62 65)">
                <rect x="62" y="22" width="11" height="38" rx="1" fill="rgba(46,110,106,0.1)" />
              </g>
            </svg>
          )
        };
      case "announcements":
        return {
          title: "Announcements & Notices",
          arabic: "إعلانات ونشرات المجتمع",
          sub: "Community updates, official administrative notices, and central Hilāl sightings",
          color: "var(--zellige-teal)",
          bgGradient: "linear-gradient(135deg, rgba(46,110,106,0.06) 0%, rgba(122,46,46,0.03) 100%)",
          borderColor: "rgba(46,110,106,0.25)",
          svg: (
            <svg viewBox="0 0 100 100" width="80" height="80" fill="none" stroke="var(--zellige-teal)" strokeWidth="1.2">
              {/* Crescent & calendar grid */}
              <rect x="25" y="30" width="50" height="50" rx="4" strokeWidth="1.5" />
              <line x1="25" y1="44" x2="75" y2="44" strokeWidth="1.5" />
              {/* Grid dots */}
              <circle cx="37" cy="54" r="1.5" fill="var(--zellige-teal)" />
              <circle cx="50" cy="54" r="1.5" fill="var(--zellige-teal)" />
              <circle cx="63" cy="54" r="1.5" fill="var(--zellige-teal)" />
              <circle cx="37" cy="67" r="1.5" fill="var(--zellige-teal)" />
              <circle cx="50" cy="67" r="1.5" fill="var(--zellige-teal)" />
              <circle cx="63" cy="67" r="1.5" fill="var(--zellige-teal)" />
              {/* Calendar rings */}
              <path d="M35 24v10M65 24v10" strokeWidth="2" strokeLinecap="round" />
              
              {/* Floating Crescent moon overlay */}
              <path d="M68 18a14 14 0 1 0 14 14 15 15 0 0 1-14-14z" fill="rgba(176,141,76,0.15)" stroke="var(--brass)" strokeWidth="1" />
            </svg>
          )
        };
      case "links":
        return {
          title: "Useful Links",
          arabic: "روابط ومصادر مفيدة",
          sub: "Scholarly publications, sister organisations, and authentic literature portals",
          color: "var(--brass)",
          bgGradient: "linear-gradient(135deg, rgba(176,141,76,0.06) 0%, rgba(46,110,106,0.04) 100%)",
          borderColor: "rgba(176,141,76,0.25)",
          svg: (
            <svg viewBox="0 0 100 100" width="80" height="80" fill="none" stroke="var(--brass)" strokeWidth="1.2">
              {/* Ornamental link / chain-of-knowledge geometric motif */}
              <circle cx="50" cy="50" r="18" fill="none" strokeWidth="1.5" />
              <circle cx="32" cy="50" r="10" strokeDasharray="3,3" />
              <circle cx="68" cy="50" r="10" strokeDasharray="3,3" />
              {/* 8-point geometric nodes overlay */}
              <path d="M50 20v60M20 50h60" strokeWidth="0.5" opacity="0.5" />
              <path d="M29 29l42 42M29 71l42-42" strokeWidth="0.5" opacity="0.5" />
              <circle cx="50" cy="32" r="2.5" fill="var(--brass)" stroke="none" />
              <circle cx="50" cy="68" r="2.5" fill="var(--brass)" stroke="none" />
              <circle cx="32" cy="50" r="2.5" fill="var(--brass)" stroke="none" />
              <circle cx="68" cy="50" r="2.5" fill="var(--brass)" stroke="none" />
            </svg>
          )
        };
      default:
        return null;
    }
  };

  const config = getBannerConfig();
  if (!config) return null;

  return (
    <div
      style={{
        background: config.bgGradient,
        border: `1px solid ${config.borderColor}`,
        borderRadius: "var(--radius)",
        padding: "24px 28px",
        marginBottom: 24,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 20,
      }}
      className="page-banner-container"
    >
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <h1
            style={{
              fontFamily: "var(--font-serif-stack)",
              fontSize: "1.75rem",
              fontWeight: 600,
              color: "var(--forest)",
              margin: 0,
            }}
          >
            {config.title}
          </h1>
          <span
            style={{
              fontFamily: "var(--font-arabic-stack)",
              direction: "rtl",
              fontSize: "1.45rem",
              color: "var(--gold)",
            }}
          >
            {config.arabic}
          </span>
        </div>
        <p
          style={{
            fontFamily: "var(--font-serif-stack)",
            fontSize: "0.9rem",
            color: "var(--ink-mid)",
            margin: "8px 0 0",
            lineHeight: 1.5,
          }}
        >
          {config.sub}
        </p>
      </div>
      <div
        style={{
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(255, 255, 255, 0.4)",
          borderRadius: "50%",
          padding: 8,
          border: "1px solid rgba(176, 141, 76, 0.15)",
        }}
        className="banner-svg-wrap"
      >
        {config.svg}
      </div>
    </div>
  );
}
