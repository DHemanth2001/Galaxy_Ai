import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { topologicalSort, getDirectUpstream } from "@/lib/dag";
import { executeNode } from "./execute-node";

const executeSchema = z.object({
  workflowId: z.string(),
  nodeIds: z.array(z.string()).optional(),
});

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = executeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const workflow = await prisma.workflow.findFirst({
    where: { id: parsed.data.workflowId, userId },
  });

  if (!workflow) {
    return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
  }

  const workflowData = workflow.data as any;
  const allNodes = workflowData.nodes || [];
  const allEdges = workflowData.edges || [];

  // Determine scope
  const targetNodeIds = parsed.data.nodeIds || allNodes.map((n: any) => n.id);
  const scope = !parsed.data.nodeIds
    ? "FULL"
    : parsed.data.nodeIds.length === 1
    ? "SINGLE"
    : "PARTIAL";

  // Create workflow run record
  const runStartTime = Date.now();
  const run = await prisma.workflowRun.create({
    data: {
      workflowId: workflow.id,
      userId,
      status: "RUNNING",
      scope: scope as any,
    },
  });

  // Get execution order (topological sort with parallel levels)
  const executionLevels = topologicalSort(targetNodeIds, allEdges);

  // Create node run records
  const nodeRunMap: Record<string, string> = {}; // nodeId -> nodeRunId
  for (const level of executionLevels) {
    for (const nodeId of level) {
      const node = allNodes.find((n: any) => n.id === nodeId);
      if (node) {
        const nodeRun = await prisma.nodeRun.create({
          data: {
            workflowRunId: run.id,
            nodeId,
            nodeType: node.type || "unknown",
            status: "RUNNING",
          },
        });
        nodeRunMap[nodeId] = nodeRun.id;
      }
    }
  }

  // Execute nodes level by level
  // outputs tracks each node's result so downstream nodes can use them
  const outputs: Record<string, string> = {};
  let runFailed = false;

  for (const level of executionLevels) {
    // Nodes within the same level can run in parallel
    const results = await Promise.allSettled(
      level.map(async (nodeId) => {
        const node = allNodes.find((n: any) => n.id === nodeId);
        if (!node) return;

        const nodeRunId = nodeRunMap[nodeId];
        const nodeStart = Date.now();

        try {
          // Gather inputs from upstream connections
          const inputs: Record<string, string> = {};
          const incomingEdges = allEdges.filter((e: any) => e.target === nodeId);
          for (const edge of incomingEdges) {
            const sourceOutput = outputs[edge.source];
            if (sourceOutput !== undefined) {
              inputs[edge.targetHandle || "input"] = sourceOutput;
            }
          }

          // Execute the node
          const output = await executeNode(node, inputs);
          outputs[nodeId] = output;

          // Update node run record as SUCCESS
          await prisma.nodeRun.update({
            where: { id: nodeRunId },
            data: {
              status: "SUCCESS",
              output,
              duration: Date.now() - nodeStart,
              completedAt: new Date(),
            },
          });
        } catch (err: any) {
          runFailed = true;
          const errorMsg = err?.message || "Unknown error";

          try {
            await prisma.nodeRun.update({
              where: { id: nodeRunId },
              data: {
                status: "FAILED",
                error: errorMsg,
                duration: Date.now() - nodeStart,
                completedAt: new Date(),
              },
            });
          } catch (dbErr) {
            console.error(`Failed to update nodeRun ${nodeRunId}:`, dbErr);
          }
        }
      })
    );
  }

  // Update the overall workflow run status
  try {
    await prisma.workflowRun.update({
      where: { id: run.id },
      data: {
        status: runFailed ? "FAILED" : "SUCCESS",
        duration: Date.now() - runStartTime,
        completedAt: new Date(),
      },
    });
  } catch (dbErr) {
    console.error("Failed to update workflow run status:", dbErr);
  }

  // Fetch the completed run with node results
  const completedRun = await prisma.workflowRun.findUnique({
    where: { id: run.id },
    include: { nodeRuns: { orderBy: { startedAt: "asc" } } },
  });

  return NextResponse.json(completedRun || { id: run.id, nodeRuns: [] });
}
