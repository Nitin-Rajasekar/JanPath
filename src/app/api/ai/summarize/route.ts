import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { connectDB } from "@/lib/db";
import Complaint from "@/models/Complaint";

const client = new Anthropic();

export async function POST(req: NextRequest) {
  const { category, district } = await req.json();

  if (!category || !district) {
    return NextResponse.json({ error: "category and district required" }, { status: 400 });
  }

  await connectDB();
  const complaints = await Complaint.find({ category, district }).lean();

  if (complaints.length === 0) {
    return NextResponse.json({ summary: "No complaints found for this cluster.", recommendation: "" });
  }

  const complaintTexts = complaints
    .slice(0, 15)
    .map((c, i) => `${i + 1}. [${c.severity}] ${c.title}: ${c.description}`)
    .join("\n");

  const response = await client.messages.create({
    model: "claude-haiku-4-5",
    max_tokens: 512,
    messages: [
      {
        role: "user",
        content: `You are a Delhi government analyst preparing a brief for the Chief Minister's office.

Given these ${complaints.length} citizen complaints from ${district} district (category: ${category}), respond with ONLY a JSON object (no markdown, no explanation) with two fields:

- "summary": 2-3 sentence overview of the situation — what's happening, where, who is affected. Be specific.
- "recommendation": 1-2 sentence specific action the CM should take — which team to deploy, what to prioritize, who to coordinate with. Be direct and actionable.

Complaints:
${complaintTexts}`,
      },
    ],
  });

  try {
    const text = response.content[0].type === "text" ? response.content[0].text : "";
    const cleaned = text.replace(/```json\n?|\n?```/g, "").trim();
    const result = JSON.parse(cleaned);
    return NextResponse.json({
      summary: result.summary || "",
      recommendation: result.recommendation || "",
      complaintCount: complaints.length,
    });
  } catch {
    const text = response.content[0].type === "text" ? response.content[0].text : "";
    return NextResponse.json({ summary: text, recommendation: "", complaintCount: complaints.length });
  }
}
