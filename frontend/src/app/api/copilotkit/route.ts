/**
 * CopilotKit API route — bridges the CopilotKit runtime client to our
 * Deep Agents FastAPI backend.
 *
 * The frontend CopilotChat component POSTs to /api/copilotkit. We forward
 * the request to the FastAPI server, which runs the Deep Agent.
 */
import { NextRequest } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8000";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const url = `${BACKEND_URL}/chat`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: extractUserMessage(body),
      thread_id: body.threadId || "default",
    }),
  });

  if (!response.ok) {
    return new Response(`Backend error: ${response.statusText}`, {
      status: response.status,
    });
  }

  const data = await response.json();

  // Transform Deep Agents response into CopilotKit's expected format
  // CopilotKit expects an AG-UI streaming response
  return new Response(JSON.stringify(data), {
    headers: { "Content-Type": "application/json" },
  });
}

function extractUserMessage(body: any): string {
  // CopilotKit sends a complex payload; extract the user's text
  if (typeof body === "string") return body;
  if (body.message) return body.message;
  if (body.messages) {
    const lastUser = [...body.messages].reverse().find((m: any) => m.role === "user");
    if (lastUser) return lastUser.content;
  }
  return JSON.stringify(body);
}
