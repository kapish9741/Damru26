import { ImageResponse } from "next/og";

export const alt = "Damru '26 – The Royal Cultural Extravaganza at Rishihood University, Sonipat";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#140505",
          backgroundImage: "radial-gradient(ellipse at 50% 35%, #3a0a24 0%, #1c0512 55%, #140505 100%)",
          border: "12px solid #d4af37",
          padding: "48px 40px",
          position: "relative",
          boxSizing: "border-box",
        }}
      >
        {/* Decorative corner framing */}
        <div
          style={{
            position: "absolute",
            inset: "16px",
            border: "2px solid rgba(212, 175, 55, 0.45)",
            display: "flex",
          }}
        />

        {/* University & Venue Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            color: "#f5d77f",
            fontSize: "24px",
            letterSpacing: "0.28em",
            textTransform: "uppercase",
            marginBottom: "16px",
            fontWeight: 600,
          }}
        >
          <span>RISHIHOOD UNIVERSITY • SONIPAT</span>
        </div>

        {/* Main Title */}
        <div
          style={{
            display: "flex",
            color: "#fcedcf",
            fontSize: "92px",
            fontWeight: 900,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            textAlign: "center",
            lineHeight: 1,
            marginBottom: "14px",
            textShadow: "0 6px 30px rgba(0,0,0,0.9)",
          }}
        >
          DAMRU &apos;26
        </div>

        {/* Subtitle */}
        <div
          style={{
            display: "flex",
            color: "#d4af37",
            fontSize: "30px",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            fontWeight: 700,
            marginBottom: "32px",
            textAlign: "center",
          }}
        >
          The Royal Cultural Extravaganza
        </div>

        {/* Date & Categories row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "24px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "rgba(212, 175, 55, 0.16)",
              border: "2px solid #d4af37",
              borderRadius: "9999px",
              padding: "10px 32px",
              color: "#fee6b6",
              fontSize: "24px",
              letterSpacing: "0.12em",
              fontWeight: 700,
              textTransform: "uppercase",
            }}
          >
            28–29 November 2026
          </div>
        </div>

        {/* Bottom category line */}
        <div
          style={{
            display: "flex",
            marginTop: "28px",
            color: "#e8d7a7",
            fontSize: "18px",
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            opacity: 0.85,
          }}
        >
          Music • Dance • Theatre • Hackathons • Esports • Fashion
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
