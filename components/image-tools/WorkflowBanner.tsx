"use client";

import React from "react";
import { Zap, X } from "lucide-react";
import { Button } from "@/components/arc/button/button";

interface WorkflowBannerProps {
  sourceToolLabel: string;
  itemCount: number;
  currentToolActionLabel?: string;
  onDismiss: () => void;
}

export function WorkflowBanner({
  sourceToolLabel,
  itemCount,
  currentToolActionLabel,
  onDismiss,
}: WorkflowBannerProps) {
  return (
    <div className="workflow-import-banner" role="status" aria-live="polite">
      <div className="workflow-import-content">
        {/* <div className="workflow-import-icon-wrap">
          <Zap className="workflow-import-icon" size={18} />
        </div> */}
        <div className="workflow-import-text">
          <div className="workflow-import-title">
            <span className="workflow-import-pill">Workflow Connected</span>
            <strong>
              {itemCount} {itemCount === 1 ? "img" : "imgs"} automatically imported from{" "}
              {sourceToolLabel}
            </strong>
          </div>
          {/* <p className="workflow-import-desc">
            {currentToolActionLabel
              ? `${currentToolActionLabel} has been loaded and initialized with zero re-uploading.`
              : "Ready to process in your workflow without downloading or re-uploading."}
          </p> */}
        </div>
      </div>
      <div className="workflow-import-actions">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onDismiss}
          className="workflow-import-dismiss"
          aria-label="Dismiss notification"
        >
          <X size={16} />
        </Button>
      </div>
    </div>
  );
}
