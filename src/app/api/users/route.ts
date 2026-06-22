import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const role = searchParams.get("role");
  const departmentId = searchParams.get("departmentId");
  const userId = searchParams.get("userId");

  const filter: Record<string, string> = {};
  if (role) filter.role = role;
  if (departmentId) filter.departmentId = departmentId;
  if (userId) filter.userId = userId;

  const users = await User.find(filter).select("-password").lean();
  return NextResponse.json(users);
}
