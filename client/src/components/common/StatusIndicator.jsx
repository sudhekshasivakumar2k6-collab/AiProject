import React from 'react';
import { Plane } from 'lucide-react';

/**
 * Employee live status indicator — exactly matching the screenshot wireframe:
 * GREEN DOT  → Present (checked in, not yet checked out)
 * AIRPLANE   → On Approved Leave (takes precedence)
 * YELLOW DOT → Absent (no check-in, no approved leave)
 * GREY DOT   → Checked Out (completed day)
 */
export default function StatusIndicator({ status, size = 'md' }) {
  const dotSize = size === 'sm' ? 'w-2.5 h-2.5' : 'w-3 h-3';
  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

  if (status === 'ON_LEAVE') {
    return (
      <div className="flex items-center space-x-1.5">
        <div className={`${iconSize} text-sky-500 flex-shrink-0`}>
          <Plane className="w-full h-full" />
        </div>
        <span className="text-xs font-semibold text-sky-600">On Leave</span>
      </div>
    );
  }

  if (status === 'PRESENT') {
    return (
      <div className="flex items-center space-x-1.5">
        <span className={`${dotSize} rounded-full bg-emerald-500 ring-2 ring-emerald-200 flex-shrink-0 animate-pulse`}></span>
        <span className="text-xs font-semibold text-emerald-600">Present</span>
      </div>
    );
  }

  if (status === 'CHECKED_OUT') {
    return (
      <div className="flex items-center space-x-1.5">
        <span className={`${dotSize} rounded-full bg-slate-400 ring-2 ring-slate-200 flex-shrink-0`}></span>
        <span className="text-xs font-semibold text-slate-500">Checked Out</span>
      </div>
    );
  }

  // Default: ABSENT (Yellow dot)
  return (
    <div className="flex items-center space-x-1.5">
      <span className={`${dotSize} rounded-full bg-amber-400 ring-2 ring-amber-200 flex-shrink-0`}></span>
      <span className="text-xs font-semibold text-amber-600">Absent</span>
    </div>
  );
}
