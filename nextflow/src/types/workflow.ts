import { Node, Edge } from "reactflow";

// Node data types
export type NodeStatus = "idle" | "running" | "success" | "error";

export interface BaseNodeData {
  label: string;
  status: NodeStatus;
  output?: string;
  error?: string;
}

export interface TextNodeData extends BaseNodeData {
  text: string;
}

export interface UploadImageNodeData extends BaseNodeData {
  imageUrl?: string;
  fileName?: string;
}

export interface UploadVideoNodeData extends BaseNodeData {
  videoUrl?: string;
  fileName?: string;
}

export interface LLMNodeData extends BaseNodeData {
  model: string;
  systemPrompt: string;
  userMessage: string;
  images: string[];
  result?: string;
}

export interface CropImageNodeData extends BaseNodeData {
  imageUrl: string;
  xPercent: number;
  yPercent: number;
  widthPercent: number;
  heightPercent: number;
}

export interface ExtractFrameNodeData extends BaseNodeData {
  videoUrl: string;
  timestamp: string;
}

export type CustomNodeData =
  | TextNodeData
  | UploadImageNodeData
  | UploadVideoNodeData
  | LLMNodeData
  | CropImageNodeData
  | ExtractFrameNodeData;

export type CustomNode = Node<CustomNodeData>;

// Handle types for type-safe connections
export type HandleType = "text" | "image" | "video";

export interface HandleDefinition {
  id: string;
  type: HandleType;
  label: string;
}

export interface NodeTypeDefinition {
  type: string;
  label: string;
  icon: string;
  inputs: HandleDefinition[];
  outputs: HandleDefinition[];
}

// Workflow types
export interface WorkflowData {
  nodes: CustomNode[];
  edges: Edge[];
  viewport: { x: number; y: number; zoom: number };
}

export interface WorkflowExport {
  name: string;
  version: string;
  data: WorkflowData;
  exportedAt: string;
}

// Execution types
export interface ExecutionRequest {
  workflowId: string;
  nodeIds?: string[]; // if empty, run all
}

export interface NodeExecutionResult {
  nodeId: string;
  status: "success" | "error";
  output?: string;
  error?: string;
  duration: number;
}
