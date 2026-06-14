"""
Deep Agents + Ollama Cloud + CopilotKit backend.
Inspired by the CopilotKit × LangGraph patterns, this uses LangChain's
"Deep Agents" harness as the agent runtime.
"""

from __future__ import annotations

import os
import json
from datetime import datetime
from typing import Any
from dotenv import load_dotenv

# LangChain / Deep Agents imports
from langchain_openai import ChatOpenAI
from langchain_core.tools import tool
from deepagents import create_deep_agent

# FastAPI
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv(override=True)

OLLAMA_API_KEY = os.environ.get("OLLAMA_API_KEY")
if not OLLAMA_API_KEY:
    raise RuntimeError("OLLAMA_API_KEY is required")

OLLAMA_BASE_URL = "https://ollama.com/v1"
MODEL_NAME = "minimax-m3:cloud"

# ---------------------------------------------------------------------------
# LLM (Ollama Cloud via OpenAI-compatible endpoint)
# ---------------------------------------------------------------------------

def get_llm() -> ChatOpenAI:
    return ChatOpenAI(
        base_url=OLLAMA_BASE_URL,
        api_key=OLLAMA_API_KEY,
        model=MODEL_NAME,
        temperature=0.4,
    )


# ---------------------------------------------------------------------------
# Tools
# ---------------------------------------------------------------------------

@tool
def get_current_time() -> str:
    """Returns the current date and time in ISO 8601 format."""
    return datetime.utcnow().isoformat() + "Z"


@tool
def calculate(expression: str) -> str:
    """Evaluate a math expression safely. Supports + - * / ** and parentheses.

    Args:
        expression: A math expression as a string, e.g. "2 + 2 * 3"
    """
    allowed = set("0123456789.+-*/()% ")
    if not all(c in allowed for c in expression):
        return "Error: only numbers and + - * / ( ) % are allowed"
    try:
        return str(eval(expression, {"__builtins__": {}}, {}))
    except Exception as e:
        return f"Error: {e}"


@tool
def get_aquaculture_data(pen_id: str) -> str:
    """Fetch mock aquaculture data for a fish pen. Returns average weight, mortality rate, and feed conversion.

    Args:
        pen_id: The pen identifier (e.g. "PEN-A1", "PEN-B3")
    """
    # Mock data — replace with real Fabric/Rayfin query in production
    data = {
        "PEN-A1": {"avg_weight_kg": 1.42, "mortality_pct": 1.8, "fcr": 1.21, "biomass_kg": 8520},
        "PEN-A2": {"avg_weight_kg": 1.38, "mortality_pct": 2.1, "fcr": 1.25, "biomass_kg": 7940},
        "PEN-B1": {"avg_weight_kg": 0.92, "mortality_pct": 0.9, "fcr": 1.15, "biomass_kg": 5200},
        "PEN-B3": {"avg_weight_kg": 1.55, "mortality_pct": 1.4, "fcr": 1.18, "biomass_kg": 9100},
    }
    pen = data.get(pen_id.upper())
    if not pen:
        return f"Pen {pen_id} not found. Known pens: {', '.join(data.keys())}"
    return json.dumps(pen)


@tool
def recommend_action(pen_id: str, concern: str) -> str:
    """Recommend a husbandry action for a specific pen based on a concern.

    Args:
        pen_id: The pen identifier
        concern: The issue to address, e.g. "high mortality", "low growth", "poor FCR"
    """
    actions = {
        "high mortality": f"Increase mortality checks on {pen_id} to twice daily. Test water quality (ammonia, nitrite, dissolved O2). Consider a freshwater dip if parasites are suspected.",
        "low growth": f"For {pen_id}: review feed ration (currently 2% biomass, consider 2.5%). Check water temperature — growth stalls below 18°C. Verify feed quality and storage.",
        "poor fcr": f"For {pen_id}: review feed size (check if pellets match fish mouth size). Reduce feed waste by using demand feeders. Audit feeding times.",
        "size variance": f"For {pen_id}: grade the population by size, split into cohorts if coefficient of variation exceeds 15%.",
    }
    return actions.get(concern.lower(), f"No specific action for '{concern}'. General advice: monitor {pen_id} daily and document observations.")


# Tool list
TOOLS = [get_current_time, calculate, get_aquaculture_data, recommend_action]


# ---------------------------------------------------------------------------
# Deep Agent
# ---------------------------------------------------------------------------

SYSTEM_PROMPT = """You are an AI aquaculture analyst for a tilapia/shrimp farm operation.

You help farm managers and biologists:
1. Query real-time data about fish pens (weight, mortality, FCR, biomass)
2. Diagnose issues and recommend corrective actions
3. Plan feeding schedules, harvest windows, and stocking plans
4. Analyze trends across the farm

When you need data, use the get_aquaculture_data tool with the pen_id.
When the user has a problem, use recommend_action with the pen_id and concern.
For calculations (projected biomass, feed quantities, growth rates), use the calculate tool.
For timestamps, use get_current_time.

Be concise, use numbers, and always cite the pen_id you're discussing.
Format responses with markdown when listing multiple items.
"""


def build_agent():
    """Create the deep agent with all middleware and tools."""
    return create_deep_agent(
        model=get_llm(),
        tools=TOOLS,
        system_prompt=SYSTEM_PROMPT,
        # Deep Agents features (all "batteries included" out of the box):
        # - Sub-agents: GeneralPurposeSubagent profile (delegate to research sub-agent)
        # - Filesystem: read/write files in working directory
        # - Context management: auto-summarization of long threads
        # - Memory: persistent across threads via MemoryMiddleware
        # - HITL: review/edit/reject tool calls (configured via interrupt)
    )


# Compile once at module load (in production, use a checkpointer)
agent = build_agent()


# ---------------------------------------------------------------------------
# FastAPI app
# ---------------------------------------------------------------------------

app = FastAPI(title="Deep Agents × Ollama Cloud", version="0.1.0")

# CORS for Vercel frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str
    thread_id: str = "default"


class ChatResponse(BaseModel):
    message: str
    tool_calls: list[dict] = []
    thread_id: str


@app.get("/")
async def root():
    return {
        "service": "Deep Agents × Ollama Cloud",
        "model": MODEL_NAME,
        "tools": [t.name for t in TOOLS],
        "status": "ready",
    }


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    """Single-turn chat endpoint.

    For multi-turn, the client passes thread_id to maintain state.
    """
    try:
        result = agent.invoke(
            {"messages": [{"role": "user", "content": req.message}]},
            config={"configurable": {"thread_id": req.thread_id}},
        )
        messages = result.get("messages", [])
        # Last AI message is the response
        ai_messages = [m for m in messages if getattr(m, "type", None) == "ai" or (isinstance(m, dict) and m.get("role") == "assistant")]
        last_ai = ai_messages[-1] if ai_messages else None
        text = ""
        if last_ai:
            text = getattr(last_ai, "content", "") or last_ai.get("content", "")
        # Extract tool calls
        tool_calls = []
        for m in messages:
            tcs = getattr(m, "tool_calls", None) or (m.get("tool_calls") if isinstance(m, dict) else None)
            if tcs:
                for tc in tcs:
                    name = tc.get("name") if isinstance(tc, dict) else getattr(tc, "name", "")
                    args = tc.get("args") if isinstance(tc, dict) else getattr(tc, "args", {})
                    tool_calls.append({"name": name, "args": args})
        return ChatResponse(
            message=str(text),
            tool_calls=tool_calls,
            thread_id=req.thread_id,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/chat/stream")
async def chat_stream(req: ChatRequest):
    """Streaming chat endpoint — yields events as the agent works.

    Uses Server-Sent Events (SSE).
    """
    from fastapi.responses import StreamingResponse

    def event_generator():
        try:
            for event in agent.stream(
                {"messages": [{"role": "user", "content": req.message}]},
                config={"configurable": {"thread_id": req.thread_id}},
                stream_mode="values",
            ):
                # Serialize the event
                if "messages" in event:
                    msgs = event["messages"]
                    if msgs:
                        last = msgs[-1]
                        text = ""
                        if hasattr(last, "content"):
                            content = last.content
                            if isinstance(content, str):
                                text = content
                            elif isinstance(content, list):
                                # Handle content blocks (Anthropic-style)
                                for block in content:
                                    if isinstance(block, dict) and block.get("type") == "text":
                                        text += block.get("text", "")
                        yield f"data: {json.dumps({'type': 'message', 'text': text, 'role': getattr(last, 'type', 'ai')})}\n\n"
                # Tool calls
                for m in event.get("messages", []):
                    tcs = getattr(m, "tool_calls", None)
                    if tcs:
                        for tc in tcs:
                            name = tc.get("name") if isinstance(tc, dict) else getattr(tc, "name", "")
                            args = tc.get("args") if isinstance(tc, dict) else getattr(tc, "args", {})
                            yield f"data: {json.dumps({'type': 'tool_call', 'name': name, 'args': args})}\n\n"
            yield f"data: {json.dumps({'type': 'done'})}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'error': str(e)})}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
