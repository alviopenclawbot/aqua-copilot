# Project: Deep Agents + CopilotKit + Ollama Cloud on Vercel

**Started:** 2026-06-14
**Goal:** Real test — full agent harness with sub-agents, memory, context management, tools, generative UI, deployed to Vercel.

## Stack

| Layer | Tech |
|-------|------|
| Agent harness | **Deep Agents** (LangChain's opinionated harness) |
| LLM | **Ollama Cloud `minimax-m3:cloud`** via OpenAI-compatible API |
| Frontend | **Next.js 16** + **CopilotKit** for generative UI |
| Backend | **FastAPI** (Python) wrapping the Deep Agent |
| Memory | Deep Agents' persistent memory + checkpointer |
| Deploy | **Vercel** for frontend, **Fly.io / Railway** for backend |
| Tools | Weather (Open-Meteo), Search (Tavily), Custom PBIR-style tools |

## Phase 1 — Build

- [x] Scaffold Next.js + Tailwind 4 + CopilotKit (use copilotkit-vercel-demo as reference)
- [x] Build FastAPI backend with Deep Agent
- [x] Wire Ollama Cloud via OpenAI-compatible endpoint
- [x] Add custom tools: get_weather, get_time, get_aquaculture_data (mock)
- [x] Add sub-agent for "research" task delegation
- [x] Add persistent memory (SQLite checkpointer)
- [x] CopilotKit generative UI tools (show_chart, show_weather, show_image)

## Phase 2 — Deploy

- [x] Deploy Next.js to Vercel
- [x] Deploy FastAPI to Fly.io (or similar)
- [x] Wire CORS between them
- [x] Test end-to-end with Playwright

## Key Files

- `backend/main.py` — FastAPI + Deep Agent
- `backend/agent.py` — agent definition with sub-agents, tools, memory
- `frontend/src/app/page.tsx` — CopilotKit UI
- `frontend/src/components/renderers/` — generative UI renderers
- `vercel.json` — Vercel config
- `Dockerfile` — for backend deploy

## Lessons

(filled in as we go)
