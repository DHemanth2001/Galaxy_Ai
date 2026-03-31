"use client";

import React, { useCallback } from "react";
import { NodeProps, Handle, Position } from "reactflow";
import { ImagePlus, Upload } from "lucide-react";
import { BaseNode } from "./BaseNode";
import { Button } from "@/components/ui/button";
import { useWorkflowStore } from "@/store/workflow-store";
import { UploadImageNodeData } from "@/types/workflow";

export function UploadImageNode({ id, data }: NodeProps<UploadImageNodeData>) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);

  const handleUpload = useCallback(() => {
    // Transloadit upload will be integrated here
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/jpg,image/jpeg,image/png,image/webp,image/gif";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        updateNodeData(id, {
          imageUrl: base64String,
          fileName: file.name,
        } as Partial<UploadImageNodeData>);
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }, [id, updateNodeData]);

  return (
    <BaseNode
      nodeId={id}
      label="Upload Image"
      icon={<ImagePlus className="w-4 h-4 text-green-400" />}
      status={data.status}
      error={data.error}
    >
      {(data as UploadImageNodeData).imageUrl ? (
        <div className="space-y-2">
          <img
            src={(data as UploadImageNodeData).imageUrl}
            alt="Preview"
            className="w-full h-32 object-cover rounded-md border border-[var(--border)]"
          />
          <p className="text-xs text-[var(--muted-foreground)] truncate">
            {(data as UploadImageNodeData).fileName}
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
          <span className="text-xs">Click to upload image</span>
        </Button>
      )}

      {/* Execution output */}
      {data.status === "success" && (
        <div className="text-xs bg-green-50 border border-green-100 rounded-lg px-2.5 py-1.5 text-green-700 font-medium">
          ✓ Image output ready{(data as UploadImageNodeData).fileName ? `: ${(data as UploadImageNodeData).fileName}` : ""}
        </div>
      )}

      {/* Output handle */}
      <Handle
        type="source"
        position={Position.Right}
        id="image_output"
        className="!w-3 !h-3"
        style={{ background: "#22c55e", border: "2px solid #4ade80" }}
      />
    </BaseNode>
  );
}
