"use client";

import React from "react";
import { NodeProps, Handle, Position } from "reactflow";
import { Film } from "lucide-react";
import { BaseNode } from "./BaseNode";
import { Input } from "@/components/ui/input";
import { useWorkflowStore } from "@/store/workflow-store";
import { ExtractFrameNodeData } from "@/types/workflow";

export function ExtractFrameNode({ id, data }: NodeProps<ExtractFrameNodeData>) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const edges = useWorkflowStore((s) => s.edges);

  const frameData = data as ExtractFrameNodeData;
  const hasVideoConnection = edges.some((e) => e.target === id && e.targetHandle === "video_url");
  const hasTimestampConnection = edges.some((e) => e.target === id && e.targetHandle === "timestamp");

  return (
    <BaseNode
      nodeId={id}
      label="Extract Frame"
      icon={<Film className="w-4 h-4 text-cyan-400" />}
      status={data.status}
      error={data.error}
    >
      {hasVideoConnection && (
        <p className="text-xs text-[var(--muted-foreground)]">Video: connected</p>
      )}

      <div className="space-y-1">
        <label className="text-xs text-[var(--muted-foreground)]">
          Timestamp {hasTimestampConnection && "(connected)"}
        </label>
        <Input
          value={frameData.timestamp || "0"}
          onChange={(e) => updateNodeData(id, { timestamp: e.target.value })}
          placeholder='e.g. 5 or "50%"'
          className="h-7 text-xs nodrag"
          disabled={hasTimestampConnection}
        />
        <p className="text-[10px] text-[var(--muted-foreground)]">
          Seconds or percentage (e.g. &quot;50%&quot;)
        </p>
      </div>

      {/* Output preview */}
      {data.status === "success" && (
        <div className="space-y-1">
          <label className="text-xs font-medium text-green-700">✓ Extracted Frame</label>
          {data.output && data.output.startsWith("http") ? (
            <img
              src={data.output}
              alt="Frame"
              className="w-full h-24 object-cover rounded-md border border-green-200"
            />
          ) : (
            <div className="text-xs bg-green-50 border border-green-100 rounded-lg px-2.5 py-1.5 text-green-700 font-medium">
              Frame extraction output ready
            </div>
          )}
        </div>
      )}

      {/* Input handles */}
      <Handle
        type="target"
        position={Position.Left}
        id="video_url"
        style={{ top: "35%", background: "#a855f7", border: "2px solid #c084fc" }}
        className="!w-3 !h-3"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="timestamp"
        style={{ top: "65%", background: "#3b82f6", border: "2px solid #60a5fa" }}
        className="!w-3 !h-3"
      />

      {/* Output handle */}
      <Handle
        type="source"
        position={Position.Right}
        id="output"
        className="!w-3 !h-3"
        style={{ background: "#22c55e", border: "2px solid #4ade80" }}
      />
    </BaseNode>
  );
}
