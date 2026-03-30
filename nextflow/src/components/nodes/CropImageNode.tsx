"use client";

import React from "react";
import { NodeProps, Handle, Position } from "reactflow";
import { Crop } from "lucide-react";
import { BaseNode } from "./BaseNode";
import { Input } from "@/components/ui/input";
import { useWorkflowStore } from "@/store/workflow-store";
import { CropImageNodeData } from "@/types/workflow";

export function CropImageNode({ id, data }: NodeProps<CropImageNodeData>) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const edges = useWorkflowStore((s) => s.edges);

  const cropData = data as CropImageNodeData;
  const hasImageConnection = edges.some((e) => e.target === id && e.targetHandle === "image_url");

  const fields = [
    { key: "xPercent", label: "X %", handleId: "x_percent", default: 0 },
    { key: "yPercent", label: "Y %", handleId: "y_percent", default: 0 },
    { key: "widthPercent", label: "Width %", handleId: "width_percent", default: 100 },
    { key: "heightPercent", label: "Height %", handleId: "height_percent", default: 100 },
  ];

  return (
    <BaseNode
      nodeId={id}
      label="Crop Image"
      icon={<Crop className="w-4 h-4 text-orange-400" />}
      status={data.status}
      error={data.error}
    >
      {/* Image URL display */}
      {hasImageConnection && (
        <p className="text-xs text-[var(--muted-foreground)]">Image: connected</p>
      )}

      {/* Crop parameters */}
      <div className="grid grid-cols-2 gap-2">
        {fields.map((field) => {
          const hasConnection = edges.some(
            (e) => e.target === id && e.targetHandle === field.handleId
          );
          return (
            <div key={field.key} className="space-y-1">
              <label className="text-xs text-[var(--muted-foreground)]">{field.label}</label>
              <Input
                type="number"
                min={0}
                max={100}
                value={(cropData as any)[field.key] ?? field.default}
                onChange={(e) =>
                  updateNodeData(id, { [field.key]: Number(e.target.value) })
                }
                className="h-7 text-xs nodrag"
                disabled={hasConnection}
              />
            </div>
          );
        })}
      </div>

      {/* Output preview */}
      {data.status === "success" && (
        <div className="space-y-1">
          <label className="text-xs font-medium text-green-700">✓ Output</label>
          {data.output && data.output.startsWith("http") ? (
            <img
              src={data.output}
              alt="Cropped"
              className="w-full h-24 object-cover rounded-md border border-green-200"
            />
          ) : (
            <div className="text-xs bg-green-50 border border-green-100 rounded-lg px-2.5 py-1.5 text-green-700 font-medium">
              Crop output ready
            </div>
          )}
        </div>
      )}

      {/* Input handles */}
      <Handle
        type="target"
        position={Position.Left}
        id="image_url"
        style={{ top: "25%", background: "#22c55e", border: "2px solid #4ade80" }}
        className="!w-3 !h-3"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="x_percent"
        style={{ top: "40%", background: "#3b82f6", border: "2px solid #60a5fa" }}
        className="!w-3 !h-3"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="y_percent"
        style={{ top: "52%", background: "#3b82f6", border: "2px solid #60a5fa" }}
        className="!w-3 !h-3"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="width_percent"
        style={{ top: "64%", background: "#3b82f6", border: "2px solid #60a5fa" }}
        className="!w-3 !h-3"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="height_percent"
        style={{ top: "76%", background: "#3b82f6", border: "2px solid #60a5fa" }}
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
