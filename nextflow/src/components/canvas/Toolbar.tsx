"use client";

import React, { useState } from "react";
import {
  Play,
  Save,
  Download,
  Upload,
  Undo2,
  Redo2,
  PanelLeft,
  PanelRight,
  Loader2,
  Workflow,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useWorkflowStore } from "@/store/workflow-store";

export function Toolbar() {
  const {
    workflowId,
    workflowName,
    setWorkflowName,
    nodes,
    edges,
    undo,
    redo,
    toggleLeftSidebar,
    toggleRightSidebar,
    loadWorkflow,
  } = useWorkflowStore();

  const [saving, setSaving] = useState(false);
  const [running, setRunning] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const method = workflowId ? "PUT" : "POST";
      const url = workflowId ? `/api/workflows/${workflowId}` : "/api/workflows";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: workflowName,
          data: { nodes, edges, viewport: { x: 0, y: 0, zoom: 1 } },
        }),
      });
      if (res.ok) {
        const data = await res.json();
        useWorkflowStore.getState().setWorkflowId(data.id);
      }
    } catch (err) {
      console.error("Save failed:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleRun = async () => {
    setRunning(true);

    // Step 1: Always save first to ensure DB is up-to-date
    try {
      const s = useWorkflowStore.getState();
      const method = s.workflowId ? "PUT" : "POST";
      const saveUrl = s.workflowId
        ? `/api/workflows/${s.workflowId}`
        : "/api/workflows";
      const saveRes = await fetch(saveUrl, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: s.workflowName,
          data: {
            nodes: s.nodes,
            edges: s.edges,
            viewport: { x: 0, y: 0, zoom: 1 },
          },
        }),
      });
      if (saveRes.ok) {
        const saveData = await saveRes.json();
        useWorkflowStore.getState().setWorkflowId(saveData.id);
      } else {
        throw new Error(`Save failed: ${saveRes.status}`);
      }
    } catch (err: any) {
      console.error("Save before run failed:", err);
      setRunning(false);
      return;
    }

    // Step 2: Determine which nodes to run (use fresh state)
    const currentNodes = useWorkflowStore.getState().nodes;
    const selected = currentNodes.filter((n) => n.selected);
    const targetNodeIds = selected.length > 0
      ? selected.map((n) => n.id)
      : currentNodes.map((n) => n.id);

    // Step 3: Mark target nodes as running on the canvas
    for (const nodeId of targetNodeIds) {
      useWorkflowStore.getState().setNodeStatus(nodeId, "running");
    }

    // Step 4: Execute
    try {
      const wfId = useWorkflowStore.getState().workflowId;
      const res = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workflowId: wfId,
          nodeIds: selected.length > 0 ? selected.map((n) => n.id) : undefined,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        console.log("Execute response:", JSON.stringify(data?.status), "nodeRuns:", data?.nodeRuns?.length);

        if (data && data.nodeRuns && Array.isArray(data.nodeRuns)) {
          for (const nodeRun of data.nodeRuns) {
            const store = useWorkflowStore.getState();
            if (nodeRun.status === "SUCCESS") {
              store.setNodeOutput(nodeRun.nodeId, nodeRun.output || "Done");
            } else if (nodeRun.status === "FAILED") {
              store.setNodeError(nodeRun.nodeId, nodeRun.error || "Execution failed");
            } else {
              // Still RUNNING or unknown — mark as error so it doesn't stay stuck
              store.setNodeError(nodeRun.nodeId, `Execution incomplete (status: ${nodeRun.status})`);
            }
          }
        } else {
          console.error("No nodeRuns in response:", data);
          for (const nodeId of targetNodeIds) {
            useWorkflowStore.getState().setNodeError(nodeId, "No execution results returned");
          }
        }
      } else {
        const errText = await res.text().catch(() => "Unknown error");
        console.error("Execute failed:", res.status, errText);
        for (const nodeId of targetNodeIds) {
          useWorkflowStore.getState().setNodeError(nodeId, `Execution request failed (${res.status})`);
        }
      }
    } catch (err: any) {
      console.error("Execution error:", err);
      for (const nodeId of targetNodeIds) {
        useWorkflowStore.getState().setNodeError(nodeId, err?.message || "Execution failed");
      }
    } finally {
      // FAILSAFE: Reset any nodes still stuck on "running" to idle
      const finalNodes = useWorkflowStore.getState().nodes;
      for (const node of finalNodes) {
        if (node.data.status === "running") {
          useWorkflowStore.getState().setNodeStatus(node.id, "idle");
        }
      }
      setRunning(false);
      // Open history panel to show results
      if (!useWorkflowStore.getState().rightSidebarOpen) {
        useWorkflowStore.getState().toggleRightSidebar();
      }
    }
  };

  const handleExport = () => {
    const exportData = {
      name: workflowName,
      version: "1.0.0",
      data: { nodes, edges, viewport: { x: 0, y: 0, zoom: 1 } },
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${workflowName.replace(/\s+/g, "-").toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const text = await file.text();
      try {
        const imported = JSON.parse(text);
        if (imported.data?.nodes && imported.data?.edges) {
          loadWorkflow(imported.data.nodes, imported.data.edges);
          if (imported.name) setWorkflowName(imported.name);
        }
      } catch (err) {
        console.error("Import failed:", err);
      }
    };
    input.click();
  };

  return (
    <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 select-none shadow-sm">
      {/* Left section */}
      <div className="flex items-center gap-2.5">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleLeftSidebar}
          className="h-9 w-9 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
        >
          <PanelLeft className="h-4 w-4" />
        </Button>

        <div className="w-px h-6 bg-gray-200" />

        <div className="flex items-center gap-2.5 ml-1">
          <div className="p-1 rounded-md bg-violet-50">
            <Workflow className="w-4 h-4 text-violet-600" />
          </div>
          <Input
            value={workflowName}
            onChange={(e) => setWorkflowName(e.target.value)}
            className="h-8 w-48 text-sm font-semibold bg-transparent border-none text-gray-800 focus-visible:ring-1 focus-visible:ring-violet-400 rounded-lg px-2"
          />
        </div>
      </div>

      {/* Center section */}
      <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-xl px-1.5 py-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={undo}
          className="h-8 w-8 text-gray-400 hover:text-gray-700 hover:bg-white rounded-lg"
          title="Undo (Ctrl+Z)"
        >
          <Undo2 className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={redo}
          className="h-8 w-8 text-gray-400 hover:text-gray-700 hover:bg-white rounded-lg"
          title="Redo (Ctrl+Shift+Z)"
        >
          <Redo2 className="h-3.5 w-3.5" />
        </Button>

        <div className="w-px h-5 bg-gray-200 mx-0.5" />

        <Button
          variant="ghost"
          size="icon"
          onClick={handleExport}
          className="h-8 w-8 text-gray-400 hover:text-gray-700 hover:bg-white rounded-lg"
          title="Export JSON"
        >
          <Download className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleImport}
          className="h-8 w-8 text-gray-400 hover:text-gray-700 hover:bg-white rounded-lg"
          title="Import JSON"
        >
          <Upload className="h-3.5 w-3.5" />
        </Button>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleSave}
          disabled={saving}
          className="h-9 text-sm gap-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg px-4 font-medium"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save
        </Button>

        <Button
          size="sm"
          onClick={handleRun}
          disabled={running || nodes.length === 0}
          className="h-9 text-sm gap-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg px-5 font-semibold shadow-sm disabled:opacity-40 transition-all duration-200"
        >
          {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          Run Workflow
        </Button>

        <div className="w-px h-6 bg-gray-200" />

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleRightSidebar}
          className="h-9 w-9 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
        >
          <PanelRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
