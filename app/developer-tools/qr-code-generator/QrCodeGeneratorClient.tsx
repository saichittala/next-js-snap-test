"use client";

import React, { useState, useEffect, useRef } from "react";
import QRCode from "qrcode";
import { saveAs } from "file-saver";
import { QrCode, Download, Copy, Check, Wifi, Link as LinkIcon, Type, Mail } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { DropdownMenu } from "@/components/arc/dropdown-menu/dropdown-menu";

type QrPreset = "url" | "text" | "wifi" | "email";
type ErrorLevel = "L" | "M" | "Q" | "H";

const ERROR_LEVEL_OPTIONS: { value: ErrorLevel; label: string }[] = [
  { value: "L", label: "Low (7%)" },
  { value: "M", label: "Medium (15%)" },
  { value: "Q", label: "Quartile (25%)" },
  { value: "H", label: "High (30%)" },
];

const MARGIN_OPTIONS = [0, 1, 2, 4];

export default function QrCodeGeneratorClient() {
  const [preset, setPreset] = useState<QrPreset>("url");
  const [textValue, setTextValue] = useState("https://snapimg.site");
  const [wifiSsid, setWifiSsid] = useState("");
  const [wifiPassword, setWifiPassword] = useState("");
  const [wifiEncryption, setWifiEncryption] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [emailTo, setEmailTo] = useState("");
  const [emailSubject, setEmailSubject] = useState("");

  const [size, setSize] = useState<number>(512);
  const [fgColor, setFgColor] = useState("#121212");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [errorLevel, setErrorLevel] = useState<ErrorLevel>("M");
  const [margin, setMargin] = useState<number>(2);
  const [copiedSvg, setCopiedSvg] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const payload = (() => {
    if (preset === "wifi") {
      return `WIFI:T:${wifiEncryption};S:${wifiSsid || "MyNetwork"};P:${wifiPassword};;`;
    }
    if (preset === "email") {
      const sub = emailSubject ? `?subject=${encodeURIComponent(emailSubject)}` : "";
      return `mailto:${emailTo || "hello@example.com"}${sub}`;
    }
    return textValue.trim() || "https://snapimg.site";
  })();

  useEffect(() => {
    if (!canvasRef.current) return;
    QRCode.toCanvas(canvasRef.current, payload, {
      width: 300,
      margin,
      errorCorrectionLevel: errorLevel,
      color: { dark: fgColor, light: bgColor },
    }).catch(() => {
      // Ignore transient invalid input
    });
  }, [payload, margin, errorLevel, fgColor, bgColor]);

  const handleDownloadPng = async () => {
    const offscreen = document.createElement("canvas");
    await QRCode.toCanvas(offscreen, payload, {
      width: size,
      margin,
      errorCorrectionLevel: errorLevel,
      color: { dark: fgColor, light: bgColor },
    });
    offscreen.toBlob((blob) => {
      if (blob) saveAs(blob, `snapimg-qr-${size}px.png`);
    }, "image/png");
  };

  const getSvgString = () =>
    QRCode.toString(payload, {
      type: "svg",
      width: size,
      margin,
      errorCorrectionLevel: errorLevel,
      color: { dark: fgColor, light: bgColor },
    });

  const handleDownloadSvg = async () => {
    const svg = await getSvgString();
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    saveAs(blob, "snapimg-qr.svg");
  };

  const handleCopySvg = async () => {
    const svg = await getSvgString();
    await navigator.clipboard.writeText(svg);
    setCopiedSvg(true);
    setTimeout(() => setCopiedSvg(false), 1800);
  };

  return (
    <div className="tool-workspace">
      <div className="tool-layout-grid">
        <div className="tool-main-panel">
          <div className="preview-panel">
            <div className="preview-panel-header">
              <div className="flex-align-gap-sm flex-wrap-gap">
                <Badge tone="neutral" size="sm" pill>
                  <QrCode size={13} className="notice-icon" /> {size} × {size}px
                </Badge>
                <Badge tone="success" size="sm" pill>
                  100% Local
                </Badge>
              </div>
            </div>

            <div
              className="tool-preview-stage"
              style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "20px", padding: "32px 16px" }}
            >
              <div style={{ padding: "18px", background: bgColor, borderRadius: "16px", border: "1px solid var(--border)", boxShadow: "var(--app-shadow)" }}>
                <canvas ref={canvasRef} aria-label="Generated QR Code Preview" style={{ display: "block", maxWidth: "100%", height: "auto" }} />
              </div>

              <div className="flex-align-gap-sm flex-wrap-gap" style={{ justifyContent: "center" }}>
                <Button type="button" variant="primary" size="md" onClick={handleDownloadPng}>
                  <Download size={16} className="notice-icon" /> Download PNG ({size}px)
                </Button>
                <Button type="button" variant="secondary" size="md" onClick={handleDownloadSvg}>
                  <Download size={16} className="notice-icon" /> Download SVG
                </Button>
                <Button type="button" variant="ghost" size="md" onClick={handleCopySvg}>
                  {copiedSvg ? <Check size={16} className="notice-icon" /> : <Copy size={16} className="notice-icon" />}
                  {copiedSvg ? "Copied SVG" : "Copy SVG"}
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="tool-sidebar-panel">
          <div className="sidebar-card">
            <h3 className="sidebar-card-title">QR Code Settings</h3>

            <div className="flex-col-gap">
              <div>
                <label className="form-label">Content Type</label>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "6px" }}>
                  {[
                    { id: "url", label: "URL", icon: LinkIcon },
                    { id: "text", label: "Text", icon: Type },
                    { id: "wifi", label: "Wi-Fi", icon: Wifi },
                    { id: "email", label: "Email", icon: Mail },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = preset === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPreset(item.id as QrPreset)}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: "4px",
                          padding: "8px 6px",
                          borderRadius: "10px",
                          border: `1px solid ${active ? "var(--brand)" : "var(--border)"}`,
                          background: active ? "var(--brand-10)" : "var(--surface)",
                          color: "var(--text-primary)",
                          fontSize: "13px",
                          fontWeight: active ? 700 : 500,
                          cursor: "pointer",
                        }}
                      >
                        <Icon size={15} />
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {(preset === "url" || preset === "text") && (
                <div>
                  <label className="form-label" htmlFor="qr-text-input">
                    {preset === "url" ? "Website URL" : "Plain Text"}
                  </label>
                  <textarea
                    id="qr-text-input"
                    rows={3}
                    value={textValue}
                    onChange={(e) => setTextValue(e.target.value)}
                    placeholder={preset === "url" ? "https://example.com" : "Enter any text..."}
                    className="form-input"
                    style={{ resize: "vertical" }}
                  />
                </div>
              )}

              {preset === "wifi" && (
                <>
                  <div>
                    <label className="form-label" htmlFor="wifi-ssid">Network Name (SSID)</label>
                    <input
                      id="wifi-ssid"
                      type="text"
                      value={wifiSsid}
                      onChange={(e) => setWifiSsid(e.target.value)}
                      placeholder="MyHomeWiFi"
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label" htmlFor="wifi-pass">Password</label>
                    <input
                      id="wifi-pass"
                      type="text"
                      value={wifiPassword}
                      onChange={(e) => setWifiPassword(e.target.value)}
                      placeholder="Enter Wi-Fi password"
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label">Security</label>
                    <SegmentedControl
                      value={wifiEncryption}
                      onValueChange={(val) => setWifiEncryption(val as "WPA" | "WEP" | "nopass")}
                      options={[
                        { value: "WPA", label: "WPA/WPA2" },
                        { value: "WEP", label: "WEP" },
                        { value: "nopass", label: "None" },
                      ]}
                      fullWidth
                    />
                  </div>
                </>
              )}

              {preset === "email" && (
                <>
                  <div>
                    <label className="form-label" htmlFor="qr-email">Recipient Email</label>
                    <input
                      id="qr-email"
                      type="email"
                      value={emailTo}
                      onChange={(e) => setEmailTo(e.target.value)}
                      placeholder="name@example.com"
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label" htmlFor="qr-subject">Subject (Optional)</label>
                    <input
                      id="qr-subject"
                      type="text"
                      value={emailSubject}
                      onChange={(e) => setEmailSubject(e.target.value)}
                      placeholder="Hello!"
                      className="form-input"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="form-label">Colors</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" }}>
                    <input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} />
                    Foreground
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" }}>
                    <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} />
                    Background
                  </label>
                </div>
              </div>

              <div>
                <label className="form-label">Export Size</label>
                <SegmentedControl
                  value={String(size)}
                  onValueChange={(val) => setSize(Number(val))}
                  options={[
                    { value: "256", label: "256px" },
                    { value: "512", label: "512px" },
                    { value: "1024", label: "1024px" },
                    { value: "2048", label: "2048px" },
                  ]}
                  fullWidth
                />
              </div>

              <div>
                <label className="form-label">Error Correction &amp; Margin</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <DropdownMenu
                    fullWidth
                    ariaLabel="Error Correction Level"
                    label={ERROR_LEVEL_OPTIONS.find((opt) => opt.value === errorLevel)?.label ?? "Medium (15%)"}
                    items={ERROR_LEVEL_OPTIONS.map((opt) => ({
                      label: opt.label,
                      selected: errorLevel === opt.value,
                      onSelect: () => setErrorLevel(opt.value),
                    }))}
                  />
                  <DropdownMenu
                    fullWidth
                    ariaLabel="Quiet Zone Margin"
                    label={`Margin: ${margin}`}
                    items={MARGIN_OPTIONS.map((val) => ({
                      label: `Margin: ${val}`,
                      selected: margin === val,
                      onSelect: () => setMargin(val),
                    }))}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
