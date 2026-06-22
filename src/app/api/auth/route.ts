import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export async function POST(req: NextRequest) {
  await connectDB();
  const { email, password } = await req.json();

  const user = await User.findOne({ email, password }).lean();
  if (!user) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

  return NextResponse.json({
    id: user.userId,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    departmentId: user.departmentId,
    district: user.district,
    avatar: user.avatar,
  });
}
