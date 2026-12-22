import { getTranslations } from "next-intl/server";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "BU Build";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const GEM_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="#171614"><path d="M1.5 12 8.5 5.5 12.2 12Z" opacity=".42"/><path d="M8.5 5.5H16L12.2 12Z" opacity=".22"/><path d="M16 5.5 19.8 12h-7.6Z" opacity=".6"/><path d="M16 5.5h7.5L19.8 12Z" opacity=".34"/><path d="M23.5 5.5 30.5 12H19.8Z" opacity=".72"/><path d="M1.5 12h10.7L16 26.5Z" opacity=".78"/><path d="M12.2 12H16v14.5Z"/><path d="M16 12h3.8L16 26.5Z" opacity=".88"/><path d="M19.8 12h10.7L16 26.5Z"/></svg>`;
const GEM_SRC = `data:image/svg+xml;base64,${Buffer.from(GEM_SVG).toString("base64")}`;

function font(file: string) {
  return readFile(join(process.cwd(), "public/fonts", file));
}

export default async function OgImage() {
  const t = await getTranslations("brand");
  const [inter400, inter700, thai400, thai700] = await Promise.all([
    font("inter-latin-400.woff"),
    font("inter-latin-700.woff"),
    font("plex-thai-400.woff"),
    font("plex-thai-700.woff"),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#fbfaf9",
          color: "#171614",
          fontFamily: "Inter, Plex Thai",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <img src={GEM_SRC} alt="" width={72} height={72} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: -1 }}>BU Build</div>
            <div style={{ marginTop: 4, fontSize: 22, color: "#65635f" }}>
              {t("universityName")}
            </div>
          </div>
        </div>
        <div
          style={{
            marginTop: 48,
            display: "flex",
            flexDirection: "column",
            fontSize: 72,
            fontWeight: 700,
            letterSpacing: -2.5,
            lineHeight: 1.08,
            maxWidth: 1040,
          }}
        >
          {/* One sentence per line reads as a headline, not a wrapped paragraph. */}
          {t("ogTitle")
            .split(/(?<=\.)\s+/)
            .map((line) => (
              <div key={line}>{line}</div>
            ))}
        </div>
        <div style={{ marginTop: 24, fontSize: 28, color: "#65635f" }}>
          {t("ogSubtitle")}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: inter400, weight: 400 },
        { name: "Inter", data: inter700, weight: 700 },
        { name: "Plex Thai", data: thai400, weight: 400 },
        { name: "Plex Thai", data: thai700, weight: 700 },
      ],
    },
  );
}
