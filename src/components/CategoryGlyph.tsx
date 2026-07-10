"use client";
import React from "react";

export type GlyphCategory =
  | "qurbani"
  | "salah"
  | "sawm"
  | "zakah"
  | "bidah"
  | "current"
  | "aqidah"
  | "akhlaq"
  | "fiqh";

interface CategoryGlyphProps {
  category: string;
  size?: number;
  className?: string;
  colorOverride?: string;
}

export const getNormalizedCategory = (cat: string): GlyphCategory => {
  const norm = cat
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // remove diacritics
    .replace(/[^a-z0-9]/g, "");     // alphanumeric only

  if (norm.includes("qurbani")) return "qurbani";
  if (norm.includes("salah") || norm.includes("prayer")) return "salah";
  if (norm.includes("sawm") || norm.includes("fast")) return "sawm";
  if (norm.includes("zakah") || norm.includes("nisab") || norm.includes("mahr")) return "zakah";
  if (norm.includes("bidah") || norm.includes("innovation")) return "bidah";
  if (norm.includes("current") || norm.includes("statement") || norm.includes("affairs") || norm.includes("khan")) return "current";
  if (norm.includes("aqidah") || norm.includes("doctrine") || norm.includes("shiism")) return "aqidah";
  if (norm.includes("akhlaq") || norm.includes("adab") || norm.includes("conduct")) return "akhlaq";
  return "fiqh"; // default to generic fiqh (book icon)
};

export const GLYPH_THEMES: Record<GlyphCategory, { accent: string; bg: string; label: string }> = {
  qurbani: { accent: "#0B3D2E", bg: "rgba(11,61,46,0.08)", label: "Qurbāni" },
  salah: { accent: "#2E6E6A", bg: "rgba(46,110,106,0.08)", label: "Ṣalāh" },
  sawm: { accent: "#B08D4C", bg: "rgba(176,141,76,0.08)", label: "Ṣawm" },
  zakah: { accent: "#B08D4C", bg: "rgba(176,141,76,0.12)", label: "Zakāh" },
  bidah: { accent: "#1B2A38", bg: "rgba(27,42,56,0.06)", label: "Bidʿah" },
  current: { accent: "#7A2E2E", bg: "rgba(122,46,46,0.08)", label: "Current Affairs" },
  aqidah: { accent: "#7A2E2E", bg: "rgba(122,46,46,0.08)", label: "Aqīdah" },
  akhlaq: { accent: "#2E6E6A", bg: "rgba(46,110,106,0.08)", label: "Akhlāq" },
  fiqh: { accent: "#1B2A38", bg: "rgba(27,42,56,0.08)", label: "Fiqh" },
};

export default function CategoryGlyph({
  category,
  size = 24,
  className = "",
  colorOverride,
}: CategoryGlyphProps) {
  const normCat = getNormalizedCategory(category);
  const theme = GLYPH_THEMES[normCat];
  const color = colorOverride || theme.accent;

  const svgProps = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth: 1.5,
    className,
    "aria-hidden": "true",
  };

  switch (normCat) {
    case "qurbani":
      return (
        <svg {...svgProps}>
          {/* Sheep silhouette - tailored tail-docked breed */}
          <path
            d="M3 13c0-1.5 1-2.5 2-2.5.5 0 1 .3 1.2.7.5-.7 1.5-1.2 2.5-.9 1-.5 2.2-.2 2.8.7.6-.3 1.5-.1 2 .6.6 0 1.2.6 1 1.4 0 .7-.5 1.2-1 1.3 0 .7-.4 1.2-1 1.3-.7 0-1.2-.4-1.4-1h-2.2c-.2.6-.8 1-1.4.8-.8-.1-1.2-.8-1-1.6-.6 0-1.2-.5-1.2-1.1 0-.6.4-1.2 1-1.4"
            fill={color}
            opacity="0.15"
          />
          <path
            d="M5 10.5c.8.2 1.5.8 1.8 1.5L7.5 13"
            strokeLinecap="round"
          />
          <path
            d="M8.5 13c.4-1 1.2-1.5 2.2-1 1-.5 2.2-.2 2.8.7.6-.4 1.6-.2 2 .6.6 0 1.2.6 1 1.4 0 .7-.5 1.2-1 1.3 0 .7-.4 1.2-1 1.3-.7 0-1.2-.4-1.4-1H11c-.2.6-.8 1-1.4.8-.8-.1-1.2-.8-1-1.6-.6 0-1.2-.5-1.2-1.1 0-.6.4-1.2 1-1.4z"
            strokeLinejoin="round"
          />
          {/* Tail-docked fat tail breed indicator */}
          <path
            d="M17.2 14.2c.5.2.9.7.9 1.3 0 .8-.6 1.5-1.4 1.5H16"
            strokeLinecap="round"
          />
          <path
            d="M10 18v2.5M13 18v2.5M8.5 17.5V19M14.5 17.5V19"
            strokeLinecap="round"
          />
        </svg>
      );

    case "salah":
      return (
        <svg {...svgProps}>
          {/* Mihrab prayer arch */}
          <path
            d="M4 21V9c0-4 4-6 8-6s8 2 8 6v12"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill={color}
            opacity="0.1"
          />
          <path
            d="M4 21V9c0-4 4-6 8-6s8 2 8 6v12"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6 21V10c0-3 3-4.5 6-4.5s6 1.5 6 4.5v11"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M12 5.5v3M10.5 8.5h3" strokeLinecap="round" />
        </svg>
      );

    case "sawm":
      return (
        <svg {...svgProps}>
          {/* Crescent moon + mini-star */}
          <path
            d="M12 3a9 9 0 1 0 9 9 9.75 9.75 0 0 1-9-9z"
            fill={color}
            opacity="0.15"
          />
          <path
            d="M12 3a9 9 0 1 0 9 9 9.75 9.75 0 0 1-9-9z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18.5 6.5l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5z"
            fill={color}
            stroke="none"
          />
        </svg>
      );

    case "zakah":
      return (
        <svg {...svgProps}>
          {/* Scale and coins */}
          <path
            d="M12 3v16M8 19h8M12 5L6 8M12 5l6 3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M6 8v6.5M4 14.5h4" strokeLinecap="round" />
          <circle cx="6" cy="16.5" r="1.5" fill={color} opacity="0.3" stroke="none" />
          <circle cx="6" cy="16.5" r="1.5" />
          <path d="M18 8v6.5M16 14.5h4" strokeLinecap="round" />
          <circle cx="18" cy="16.5" r="1.5" fill={color} opacity="0.3" stroke="none" />
          <circle cx="18" cy="16.5" r="1.5" />
        </svg>
      );

    case "bidah":
    case "akhlaq":
    case "fiqh":
    default:
      if (normCat === "bidah") {
        return (
          <svg {...svgProps}>
            {/* Open manuscript book */}
            <path
              d="M2 19.5A1.5 1.5 0 0 1 3.5 18H11v-12H3.5A1.5 1.5 0 0 0 2 7.5zM22 19.5a1.5 1.5 0 0 0-1.5-1.5H13v-12h7.5A1.5 1.5 0 0 1 22 7.5z"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill={color}
              opacity="0.1"
            />
            <path
              d="M2 19.5A1.5 1.5 0 0 1 3.5 18H11v-12H3.5A1.5 1.5 0 0 0 2 7.5zM22 19.5a1.5 1.5 0 0 0-1.5-1.5H13v-12h7.5A1.5 1.5 0 0 1 22 7.5z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M13 6v12M5 9h4M5 12h4M5 15h4M15 9h4M15 12h4M15 15h4" strokeLinecap="round" strokeWidth={1} />
          </svg>
        );
      }
      if (normCat === "current") {
        return (
          <svg {...svgProps}>
            {/* Document and circular seal */}
            <path
              d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill={color}
              opacity="0.08"
            />
            <path
              d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M14 2v6h6M15 13H8M15 17H8M10 9H8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="15" cy="15" r="2.5" fill={color} stroke="none" />
          </svg>
        );
      }
      if (normCat === "aqidah") {
        return (
          <svg {...svgProps}>
            {/* Calligraphic/geometric octagonal seal */}
            <path
              d="M8 3h8l5 5v8l-5 5H8l-5-5V8z"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill={color}
              opacity="0.15"
            />
            <path
              d="M8 3h8l5 5v8l-5 5H8l-5-5V8z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M9.5 5.5h5l3.5 3.5v5l-3.5 3.5h-5l-3.5-3.5v-5z" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 9.5v5M9.5 12h5" strokeLinecap="round" />
          </svg>
        );
      }
      // Fiqh / default
      return (
        <svg {...svgProps}>
          {/* Scroll / Manuscript roll */}
          <path
            d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill={color}
            opacity="0.1"
          />
          <path
            d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}
