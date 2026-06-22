import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function POST(req: NextRequest) {
  const { description } = await req.json();

  if (!description || description.length < 5) {
    return NextResponse.json({ error: "Description too short" }, { status: 400 });
  }

  const response = await client.messages.create({
    model: "claude-haiku-4-5",
    max_tokens: 256,
    messages: [
      {
        role: "user",
        content: `You are a Delhi government complaint classifier. Given a citizen's complaint, respond with ONLY a JSON object (no markdown, no explanation) with these fields:

- "category": one of: electricity, water, roads, sanitation, law_enforcement, public_transport, healthcare, building_construction
- "severity": one of: low, medium, high, critical
- "reason": one short sentence explaining why you chose this category and severity

Complaint: "${description}"`,
      },
    ],
  });

  try {
    const text = response.content[0].type === "text" ? response.content[0].text : "";
    const cleaned = text.replace(/```json\n?|\n?```/g, "").trim();
    const result = JSON.parse(cleaned);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({
      category: "sanitation",
      severity: "medium",
      reason: "Could not auto-classify — defaulting",
    });
  }
}
