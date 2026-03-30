"use client";

import React, { useCallback } from "react";
import { NodeProps, Handle, Position } from "reactflow";
import { Type } from "lucide-react";
import { BaseNode } from "./BaseNode";
import { Textarea } from "@/components/ui/textarea";
import { useWorkflowStore } from "@/store/workflow-store";
import { TextNodeData } from "@/types/workflow";

export function TextNode({ id, data }: NodeProps<TextNodeData>) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);

  const onChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      updateNodeData(id, { text: e.target.value });
    },
    [id, updateNodeData]
  );

  return (
    <BaseNode
      nodeId={id}
      label="Text"
      icon={<Type className="w-4 h-4 text-blue-400" />}
      status={data.status}
      error={data.error}
    >
      <Textarea
        value={(data as TextNodeData).text || ""}
        onChange={onChange}
        placeholder="Enter text..."
        className="text-xs min-h-[80px] nodrag nowheel"
        rows={3}
      />

      {/* Output after execution */}
      {data.status === "success" && (
        <div className="space-y-1">
          <label className="text-xs font-medium text-green-700">✓ Output</label>
          <div className="text-xs bg-green-50 border border-green-100 rounded-lg p-2.5 max-h-[100px] overflow-y-auto whitespace-pre-wrap nowheel text-green-800">
            {data.output || (data as TextNodeData).text || "(empty)"}
          </div>
        </div>
      )}

      {/* Output handle */}
      <Handle
        type="source"
        position={Position.Right}
        id="text_output"
        className="!w-3 !h-3"
        style={{ background: "#3b82f6", border: "2px solid #60a5fa" }}
      />
    </BaseNode>
  );
}
