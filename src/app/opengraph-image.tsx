import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = site.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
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
          <div style={{ fontSize: 170, lineHeight: 0.9, letterSpacing: -6 }}>Anmol</div>
          <div style={{ fontSize: 170, lineHeight: 0.9, letterSpacing: -6, color: "#c9a24a", fontStyle: "italic", paddingLeft: 160 }}>KC</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#8f877b" }}>
          <span>Actor · Kathmandu, Nepal</span>
          <span>Film · Series · Brands</span>
        </div>
      </div>
    ),
    size,
  );
}
