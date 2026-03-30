"use client";

import React from "react";
import { Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWorkflowStore } from "@/store/workflow-store";
import { NodeStatus } from "@/types/workflow";

interface BaseNodeProps {
  nodeId: string;
  label: string;
  icon: React.ReactNode;
  status: NodeStatus;
  children: React.ReactNode;
  error?: string;
}

export function BaseNode({ nodeId, label, icon, status, children, error }: BaseNodeProps) {
  const deleteNode = useWorkflowStore((s) => s.deleteNode);

  return (
    <div
      className={cn(
        "bg-white border border-gray-200 rounded-2xl shadow-lg shadow-gray-200/50 min-w-[280px] max-w-[320px]",
        "hover:border-gray-300 transition-all duration-200",
        status === "running" && "node-running border-violet-300",
        status === "success" && "node-success border-green-300",
        status === "error" && "node-error border-red-300"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-gray-50">
            {icon}
          </div>
          <span className="text-sm font-semibold text-gray-800 tracking-tight">{label}</span>
        </div>
        <div className="flex items-center gap-2">
          {status === "running" && (
            <div className="flex items-center gap-1.5 bg-amber-50 px-2 py-0.5 rounded-full">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              <span className="text-[10px] text-amber-700 font-semibold">Running</span>
            </div>
          )}
          {status === "success" && (
            <div className="flex items-center gap-1.5 bg-green-50 px-2 py-0.5 rounded-full">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
              <span className="text-[10px] text-green-700 font-semibold">Done</span>
            </div>
          )}
          {status === "error" && (
            <div className="flex items-center gap-1.5 bg-red-50 px-2 py-0.5 rounded-full">
              <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
              <span className="text-[10px] text-red-700 font-semibold">Error</span>
            </div>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              deleteNode(nodeId);
            }}
            className="p-1 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-all duration-150"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">{children}</div>

      {/* Error display */}
      {error && (
        <div className="px-4 pb-3">
          <div className="text-[11px] text-red-600 bg-red-50 border border-red-100 rounded-lg p-2.5 break-all leading-relaxed">
            {error}
          </div>
        </div>
      )}
    </div>
  );
}
