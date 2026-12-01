import { ImageResponse } from "next/og";
import { getProfile } from "@/lib/data";

export const alt = "Official portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Fallback share image, used when no Open Graph image is set in Site settings */
export default async function OpengraphImage() {
  const profile = await getProfile();
  const first = profile.firstName || profile.name.split(" ")[0];
  const last = profile.lastName || profile.name.split(" ").slice(1).join(" ");
  const tagline = [profile.roles[0] || "Actor", profile.location].filter(Boolean).join(" · ");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "radial-gradient(circle at 75% 30%, #5a4314 0%, #0b0a09 60%)",
          color: "#efe8dc",
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 8, textTransform: "uppercase", color: "#8f877b" }}>Official portfolio</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 170, lineHeight: 0.9, letterSpacing: -6 }}>{first}</div>
          <div style={{ fontSize: 170, lineHeight: 0.9, letterSpacing: -6, color: "#c9a24a", fontStyle: "italic", paddingLeft: 160 }}>{last}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#8f877b" }}>
          <span>{tagline}</span>
          <span>Film · Series · Brands</span>
        </div>
      </div>
    ),
    size,
  );
}
