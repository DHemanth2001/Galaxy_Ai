"use client";

import React from "react";
import { ReactFlowProvider } from "reactflow";
import { WorkflowCanvas } from "@/components/canvas/WorkflowCanvas";
import { LeftSidebar } from "@/components/sidebar/LeftSidebar";
import { HistoryPanel } from "@/components/history/HistoryPanel";
import { Toolbar } from "@/components/canvas/Toolbar";

export default function WorkflowEditorPage() {
  return (
    <ReactFlowProvider>
      <div className="h-screen flex flex-col bg-[#f8fafc] overflow-hidden">
        {/* Top toolbar */}
        <Toolbar />

        {/* Main content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left sidebar */}
          <LeftSidebar />

          {/* Canvas */}
          <WorkflowCanvas />

          {/* Right sidebar - History */}
          <HistoryPanel />
        </div>
      </div>
    </ReactFlowProvider>
  );
}
