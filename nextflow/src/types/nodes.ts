import { NodeTypeDefinition } from "./workflow";

export const NODE_DEFINITIONS: Record<string, NodeTypeDefinition> = {
  textNode: {
    type: "textNode",
    label: "Text",
    icon: "Type",
    inputs: [],
    outputs: [{ id: "text_output", type: "text", label: "Text Output" }],
  },
  uploadImageNode: {
    type: "uploadImageNode",
    label: "Upload Image",
    icon: "ImagePlus",
    inputs: [],
    outputs: [{ id: "image_output", type: "image", label: "Image URL" }],
  },
  uploadVideoNode: {
    type: "uploadVideoNode",
    label: "Upload Video",
    icon: "VideoIcon",
    inputs: [],
    outputs: [{ id: "video_output", type: "video", label: "Video URL" }],
  },
  llmNode: {
    type: "llmNode",
    label: "Run Any LLM",
    icon: "Brain",
    inputs: [
      { id: "system_prompt", type: "text", label: "System Prompt" },
      { id: "user_message", type: "text", label: "User Message" },
      { id: "images", type: "image", label: "Images" },
    ],
    outputs: [{ id: "output", type: "text", label: "Output" }],
  },
  cropImageNode: {
    type: "cropImageNode",
    label: "Crop Image",
    icon: "Crop",
    inputs: [
      { id: "image_url", type: "image", label: "Image URL" },
      { id: "x_percent", type: "text", label: "X %" },
      { id: "y_percent", type: "text", label: "Y %" },
      { id: "width_percent", type: "text", label: "Width %" },
      { id: "height_percent", type: "text", label: "Height %" },
    ],
    outputs: [{ id: "output", type: "image", label: "Cropped Image" }],
  },
  extractFrameNode: {
    type: "extractFrameNode",
    label: "Extract Frame",
    icon: "Film",
    inputs: [
      { id: "video_url", type: "video", label: "Video URL" },
      { id: "timestamp", type: "text", label: "Timestamp" },
    ],
    outputs: [{ id: "output", type: "image", label: "Frame Image" }],
  },
};

// Connection validation: which output types can connect to which input types
export const VALID_CONNECTIONS: Record<string, string[]> = {
  text: ["text"],
  image: ["image"],
  video: ["video"],
};

export function isValidConnection(
  sourceHandleType: string,
  targetHandleType: string
): boolean {
  return VALID_CONNECTIONS[sourceHandleType]?.includes(targetHandleType) ?? false;
}
