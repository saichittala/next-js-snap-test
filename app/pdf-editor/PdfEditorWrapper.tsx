"use client";

import dynamic from "next/dynamic";

const PdfEditorClient = dynamic(() => import("./PdfEditorClient"), {
  ssr: false,
  loading: () => (
    <div className="pdf-loader-screen">
      <div className="text-center">
        <div className="pdf-spinner" />
        <p className="pdf-loader-text">
          Initializing PDF Editor Workspace...
        </p>
      </div>
    </div>
  ),
});

export default function PdfEditorWrapper() {
  return <PdfEditorClient />;
}
