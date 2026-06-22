import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Resolution from "@/models/Resolution";

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const complaintId = searchParams.get("complaintId");

  const filter: Record<string, string> = {};
  if (complaintId) filter.complaintId = complaintId;

  const resolutions = await Resolution.find(filter).sort({ createdAt: -1 }).lean();
  return NextResponse.json(resolutions);
}
