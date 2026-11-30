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

export default Skeleton;
