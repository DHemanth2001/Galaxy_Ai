import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const runs = await prisma.workflowRun.findMany({
    where: { workflowId: id, userId },
    orderBy: { startedAt: "desc" },
    take: 50,
    include: {
      nodeRuns: {
        orderBy: { startedAt: "asc" },
      },
    },
  });

  return NextResponse.json(runs);
}
