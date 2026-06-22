import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import AuditLog from "@/models/AuditLog";

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const entityId = searchParams.get("entityId");

  const filter: Record<string, string> = {};
  if (entityId) filter.entityId = entityId;

  const logs = await AuditLog.find(filter).sort({ createdAt: -1 }).limit(50).lean();
  return NextResponse.json(logs);
}
