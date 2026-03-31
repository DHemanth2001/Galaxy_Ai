"use client";

import React, { useState, useCallback } from "react";
import { useReactFlow } from "reactflow";
import {
  Type,
  ImagePlus,
  Video,
  Brain,
  Crop,
  Film,
  Search,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useWorkflowStore } from "@/store/workflow-store";
import { cn } from "@/lib/utils";

const NODE_ITEMS = [
  { type: "textNode", label: "Text", icon: Type, color: "text-blue-400", bgColor: "bg-blue-500/10", description: "Text input with output" },
  { type: "uploadImageNode", label: "Upload Image", icon: ImagePlus, color: "text-emerald-400", bgColor: "bg-emerald-500/10", description: "Upload via Transloadit" },
  { type: "uploadVideoNode", label: "Upload Video", icon: Video, color: "text-purple-400", bgColor: "bg-purple-500/10", description: "Upload video files" },
  { type: "llmNode", label: "Run Any LLM", icon: Brain, color: "text-amber-400", bgColor: "bg-amber-500/10", description: "Google Gemini AI" },
  { type: "cropImageNode", label: "Crop Image", icon: Crop, color: "text-orange-400", bgColor: "bg-orange-500/10", description: "FFmpeg crop via Trigger.dev" },
  { type: "extractFrameNode", label: "Extract Frame", icon: Film, color: "text-cyan-400", bgColor: "bg-cyan-500/10", description: "Extract video frame" },
];

const DEFAULT_NODE_DATA: Record<string, any> = {
  textNode: { label: "Text", text: "", status: "idle" },
  uploadImageNode: { label: "Upload Image", imageUrl: "", fileName: "", status: "idle" },
  uploadVideoNode: { label: "Upload Video", videoUrl: "", fileName: "", status: "idle" },
  llmNode: {
    label: "Run Any LLM",
    model: "gemini-2.0-flash",
    systemPrompt: "",
    userMessage: "",
    images: [],
    result: "",
    status: "idle",
  },
  cropImageNode: {
    label: "Crop Image",
    imageUrl: "",
    xPercent: 0,
    yPercent: 0,
    widthPercent: 100,
    heightPercent: 100,
    status: "idle",
  },
  extractFrameNode: {
    label: "Extract Frame",
    videoUrl: "",
    timestamp: "0",
    status: "idle",
  },
};

export function LeftSidebar() {
  const [search, setSearch] = useState("");
  const { leftSidebarOpen, toggleLeftSidebar, addNode } = useWorkflowStore();
  const reactFlow = useReactFlow();

  const filteredItems = NODE_ITEMS.filter(
    (item) =>
      item.label.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddNode = useCallback(
    (type: string) => {
      const position = reactFlow.screenToFlowPosition({
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
      });

      const newNode = {
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: { ...DEFAULT_NODE_DATA[type] },
      };

      addNode(newNode);
    },
    [addNode, reactFlow]
  );

  return (
    <div
      className={cn(
        "h-full bg-white border-r border-gray-200 transition-all duration-300 flex flex-col shrink-0",
        leftSidebarOpen ? "w-[260px]" : "w-[52px]"
      )}
    >
      {/* Toggle button */}
      <div className={cn(
        "flex items-center p-3 border-b border-gray-200",
        leftSidebarOpen ? "justify-between" : "justify-center"
      )}>
        {leftSidebarOpen && (
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-500" />
            <span className="text-sm font-semibold text-gray-800 tracking-tight">Nodes</span>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleLeftSidebar}
          className="h-7 w-7 text-gray-400 hover:text-gray-700 hover:bg-gray-100"
        >
          {leftSidebarOpen ? (
            <ChevronLeft className="h-3.5 w-3.5" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5" />
          )}
        </Button>
      </div>

      {leftSidebarOpen && (
        <>
          {/* Search */}
          <div className="p-3">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search nodes..."
                className="pl-8 h-8 text-xs bg-gray-50 border-gray-200 focus:border-violet-400 rounded-lg"
              />
            </div>
          </div>

          {/* Quick Access */}
          <div className="px-3 pb-3 flex-1 overflow-y-auto">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em] mb-2 px-1">
              Quick Access
            </p>
            <div className="space-y-0.5">
              {filteredItems.map((item) => (
                <button
                  key={item.type}
                  onClick={() => handleAddNode(item.type)}
                  className="w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl hover:bg-gray-50 transition-all duration-150 group text-left"
                >
                  <div className={cn("p-2 rounded-lg transition-colors", item.bgColor)}>
                    <item.icon className={cn("w-4 h-4", item.color)} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors truncate">
                      {item.label}
                    </p>
                    <p className="text-[10px] text-gray-400 group-hover:text-gray-500 transition-colors truncate">
                      {item.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
