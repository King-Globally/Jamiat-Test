import { Metadata } from "next";
import { db } from "@/lib/db";
import HomeClient from "@/components/HomeClient";

// Server Component — fetches all data from the mini-database once on page load.
async function getData() {
  const [articles, fatwas, downloads, announcements, hadiths, dyks] = await Promise.all([
    db.article.findMany({ orderBy: { id: "asc" } }),
    db.fatwa.findMany({ orderBy: { id: "asc" } }),
    db.download.findMany({ orderBy: { id: "asc" } }),
    db.announcement.findMany({ orderBy: { id: "asc" } }),
    db.hadith.findMany({ orderBy: { id: "asc" } }),
    db.dyk.findMany({ orderBy: { id: "asc" } }),
  ]);

  return {
    articles: articles.map(a => ({ id: a.id, title: a.title, cat: a.cat, catLabel: a.catLabel, date: a.date, excerpt: a.excerpt, body: a.body })),
    fatwas: fatwas.map(f => ({ id: f.id, q: f.q, cat: f.cat, answer: f.answer, source: f.source })),
    downloads: downloads.map(d => ({ id: d.id, title: d.title, cat: d.cat, catLabel: d.catLabel, meta: d.meta, desc: d.desc, filename: d.filename })),
    announcements: announcements.map(a => ({ id: a.id, title: a.title, body: a.body, date: a.date, kind: a.kind })),
    hadiths: hadiths.map(h => ({ id: h.id, text: h.text, source: h.source })),
    dyks: dyks.map(d => ({ id: d.id, text: d.text })),
  };
}

interface PageProps {
  searchParams: Promise<{ page?: string; article?: string; fatwa?: string }> | { page?: string; article?: string; fatwa?: string };
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const articleId = params?.article;
  const fatwaId = params?.fatwa;
  const pageId = params?.page;

  let title = "Jamiatul Ulama Johannesburg · جمعية العلماء جوهانسبرغ";
  let description = "Verified Islamic guidance, rulings, articles, prayer times, Hijri calendar, and educational resources — grounded in the Ḥanafī school of jurisprudence.";
  let ogImage = "/images/branded_fallback.png";

  if (articleId) {
    const id = parseInt(articleId, 10);
    if (!isNaN(id)) {
      const article = await db.article.findUnique({ where: { id } });
      if (article) {
        title = `${article.title} · Articles`;
        description = article.excerpt || article.body.slice(0, 150) + "...";
        
        const cat = article.cat.toLowerCase();
        if (cat.includes("qurbani")) {
          ogImage = "/images/sheep_tailless.png";
        } else if (
          cat.includes("current") ||
          cat.includes("aqidah") ||
          article.title.toLowerCase().includes("khan") ||
          article.title.toLowerCase().includes("shi'ism")
        ) {
          ogImage = "/images/branded_fallback.png";
        } else {
          ogImage = "/images/branded_fallback.png";
        }
      }
    }
  } else if (fatwaId) {
    const id = parseInt(fatwaId, 10);
    if (!isNaN(id)) {
      const fatwa = await db.fatwa.findUnique({ where: { id } });
      if (fatwa) {
        title = `Fatwa №${String(fatwa.id + 1).padStart(3, "0")}: ${fatwa.q.slice(0, 50)}...`;
        description = fatwa.answer.slice(0, 150) + "...";
        ogImage = "/images/branded_fallback.png";
      }
    }
  } else if (pageId) {
    const formatted = pageId.charAt(0).toUpperCase() + pageId.slice(1);
    title = `${formatted} · Jamiatul Ulama Johannesburg`;
    
    if (pageId === "announcements") {
      ogImage = "/images/hilal_crescent.png";
    }
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://jamiat.joburg";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: siteUrl + (articleId ? `/?article=${articleId}` : fatwaId ? `/?fatwa=${fatwaId}` : pageId ? `/?page=${pageId}` : ""),
      siteName: "Jamiatul Ulama Johannesburg",
      type: "website",
      images: [
        {
          url: siteUrl + ogImage,
          width: 1200,
          height: 630,
          alt: title,
        }
      ]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [siteUrl + ogImage],
    }
  };
}

export default async function Page({ searchParams }: PageProps) {
  const data = await getData();
  const params = await searchParams;
  return (
    <>
      {/* Dynamic inline SVG filters */}
      <svg style={{ display: "none" }} aria-hidden="true">
        <filter id="duotone-emerald-gold">
          <feColorMatrix
            type="matrix"
            values="0.33 0.33 0.33 0 0
                    0.33 0.33 0.33 0 0
                    0.33 0.33 0.33 0 0
                    0    0    0    1 0"
          />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.043 0.910" />
            <feFuncG type="table" tableValues="0.239 0.816" />
            <feFuncB type="table" tableValues="0.180 0.541" />
          </feComponentTransfer>
        </filter>
      </svg>
      <HomeClient {...data} searchParams={params} />
    </>
  );
}

