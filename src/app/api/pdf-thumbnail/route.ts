import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = searchParams.get("title") || "Islamic Guide";
  const cat = searchParams.get("cat") || "Fiqh";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" width="300" height="400">
    <defs>
      <linearGradient id="forestGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0B3D2E" />
        <stop offset="100%" stop-color="#051B14" />
      </linearGradient>
      <pattern id="starPattern" x="0" y="0" width="30" height="30" patternUnits="userSpaceOnUse">
        <path d="M15 0 L18 10 L28 12 L20 18 L22 28 L12 22 L2 28 L4 18 L-4 12 L6 10 Z" fill="#B08D4C" opacity="0.04" transform="scale(0.8) translate(5, 5)" />
      </pattern>
    </defs>
    
    <!-- Background -->
    <rect width="100%" height="100%" fill="url(#forestGrad)" />
    <rect width="100%" height="100%" fill="url(#starPattern)" />
    
    <!-- Gold Border Frame -->
    <rect x="12" y="12" width="276" height="376" rx="4" fill="none" stroke="#B08D4C" stroke-width="2.5" />
    <rect x="18" y="18" width="264" height="364" rx="2" fill="none" stroke="#B08D4C" stroke-width="0.75" opacity="0.7" />
    
    <!-- Decorative Corners -->
    <path d="M12 28 L28 12 M288 28 L272 12 M12 372 L28 388 M288 372 L272 388" stroke="#B08D4C" stroke-width="1.5" />

    <!-- Organization Name -->
    <text x="150" y="55" font-family="'Times New Roman', Times, 'Outfit', serif" font-size="10" font-weight="bold" fill="#B08D4C" letter-spacing="2" text-anchor="middle" opacity="0.9">
      JAMIATUL ULAMA JOHANNESBURG
    </text>

    <!-- Calligraphy Seal SVG in center -->
    <g transform="translate(130, 100) scale(1.6)" opacity="0.25">
      <path d="M12 2c-5.52 0-10 4.48-10 10s4.48 10 10 10 10-4.48 10-10-4.48-10-10-10zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" fill="#B08D4C"/>
      <path d="M12 6c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm0 10c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4z" fill="#B08D4C"/>
    </g>

    <!-- Book Title -->
    <foreignObject x="30" y="160" width="240" height="150">
      <div xmlns="http://www.w3.org/1999/xhtml" style="color: #F1E9D8; font-family: 'Times New Roman', Times, 'Outfit', serif; font-size: 19px; font-weight: 600; text-align: center; line-height: 1.35; display: flex; align-items: center; justify-content: center; height: 100%; text-shadow: 0 2px 4px rgba(0,0,0,0.5);">
        ${title}
      </div>
    </foreignObject>

    <!-- Divider Line -->
    <line x1="100" y1="310" x2="200" y2="310" stroke="#B08D4C" stroke-width="1" opacity="0.6" />

    <!-- Category Label -->
    <text x="150" y="340" font-family="'Times New Roman', Times, 'Outfit', serif" font-size="11" font-weight="bold" fill="#B08D4C" letter-spacing="1.5" text-anchor="middle" opacity="0.8">
      ${cat.toUpperCase()}
    </text>

    <!-- Footer Seal text -->
    <text x="150" y="365" font-family="'Times New Roman', Times, 'Outfit', serif" font-size="7" fill="#F1E9D8" letter-spacing="0.5" text-anchor="middle" opacity="0.5">
      DARUL IFTA VERIFIED Guidance
    </text>
  </svg>`;

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
    },
  });
}
