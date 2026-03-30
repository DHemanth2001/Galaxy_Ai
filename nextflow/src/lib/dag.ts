import { Edge } from "reactflow";

interface AdjacencyList {
  [key: string]: string[];
}

export function buildAdjacencyList(edges: Edge[]): AdjacencyList {
  const adj: AdjacencyList = {};
  for (const edge of edges) {
    if (!adj[edge.source]) adj[edge.source] = [];
    adj[edge.source].push(edge.target);
  }
  return adj;
}

export function hasCycle(nodeIds: string[], edges: Edge[]): boolean {
  const adj = buildAdjacencyList(edges);
  const visited = new Set<string>();
  const recStack = new Set<string>();

  function dfs(node: string): boolean {
    visited.add(node);
    recStack.add(node);
    for (const neighbor of adj[node] || []) {
      if (!visited.has(neighbor)) {
        if (dfs(neighbor)) return true;
      } else if (recStack.has(neighbor)) {
        return true;
      }
    }
    recStack.delete(node);
    return false;
  }

  for (const nodeId of nodeIds) {
    if (!visited.has(nodeId)) {
      if (dfs(nodeId)) return true;
    }
  }
  return false;
}

export function topologicalSort(nodeIds: string[], edges: Edge[]): string[][] {
  // Returns array of "levels" - nodes at each level can run in parallel
  const inDegree: Record<string, number> = {};
  const adj = buildAdjacencyList(edges);

  for (const id of nodeIds) {
    inDegree[id] = 0;
  }
  for (const edge of edges) {
    if (inDegree[edge.target] !== undefined) {
      inDegree[edge.target]++;
    }
  }

  const levels: string[][] = [];
  const remaining = new Set(nodeIds);

  while (remaining.size > 0) {
    const level: string[] = [];
    for (const id of remaining) {
      if (inDegree[id] === 0) {
        level.push(id);
      }
    }

    if (level.length === 0) break; // cycle detected

    for (const id of level) {
      remaining.delete(id);
      for (const neighbor of adj[id] || []) {
        inDegree[neighbor]--;
      }
    }
    levels.push(level);
  }

  return levels;
}

export function getUpstreamNodes(nodeId: string, edges: Edge[]): string[] {
  const upstream: string[] = [];
  const visited = new Set<string>();

  function findUpstream(current: string) {
    for (const edge of edges) {
      if (edge.target === current && !visited.has(edge.source)) {
        visited.add(edge.source);
        upstream.push(edge.source);
        findUpstream(edge.source);
      }
    }
  }

  findUpstream(nodeId);
  return upstream;
}

export function getDirectUpstream(nodeId: string, edges: Edge[]): string[] {
  return edges.filter((e) => e.target === nodeId).map((e) => e.source);
}
