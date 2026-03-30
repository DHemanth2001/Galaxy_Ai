"use client";

import React, { useCallback, useRef } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  Connection,
  useReactFlow,
} from "reactflow";
import "reactflow/dist/style.css";
import { nodeTypes as rawNodeTypes } from "@/components/nodes";
import { useWorkflowStore } from "@/store/workflow-store";
import { NODE_DEFINITIONS, isValidConnection } from "@/types/nodes";
import { hasCycle } from "@/lib/dag";

// Memoize nodeTypes at module level to avoid React Flow warning
const memoizedNodeTypes = { ...rawNodeTypes };

const defaultEdgeOptions = {
  animated: true,
  style: { stroke: "#7c3aed", strokeWidth: 2 },
};

function WorkflowCanvasInner() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const reactFlowInstance = useReactFlow();
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
  } = useWorkflowStore();

  const isValidConnectionHandler = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return false;
      if (connection.source === connection.target) return false;

      const testEdges = [
        ...edges,
        { id: "test", source: connection.source, target: connection.target },
      ];
      const nodeIds = nodes.map((n) => n.id);
      if (hasCycle(nodeIds, testEdges)) return false;

      const sourceNode = nodes.find((n) => n.id === connection.source);
      const targetNode = nodes.find((n) => n.id === connection.target);
      if (!sourceNode || !targetNode) return false;

      const sourceDef = NODE_DEFINITIONS[sourceNode.type || ""];
      const targetDef = NODE_DEFINITIONS[targetNode.type || ""];
      if (!sourceDef || !targetDef) return false;

      const sourceHandle = sourceDef.outputs.find((o) => o.id === connection.sourceHandle);
      const targetHandle = targetDef.inputs.find((i) => i.id === connection.targetHandle);
      if (!sourceHandle || !targetHandle) return false;

      return isValidConnection(sourceHandle.type, targetHandle.type);
    },
    [nodes, edges]
  );

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === "Delete" || event.key === "Backspace") {
        const selectedNodes = nodes.filter((n) => n.selected);
        selectedNodes.forEach((n) => useWorkflowStore.getState().deleteNode(n.id));
      }
      if ((event.ctrlKey || event.metaKey) && event.key === "z") {
        if (event.shiftKey) {
          useWorkflowStore.getState().redo();
        } else {
          useWorkflowStore.getState().undo();
        }
      }
    },
    [nodes]
  );

  return (
    <div
      ref={reactFlowWrapper}
      className="flex-1 h-full"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={memoizedNodeTypes}
        isValidConnection={isValidConnectionHandler}
        onDragOver={handleDragOver}
        fitView
        deleteKeyCode={["Backspace", "Delete"]}
        defaultEdgeOptions={defaultEdgeOptions}
        proOptions={{ hideAttribution: true }}
        snapToGrid
        snapGrid={[15, 15]}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="#cbd5e1"
        />
        <Controls
          className="!bg-white !border-gray-200 !rounded-xl !shadow-md"
          showInteractive={false}
        />
        <MiniMap
          className="!bg-white !border-gray-200 !rounded-xl !shadow-md"
          nodeColor="#7c3aed"
          maskColor="rgba(248, 250, 252, 0.8)"
          pannable
          zoomable
        />
      </ReactFlow>
    </div>
  );
}

export function WorkflowCanvas() {
  return <WorkflowCanvasInner />;
}
