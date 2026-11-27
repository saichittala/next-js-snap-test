import type { Metadata } from "next";
import PdfEditorWrapper from "./PdfEditorWrapper";

export const metadata: Metadata = {
  title: "Online PDF Editor - Free PDF Text & Font Editor | SnapImg",
  description:
    "Edit PDF text with automatic font detection, sign documents, redact, annotate, and add shapes directly in your browser. 100% free and private.",
};

export default function PdfEditorPage() {
  return <PdfEditorWrapper />;
}
