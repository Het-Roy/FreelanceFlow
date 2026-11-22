import React from "react";

export interface ProjectProgressBarProps {
  progress: number;
  showText?: boolean;
  className?: string;
}

export function ProjectProgressBar({
  progress = 0,
  showText = true,
  className = "",
}: ProjectProgressBarProps) {
  const clampedProgress = Math.max(0, Math.min(100, Math.round(progress || 0)));

  return (
    <div className={`w-full ${className}`}>
      {showText && (
        <div className="flex justify-between text-[11px] mb-1 font-mono text-neutral-600">
          <span>Progress</span>
          <span>{clampedProgress}%</span>
        </div>
      )}
      <div className="w-full h-1.5 bg-neutral-200 overflow-hidden">
        <div
          className="h-full bg-neutral-900 transition-all duration-300"
          style={{ width: `${clampedProgress}%` }}
        />
      </div>
    </div>
  );
}

