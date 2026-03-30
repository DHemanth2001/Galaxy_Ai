export { TextNode } from "./TextNode";
export { UploadImageNode } from "./UploadImageNode";
export { UploadVideoNode } from "./UploadVideoNode";
export { LLMNode } from "./LLMNode";
export { CropImageNode } from "./CropImageNode";
export { ExtractFrameNode } from "./ExtractFrameNode";

import { TextNode } from "./TextNode";
import { UploadImageNode } from "./UploadImageNode";
import { UploadVideoNode } from "./UploadVideoNode";
import { LLMNode } from "./LLMNode";
import { CropImageNode } from "./CropImageNode";
import { ExtractFrameNode } from "./ExtractFrameNode";

export const nodeTypes = {
  textNode: TextNode,
  uploadImageNode: UploadImageNode,
  uploadVideoNode: UploadVideoNode,
  llmNode: LLMNode,
  cropImageNode: CropImageNode,
  extractFrameNode: ExtractFrameNode,
};
