/**
 * Node execution engine.
 * Each node type gets its own handler that receives the node data + resolved inputs
 * from upstream connections and returns an output string.
 */

interface FlowNode {
  id: string;
  type: string;
  data: Record<string, any>;
}

type NodeHandler = (
  node: FlowNode,
  inputs: Record<string, string>
) => Promise<string>;

// ── Text Node ──────────────────────────────────────────────
// Simply outputs the text value from the node data.
const handleTextNode: NodeHandler = async (node) => {
  const text = node.data?.text ?? "";
  if (!text) throw new Error("Text node has no text content");
  return text;
};

// ── Upload Image Node ──────────────────────────────────────
// Outputs the uploaded image URL.
const handleUploadImageNode: NodeHandler = async (node) => {
  const url = node.data?.imageUrl ?? "";
  if (!url) throw new Error("No image uploaded");
  return url;
};

// ── Upload Video Node ──────────────────────────────────────
// Outputs the uploaded video URL.
const handleUploadVideoNode: NodeHandler = async (node) => {
  const url = node.data?.videoUrl ?? "";
  if (!url) throw new Error("No video uploaded");
  return url;
};

// ── LLM Node ───────────────────────────────────────────────
// Calls the Gemini API with the configured model / prompts.
const handleLLMNode: NodeHandler = async (node, inputs) => {
  const apiKey = process.env.GOOGLE_AI_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GOOGLE_AI_API_KEY is not configured");

  let model = node.data?.model || "gemini-2.5-flash";
  if (model.includes("gemini-1.5-pro")) model = "gemini-2.5-pro";
  if (model.includes("gemini-1.5-flash")) model = "gemini-2.5-flash";
  const systemPrompt =
    inputs["system_prompt"] || node.data?.systemPrompt || "";
  const userMessage =
    inputs["user_message"] || node.data?.userMessage || "";

  if (!userMessage && !systemPrompt) {
    throw new Error("LLM node has no prompt or message");
  }

  // Build the contents array
  const parts: any[] = [];
  if (userMessage) parts.push({ text: userMessage });

  // If there are connected images, include them
  const imageUrl = inputs["images"];
  if (imageUrl && imageUrl.startsWith("http")) {
    try {
      const imgRes = await fetch(imageUrl);
      if (!imgRes.ok) throw new Error(`Failed to fetch image: ${imgRes.statusText}`);
      const arrayBuffer = await imgRes.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const base64Data = buffer.toString("base64");
      
      parts.push({
        inline_data: {
          mime_type: imgRes.headers.get("content-type") || "image/jpeg",
          data: base64Data,
        },
      });
    } catch (err) {
      console.error("Image processing error:", err);
      parts.push({ text: `[Image at ${imageUrl} failed to process]` });
    }
  }

  const requestBody: any = {
    contents: [{ role: "user", parts }],
  };

  if (systemPrompt) {
    requestBody.systemInstruction = { parts: [{ text: systemPrompt }] };
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(requestBody),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const text =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  if (!text) throw new Error("Gemini returned empty response");
  return text;
};

// ── Crop Image Node ────────────────────────────────────────
// Placeholder – real implementation would call FFmpeg via Trigger.dev
const handleCropImageNode: NodeHandler = async (node, inputs) => {
  const imageUrl = inputs["image_url"] || node.data?.imageUrl || "";
  if (!imageUrl) throw new Error("No image to crop");

  // Return the image URL as-is for now (real crop requires server-side processing)
  return imageUrl;
};

// ── Extract Frame Node ─────────────────────────────────────
// Placeholder – real implementation would call FFmpeg via Trigger.dev
const handleExtractFrameNode: NodeHandler = async (node, inputs) => {
  const videoUrl = inputs["video_url"] || node.data?.videoUrl || "";
  if (!videoUrl) throw new Error("No video to extract frame from");

  // Return the video URL as-is for now (real extraction requires server-side processing)
  return videoUrl;
};

// ── Handler registry ───────────────────────────────────────
const handlers: Record<string, NodeHandler> = {
  textNode: handleTextNode,
  uploadImageNode: handleUploadImageNode,
  uploadVideoNode: handleUploadVideoNode,
  llmNode: handleLLMNode,
  cropImageNode: handleCropImageNode,
  extractFrameNode: handleExtractFrameNode,
};

/**
 * Execute a single node given its data and resolved upstream inputs.
 */
export async function executeNode(
  node: FlowNode,
  inputs: Record<string, string>
): Promise<string> {
  const handler = handlers[node.type];
  if (!handler) {
    throw new Error(`No execution handler for node type: ${node.type}`);
  }
  return handler(node, inputs);
}
