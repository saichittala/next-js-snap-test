"use client";

import dynamic from "next/dynamic";

const PdfEditorClient = dynamic(() => import("./PdfEditorClient"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        display: "flex",
        height: "100vh",
        width: "100vw",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#f8fafc",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            width: 36,
            height: 36,
            border: "3px solid rgba(84, 74, 253, 0.2)",
            borderTopColor: "#544AFD",
            borderRadius: "50%",
            margin: "0 auto 16px",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <p style={{ color: "#64748b", fontSize: 14, fontWeight: 500 }}>
          Initializing PDF Editor Workspace...
        </p>
      </div>
    </div>
  ),
});

export default function PdfEditorWrapper() {
  return <PdfEditorClient />;
}
