"use client";

import React from "react";
import { Download, FileArchive, Zap, Crop } from "lucide-react";
import { Tooltip } from "@/components/arc/tooltip/tooltip";
import { formatFileSize, executeWorkflowHandoff, WorkflowToolKey } from "@/lib/imageWorkflowBridge";

interface PreviewCardActionProps {
  file: { blob: Blob; name: string } | File;
  sourceTool: string;
  sourceToolLabel: string;
  onDownload?: () => void;
  primaryAction?: {
    key: WorkflowToolKey;
    label: string;
    icon?: "compress" | "webp" | "resize";
  };
}

export function PreviewCardAction({
  file,
  sourceTool,
  sourceToolLabel,
  onDownload,
  primaryAction = { key: "compress", label: "Compress", icon: "compress" },
}: PreviewCardActionProps) {
  const size = file instanceof File ? file.size : file.blob.size;

  const handleQuickNext = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await executeWorkflowHandoff({
        files: [file],
        sourceTool,
        sourceToolLabel,
        targetTool: primaryAction.key,
      });
    } catch (err) {
      console.error("Card quick handoff error:", err);
    }
  };

  return (
    <div className="preview-card-action-bar">
      <span className="preview-card-size-tag">{formatFileSize(size)}</span>
      <div className="preview-card-btns">
        <Tooltip content={`Send to ${primaryAction.label}`}>
          <button
            type="button"
            className="preview-card-btn-action"
            onClick={handleQuickNext}
            aria-label={`Send to ${primaryAction.label}`}
          >
            {primaryAction.icon === "webp" ? (
              <Zap size={12} />
            ) : primaryAction.icon === "resize" ? (
              <Crop size={12} />
            ) : (
              <FileArchive size={12} />
            )}
            <span>{primaryAction.label}</span>
          </button>
        </Tooltip>

        {onDownload && (
          <Tooltip content="Download file">
            <button
              type="button"
              className="preview-card-btn-icon"
              onClick={(e) => {
                e.stopPropagation();
                onDownload();
              }}
              aria-label="Download image"
            >
              <Download size={13} />
            </button>
          </Tooltip>
        )}
      </div>
    </div>
  );
}
