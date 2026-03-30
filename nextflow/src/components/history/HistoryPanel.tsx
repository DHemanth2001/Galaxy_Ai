"use client";

import React, { useEffect, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight, Clock, CheckCircle2, XCircle, Loader2, History, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useWorkflowStore } from "@/store/workflow-store";
import { cn } from "@/lib/utils";

interface WorkflowRunEntry {
  id: string;
  status: "RUNNING" | "SUCCESS" | "FAILED";
  scope: "FULL" | "PARTIAL" | "SINGLE";
  duration: number | null;
  startedAt: string;
  nodeRuns: {
    id: string;
    nodeId: string;
    nodeType: string;
    status: "RUNNING" | "SUCCESS" | "FAILED";
    output: string | null;
    error: string | null;
    duration: number | null;
  }[];
}

export function HistoryPanel() {
  const { rightSidebarOpen, toggleRightSidebar, workflowId } = useWorkflowStore();
  const [runs, setRuns] = useState<WorkflowRunEntry[]>([]);
  const [expandedRun, setExpandedRun] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchRuns = useCallback(async () => {
    if (!workflowId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/workflows/${workflowId}/runs`);
      if (res.ok) {
        const data = await res.json();
        setRuns(data);
      }
    } catch (err) {
      console.error("Failed to fetch runs:", err);
    } finally {
      setLoading(false);
    }
  }, [workflowId]);

  useEffect(() => {
    if (rightSidebarOpen && workflowId) {
      fetchRuns();
    }
  }, [rightSidebarOpen, workflowId, fetchRuns]);

  const statusIcon = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />;
      case "FAILED":
        return <XCircle className="w-3.5 h-3.5 text-red-600" />;
      case "RUNNING":
        return <Loader2 className="w-3.5 h-3.5 text-amber-600 animate-spin" />;
      default:
        return null;
    }
  };

  const statusBadgeVariant = (status: string) => {
    switch (status) {
      case "SUCCESS": return "success" as const;
      case "FAILED": return "destructive" as const;
      case "RUNNING": return "warning" as const;
      default: return "secondary" as const;
    }
  };

  const formatDuration = (ms: number | null) => {
    if (ms === null) return "...";
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString();
  };

  return (
    <div
      className={cn(
        "h-full bg-white border-l border-gray-200 transition-all duration-300 flex flex-col",
        rightSidebarOpen ? "w-[300px]" : "w-[52px]"
      )}
    >
      {/* Toggle */}
      <div className={cn(
        "flex items-center p-3 border-b border-gray-200",
        rightSidebarOpen ? "justify-between" : "justify-center"
      )}>
        {rightSidebarOpen && (
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-violet-500" />
            <span className="text-sm font-semibold text-gray-800 tracking-tight">History</span>
            <Button
              variant="ghost"
              size="icon"
              onClick={fetchRuns}
              className="h-6 w-6 text-gray-400 hover:text-gray-700 hover:bg-gray-100 ml-1"
              title="Refresh"
            >
              <RefreshCw className={cn("h-3 w-3", loading && "animate-spin")} />
            </Button>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleRightSidebar}
          className="h-7 w-7 text-gray-400 hover:text-gray-700 hover:bg-gray-100"
        >
          {rightSidebarOpen ? (
            <ChevronRight className="h-3.5 w-3.5" />
          ) : (
            <ChevronLeft className="h-3.5 w-3.5" />
          )}
        </Button>
      </div>

      {!rightSidebarOpen && (
        <div className="flex flex-col items-center pt-4">
          <Clock className="w-4 h-4 text-gray-400" />
        </div>
      )}

      {rightSidebarOpen && (
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-5 h-5 animate-spin text-violet-500" />
            </div>
          )}

          {!loading && runs.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <div className="p-3 rounded-xl bg-gray-100">
                <Clock className="w-5 h-5 text-gray-400" />
              </div>
              <p className="text-sm text-gray-400">No runs yet</p>
              <p className="text-xs text-gray-400 text-center px-4">
                Run your workflow to see execution history here
              </p>
            </div>
          )}

          {runs.map((run) => (
            <div
              key={run.id}
              className="border border-gray-200 rounded-xl overflow-hidden hover:border-gray-300 transition-colors"
            >
              <button
                onClick={() => setExpandedRun(expandedRun === run.id ? null : run.id)}
                className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition-colors text-left"
              >
                <div className="flex items-center gap-2.5">
                  {statusIcon(run.status)}
                  <div>
                    <p className="text-xs font-medium text-gray-700">{formatTime(run.startedAt)}</p>
                    <p className="text-[10px] text-gray-400">{run.scope} Run</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={statusBadgeVariant(run.status)} className="text-[9px] px-1.5 py-0">
                    {run.status}
                  </Badge>
                  <span className="text-[10px] text-gray-400 font-mono">
                    {formatDuration(run.duration)}
                  </span>
                </div>
              </button>

              {expandedRun === run.id && (
                <div className="border-t border-gray-200 p-3 space-y-2 bg-gray-50">
                  {run.nodeRuns.map((nodeRun) => (
                    <div key={nodeRun.id} className="flex items-start gap-2 text-xs">
                      <div className="mt-0.5">{statusIcon(nodeRun.status)}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-gray-700 text-xs">
                            {nodeRun.nodeType}
                          </span>
                          <span className="text-gray-400 text-[10px] font-mono">
                            {formatDuration(nodeRun.duration)}
                          </span>
                        </div>
                        {nodeRun.output && (
                          <div className="mt-1 text-[11px] text-gray-600 bg-white border border-gray-200 rounded-md p-2 max-h-[120px] overflow-y-auto whitespace-pre-wrap break-words">
                            {nodeRun.output}
                          </div>
                        )}
                        {nodeRun.error && (
                          <div className="mt-1 text-[11px] text-red-600 bg-red-50 border border-red-100 rounded-md p-2 max-h-[80px] overflow-y-auto break-words">
                            {nodeRun.error}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
