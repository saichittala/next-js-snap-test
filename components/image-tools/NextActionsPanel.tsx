"use client";

import React, { useState } from "react";
import {
  FileArchive,
  Zap,
  Image as ImageIcon,
  Camera,
  Crop,
  Eraser,
  Sparkles,
  Code,
  FileText,
  ArrowRight,
  SlidersHorizontal,
} from "lucide-react";
import {
  WorkflowToolKey,
  WORKFLOW_TOOLS_CONFIG,
  executeWorkflowHandoff,
  formatFileSize,
  calculateSavings,
} from "@/lib/imageWorkflowBridge";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";

const ICON_MAP: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  FileArchive,
  Zap,
  Image: ImageIcon,
  Camera,
  Crop,
  Eraser,
  Sparkles,
  Code,
  FileText,
};

interface NextActionsPanelProps {
  files: Array<{ blob: Blob; name: string } | File>;
  sourceTool: string;
  sourceToolLabel: string;
  primaryActionKey?: WorkflowToolKey;
  secondaryActionKeys?: WorkflowToolKey[];
  originalBytes?: number;
  processedBytes?: number;
  className?: string;
  inlineCompress?: {
    isAvailable: boolean;
    isActive: boolean;
    onToggle: () => void;
    quality: number;
    onQualityChange: (val: number) => void;
  };
}

export function NextActionsPanel({
  files,
  sourceTool,
  sourceToolLabel,
  primaryActionKey = "compress",
  secondaryActionKeys = ["resize", "webp", "removebg"],
  originalBytes,
  processedBytes,
  className = "",
  inlineCompress,
}: NextActionsPanelProps) {
  const [navigatingKey, setNavigatingKey] = useState<WorkflowToolKey | null>(null);

  if (!files || files.length === 0) return null;

  const count = files.length;
  const primaryConfig = WORKFLOW_TOOLS_CONFIG[primaryActionKey];
  const PrimaryIcon = ICON_MAP[primaryConfig.iconName] || Zap;

  const savings =
    originalBytes && processedBytes && originalBytes > 0
      ? calculateSavings(originalBytes, processedBytes)
      : null;

  const handleAction = async (targetKey: WorkflowToolKey) => {
    setNavigatingKey(targetKey);
    try {
      await executeWorkflowHandoff({
        files,
        sourceTool,
        sourceToolLabel,
        targetTool: targetKey,
      });
    } catch (err) {
      console.error("Workflow handoff failed:", err);
      setNavigatingKey(null);
    }
  };

  return (
    <div className={`next-actions-panel ${className}`}>
      {/* Header with workflow indicator */}
      <div className="next-actions-header">
        <div className="next-actions-title-wrap">
          <div className="next-actions-sparkle-pill">
            <Zap size={13} className="next-actions-zap" />
            <span>Fast-Track Workflow</span>
          </div>
          <h4 className="next-actions-heading">
            Next Action with {count === 1 ? "this image" : `these ${count} images`}
          </h4>
        </div>
        {processedBytes && processedBytes > 0 && (
          <div className="next-actions-stat-badge">
            <span className="stat-label">Output Size:</span>
            <span className="stat-value">{formatFileSize(processedBytes)}</span>
            {savings && savings.percent !== 0 && (
              <span className={`stat-pill ${savings.isSmaller ? "is-smaller" : "is-larger"}`}>
                {savings.isSmaller ? `-${savings.percent}%` : `+${Math.abs(savings.percent)}%`}
              </span>
            )}
          </div>
        )}
      </div>

      <p className="next-actions-subtitle">
        Continue editing immediately without downloading and re-uploading.
      </p>

      {/* Prominent Primary Recommendation Card */}
      {primaryConfig && (
        <div className="next-action-hero-card">
          <div className="next-action-hero-top">
            <div className="next-action-hero-icon-box">
              <PrimaryIcon size={22} />
            </div>
            <div className="next-action-hero-info">
              <div className="next-action-hero-title-row">
                <span className="next-action-hero-label">{primaryConfig.label}</span>
                {primaryConfig.badge && (
                  <span className={`hero-badge badge-${primaryConfig.badgeTone || "info"}`}>
                    {primaryConfig.badge}
                  </span>
                )}
              </div>
              <p className="next-action-hero-desc">{primaryConfig.description}</p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="next-action-hero-buttons">
            <Button
              variant="primary"
              size="md"
              type="button"
              className="next-action-primary-btn"
              loading={navigatingKey === primaryConfig.key}
              disabled={navigatingKey !== null}
              onClick={() => handleAction(primaryConfig.key)}
            >
              <span>{count > 1 ? `${primaryConfig.label} (${count})` : primaryConfig.label}</span>
              <ArrowRight size={16} />
            </Button>

            {inlineCompress && inlineCompress.isAvailable && (
              <Button
                type="button"
                variant="secondary"
                size="md"
                className={`next-action-inline-toggle ${inlineCompress.isActive ? "is-active" : ""}`}
                onClick={inlineCompress.onToggle}
              >
                <SlidersHorizontal size={14} />
                <span>{inlineCompress.isActive ? "Hide Quick Compress" : "Quick Compress In-Place"}</span>
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Secondary Quick Action Buttons */}
      {secondaryActionKeys && secondaryActionKeys.length > 0 && (
        <div className="next-action-secondary-group">
          <span className="secondary-label">Other Tools:</span>
          <div className="next-action-chips-list">
            {secondaryActionKeys.map((secKey) => {
              const secConfig = WORKFLOW_TOOLS_CONFIG[secKey];
              if (!secConfig) return null;
              const SecIcon = ICON_MAP[secConfig.iconName] || ArrowRight;
              const isLoading = navigatingKey === secConfig.key;

              return (
                <Button
                  key={secConfig.key}
                  type="button"
                  variant="secondary"
                  size="sm"
                  loading={isLoading}
                  disabled={navigatingKey !== null}
                  onClick={() => handleAction(secConfig.key)}
                  title={secConfig.description}
                  className="next-action-secondary-btn"
                >
                  <span className="next-action-btn-left">
                    <SecIcon size={15} />
                    <span>{secConfig.shortLabel}</span>
                  </span>
                  {secConfig.badge && (
                    <Badge
                      size="sm"
                      pill
                      tone={
                        secConfig.badgeTone === "success"
                          ? "success"
                          : secConfig.badgeTone === "warning"
                          ? "warning"
                          : "neutral"
                      }
                      className="next-action-badge"
                    >
                      {secConfig.badge}
                    </Badge>
                  )}
                </Button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
