"use client";

import React from "react";
import styles from "./skeleton.module.css";

export type SkeletonVariant = "text" | "circular" | "rectangular" | "card" | "preview";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: SkeletonVariant;
  width?: string | number;
  height?: string | number;
  pulse?: boolean;
}

export function Skeleton({
  variant = "rectangular",
  width,
  height,
  pulse = true,
  className = "",
  style,
  ...props
}: SkeletonProps) {
  const classes = [
    styles.skeleton,
    styles[variant],
    pulse ? styles.pulse : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const inlineStyle: React.CSSProperties = {
    ...style,
    ...(width !== undefined ? { width: typeof width === "number" ? `${width}px` : width } : {}),
    ...(height !== undefined ? { height: typeof height === "number" ? `${height}px` : height } : {}),
  };

  return <div className={classes} style={inlineStyle} aria-hidden="true" {...props} />;
}

export function SkeletonText({ lines = 3, className = "" }: { lines?: number; className?: string }) {
  return (
    <div className={`flex flex-col gap-2 ${className}`} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          variant="text"
          width={i === lines - 1 ? "60%" : "100%"}
          height={14}
        />
      ))}
    </div>
  );
}

export function StageSkeleton() {
  return (
    <div className={styles.stageSkeleton} aria-label="Loading workspace">
      <div className={styles.stageSkeletonHeader}>
        <Skeleton variant="circular" width={40} height={40} />
        <div style={{ flex: 1 }}>
          <Skeleton variant="text" width="40%" height={18} style={{ marginBottom: 6 }} />
          <Skeleton variant="text" width="25%" height={12} />
        </div>
      </div>
      <div className={styles.stageSkeletonDropzone}>
        <Skeleton variant="circular" width={56} height={56} />
        <Skeleton variant="text" width="30%" height={16} />
        <Skeleton variant="text" width="20%" height={12} />
      </div>
    </div>
  );
}

export function ToolSkeleton() {
  return (
    <div className={styles.workspaceSkeletonCard} aria-label="Loading tool">
      <div className={styles.workspaceSkeletonToolbar}>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <Skeleton variant="circular" width={32} height={32} />
          <Skeleton variant="text" width={140} height={18} />
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <Skeleton variant="rectangular" width={72} height={32} />
          <Skeleton variant="rectangular" width={96} height={32} />
        </div>
      </div>
      <div className={styles.workspaceSkeletonDropzone}>
        <Skeleton variant="circular" width={64} height={64} />
        <Skeleton variant="text" width="35%" height={18} />
        <Skeleton variant="text" width="22%" height={14} />
        <Skeleton variant="rectangular" width={180} height={40} style={{ marginTop: 8, borderRadius: 20 }} />
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className={styles.pageSkeleton} aria-label="Loading page">
      <div className={styles.pageHeroSkeleton}>
        <Skeleton variant="rectangular" width={120} height={24} style={{ borderRadius: 999 }} />
        <Skeleton variant="text" width="60%" height={36} />
        <Skeleton variant="text" width="80%" height={16} />
        <Skeleton variant="text" width="50%" height={16} />
      </div>

      <ToolSkeleton />

      <div className={styles.cardsGridSkeleton}>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className={styles.cardSkeletonItem}>
            <Skeleton variant="circular" width={36} height={36} />
            <Skeleton variant="text" width="60%" height={18} />
            <SkeletonText lines={2} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function PdfEditorSkeleton() {
  return (
    <div className={styles.pdfEditorSkeleton} aria-label="Loading PDF editor">
      <div className={styles.pdfEditorSkeletonHeader}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Skeleton variant="circular" width={32} height={32} />
          <Skeleton variant="text" width={160} height={18} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Skeleton variant="rectangular" width={80} height={32} />
          <Skeleton variant="rectangular" width={80} height={32} />
          <Skeleton variant="rectangular" width={110} height={32} style={{ borderRadius: 16 }} />
        </div>
      </div>
      <div className={styles.pdfEditorSkeletonBody}>
        <div className={styles.pdfEditorSkeletonSidebar}>
          <Skeleton variant="text" width="70%" height={16} style={{ marginBottom: 8 }} />
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} variant="rectangular" width="100%" height={110} style={{ borderRadius: 8 }} />
          ))}
        </div>
        <div className={styles.pdfEditorSkeletonCanvas}>
          <div className={styles.pdfEditorSkeletonPage}>
            <Skeleton variant="text" width="40%" height={24} style={{ marginBottom: 16 }} />
            <SkeletonText lines={5} />
            <Skeleton variant="rectangular" width="100%" height={160} style={{ borderRadius: 6, margin: "16px 0" }} />
            <SkeletonText lines={4} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function DirectorySkeleton() {
  return (
    <div className={styles.pageSkeleton} aria-label="Loading directory">
      <div className={styles.pageHeroSkeleton}>
        <Skeleton variant="rectangular" width={100} height={24} style={{ borderRadius: 999 }} />
        <Skeleton variant="text" width="50%" height={36} />
        <Skeleton variant="text" width="70%" height={16} />
      </div>

      <div style={{ display: "flex", gap: "12px", justifyContent: "center", marginBottom: 16, flexWrap: "wrap" }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} variant="rectangular" width={90} height={32} style={{ borderRadius: 20 }} />
        ))}
      </div>

      <div className={styles.cardsGridSkeleton}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={styles.cardSkeletonItem}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Skeleton variant="circular" width={36} height={36} />
              <Skeleton variant="text" width="50%" height={18} />
            </div>
            <SkeletonText lines={2} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default Skeleton;
