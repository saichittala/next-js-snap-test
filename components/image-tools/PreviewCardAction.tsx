"use client";

import React from "react";
import {
  Download,
  FileArchive,
  Zap,
  Image as ImageIcon,
  Camera,
  Crop,
  Eraser,
  MoreVertical,
} from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Tooltip } from "@/components/arc/tooltip/tooltip";
import { DropdownMenu, DropdownItem } from "@/components/arc/dropdown-menu/dropdown-menu";
import {
  formatFileSize,
  executeWorkflowHandoff,
  WorkflowToolKey,
} from "@/lib/imageWorkflowBridge";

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

  const handleWorkflowAction = async (targetKey: WorkflowToolKey) => {
    try {
      await executeWorkflowHandoff({
        files: [file],
        sourceTool,
        sourceToolLabel,
        targetTool: targetKey,
      });
    } catch (err) {
      console.error("Card workflow handoff error:", err);
    }
  };

  const getToolIcon = (key: WorkflowToolKey) => {
    switch (key) {
      case "compress":
        return <FileArchive size={14} />;
      case "webp":
        return <Zap size={14} />;
      case "png":
        return <ImageIcon size={14} />;
      case "jpg":
        return <Camera size={14} />;
      case "resize":
      case "crop":
        return <Crop size={14} />;
      case "removebg":
        return <Eraser size={14} />;
      default:
        return <Zap size={14} />;
    }
  };

  // Normalize sourceTool to identify tool key and avoid offering the current active format
  const normalizedSource = sourceTool.toLowerCase().replace("convert", "");

  const menuItems: DropdownItem[] = [];

  // 1. Primary Action (e.g. Compress or WebP)
  if (primaryAction) {
    menuItems.push({
      label: primaryAction.label,
      icon: getToolIcon(primaryAction.key),
      onSelect: () => handleWorkflowAction(primaryAction.key),
    });
  }

  // 2. Secondary workflow tools
  const secondaryTools: Array<{ key: WorkflowToolKey; label: string }> = [
    { key: "compress", label: "Compress" },
    { key: "webp", label: "Convert to WebP" },
    { key: "png", label: "Convert to PNG" },
    { key: "jpg", label: "Convert to JPG" },
    { key: "resize", label: "Resize" },
    { key: "crop", label: "Crop & Rotate" },
    { key: "removebg", label: "Remove Background" },
  ];

  secondaryTools.forEach((tool) => {
    if (
      tool.key === primaryAction?.key ||
      tool.key === normalizedSource ||
      (normalizedSource === "compress" && tool.key === "compress")
    ) {
      return;
    }

    menuItems.push({
      label: tool.label,
      icon: getToolIcon(tool.key),
      onSelect: () => handleWorkflowAction(tool.key),
    });
  });

  // 3. Download option inside menu
  if (onDownload) {
    menuItems.push({
      label: "Download",
      icon: <Download size={14} />,
      separatorBefore: true,
      onSelect: () => onDownload(),
    });
  }

  return (
    <div className="preview-card-action-bar">
      <span className="preview-card-size-tag">{formatFileSize(size)}</span>
      <div className="preview-card-btns">
        {onDownload && (
          <Tooltip content="Download file">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="preview-card-btn-icon"
              onClick={(e) => {
                e.stopPropagation();
                onDownload();
              }}
              aria-label="Download image"
            >
              <Download size={13} />
            </Button>
          </Tooltip>
        )}

        <DropdownMenu
          align="end"
          trigger={
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="preview-card-btn-icon"
              aria-label="More actions"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreVertical size={13} />
            </Button>
          }
          items={menuItems}
        />
      </div>
    </div>
  );
}
