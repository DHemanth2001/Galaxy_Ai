"use client";

import React, { useCallback } from "react";
import { NodeProps, Handle, Position } from "reactflow";
import { Brain, Play } from "lucide-react";
import { BaseNode } from "./BaseNode";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useWorkflowStore } from "@/store/workflow-store";
import { LLMNodeData } from "@/types/workflow";

const GEMINI_MODELS = [
  { value: "gemini-2.5-pro", label: "Gemini 2.5 Pro" },
  { value: "gemini-2.5-flash", label: "Gemini 2.5 Flash" },
  { value: "gemini-2.0-flash", label: "Gemini 2.0 Flash" },
];

export function LLMNode({ id, data }: NodeProps<LLMNodeData>) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const edges = useWorkflowStore((s) => s.edges);

  // Check which inputs have connections
  const hasSystemPromptConnection = edges.some(
    (e) => e.target === id && e.targetHandle === "system_prompt"
  );
  const hasUserMessageConnection = edges.some(
    (e) => e.target === id && e.targetHandle === "user_message"
  );
  const hasImageConnection = edges.some(
    (e) => e.target === id && e.targetHandle === "images"
  );

  const llmData = data as LLMNodeData;

  return (
    <BaseNode
      nodeId={id}
      label="Run Any LLM"
      icon={<Brain className="w-4 h-4 text-amber-400" />}
      status={data.status}
      error={data.error}
    >
      {/* Model selector */}
      <div className="space-y-1 nodrag">
        <label className="text-xs text-[var(--muted-foreground)]">Model</label>
        <Select
          value={llmData.model || "gemini-2.0-flash"}
          onValueChange={(val: string) => updateNodeData(id, { model: val })}
        >
          <SelectTrigger className="h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {GEMINI_MODELS.map((m) => (
              <SelectItem key={m.value} value={m.value} className="text-xs">
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* System prompt */}
      <div className="space-y-1">
        <label className="text-xs text-[var(--muted-foreground)]">
          System Prompt {hasSystemPromptConnection && "(connected)"}
        </label>
        <Textarea
          value={llmData.systemPrompt || ""}
          onChange={(e) => updateNodeData(id, { systemPrompt: e.target.value })}
          placeholder="System instructions..."
          className="text-xs min-h-[50px] nodrag nowheel"
          disabled={hasSystemPromptConnection}
          rows={2}
        />
      </div>

      {/* User message */}
      <div className="space-y-1">
        <label className="text-xs text-[var(--muted-foreground)]">
          User Message {hasUserMessageConnection && "(connected)"}
        </label>
        <Textarea
          value={llmData.userMessage || ""}
          onChange={(e) => updateNodeData(id, { userMessage: e.target.value })}
          placeholder="User message..."
          className="text-xs min-h-[50px] nodrag nowheel"
          disabled={hasUserMessageConnection}
          rows={2}
        />
      </div>

      {/* Result display - inline on the node */}
      {data.status === "success" && (
        <div className="space-y-1">
          <label className="text-xs font-medium text-green-700">✓ Result</label>
          <div className="text-xs bg-green-50 border border-green-100 rounded-lg p-2.5 max-h-[150px] overflow-y-auto whitespace-pre-wrap nowheel text-gray-800">
            {llmData.result || llmData.output || "(no output)"}
          </div>
        </div>
      )}

      {/* Input handles */}
      <Handle
        type="target"
        position={Position.Left}
        id="system_prompt"
        style={{ top: "30%", background: "#3b82f6", border: "2px solid #60a5fa" }}
        className="!w-3 !h-3"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="user_message"
        style={{ top: "50%", background: "#3b82f6", border: "2px solid #60a5fa" }}
        className="!w-3 !h-3"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="images"
        style={{ top: "70%", background: "#22c55e", border: "2px solid #4ade80" }}
        className="!w-3 !h-3"
      />

      {/* Output handle */}
      <Handle
        type="source"
        position={Position.Right}
        id="output"
        className="!w-3 !h-3"
        style={{ background: "#3b82f6", border: "2px solid #60a5fa" }}
      />
    </BaseNode>
  );
}
