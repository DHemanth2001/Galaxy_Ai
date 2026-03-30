"use client";

import React, { useCallback } from "react";
import { NodeProps, Handle, Position } from "reactflow";
import { Video, Upload } from "lucide-react";
import { BaseNode } from "./BaseNode";
import { Button } from "@/components/ui/button";
import { useWorkflowStore } from "@/store/workflow-store";
import { UploadVideoNodeData } from "@/types/workflow";

export function UploadVideoNode({ id, data }: NodeProps<UploadVideoNodeData>) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);

  const handleUpload = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "video/mp4,video/mov,video/webm,video/x-m4v";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      updateNodeData(id, {
        videoUrl: url,
        fileName: file.name,
      } as Partial<UploadVideoNodeData>);
    };
    input.click();
  }, [id, updateNodeData]);

  return (
    <BaseNode
      nodeId={id}
      label="Upload Video"
      icon={<Video className="w-4 h-4 text-purple-400" />}
      status={data.status}
      error={data.error}
    >
      {(data as UploadVideoNodeData).videoUrl ? (
        <div className="space-y-2">
          <video
            src={(data as UploadVideoNodeData).videoUrl}
            className="w-full h-32 object-cover rounded-md border border-[var(--border)]"
            controls
            muted
          />
          <p className="text-xs text-[var(--muted-foreground)] truncate">
            {(data as UploadVideoNodeData).fileName}
          </p>
          <Button variant="outline" size="sm" onClick={handleUpload} className="w-full text-xs">
            Replace
          </Button>
        </div>
      ) : (
        <Button
          variant="outline"
          onClick={handleUpload}
          className="w-full h-24 flex flex-col gap-2 text-[var(--muted-foreground)] border-dashed nodrag"
        >
          <Upload className="w-6 h-6" />
          <span className="text-xs">Click to upload video</span>
        </Button>
      )}

      {/* Execution output */}
      {data.status === "success" && (
        <div className="text-xs bg-green-50 border border-green-100 rounded-lg px-2.5 py-1.5 text-green-700 font-medium">
          ✓ Video output ready{(data as UploadVideoNodeData).fileName ? `: ${(data as UploadVideoNodeData).fileName}` : ""}
        </div>
      )}

      {/* Output handle */}
      <Handle
        type="source"
        position={Position.Right}
        id="video_output"
        className="!w-3 !h-3"
        style={{ background: "#a855f7", border: "2px solid #c084fc" }}
      />
    </BaseNode>
  );
}
