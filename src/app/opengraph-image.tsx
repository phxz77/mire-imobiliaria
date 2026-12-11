import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          background: "#141311",
          color: "#F4F1EB",
          padding: 72,
        }}
      >
        <div style={{ color: "#C6A36A", fontSize: 28, letterSpacing: 8 }}>IMOBILIÁRIA</div>
        <div style={{ fontSize: 92, marginTop: 16 }}>MIRE</div>
        <div style={{ fontSize: 32, marginTop: 12, color: "#E3DCD2" }}>Engenheiro Coelho · SP</div>
      </div>
    ),
    size,
  );
}
