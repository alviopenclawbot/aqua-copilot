"use client";

import { useEffect, useRef, useState } from "react";
import { CopilotChat } from "@copilotkit/react-ui";
import { useCopilotChat } from "@copilotkit/react-core/v2";
import { Sparkles, Menu } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { GenerativeUIRegistry } from "@/components/renderers/GenerativeUIRegistry";
import { BACKEND_URL } from "@/lib/config";

/**
 * Custom chat adapter that bridges CopilotKit's <CopilotChat> UI to our
 * FastAPI Deep Agents backend.
 *
 * The trick: CopilotKit expects an "agent runtime" at runtimeUrl, but our
 * agent is a Deep Agents Python service on a separate server. We provide
 * a thin Next.js route at /api/copilotkit that proxies to the FastAPI backend.
 */
export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden">
      <GenerativeUIRegistry />

      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm md:hidden"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white md:relative md:translate-x-0"
            >
              <div className="flex items-center gap-2 border-b border-slate-200 p-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 via-cyan-500 to-emerald-500 shadow-sm">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
                <div className="flex-1">
                  <h1 className="text-sm font-semibold text-slate-900">
                    Aqua Copilot
                  </h1>
                  <p className="text-[10px] text-slate-500">Deep Agents × Ollama</p>
                </div>
              </div>
              <div className="p-3">
                <button
                  onClick={() => {
                    try {
                      Object.keys(localStorage)
                        .filter((k) => k.startsWith("copilotkit-"))
                        .forEach((k) => localStorage.removeItem(k));
                    } catch {}
                    window.location.reload();
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm font-medium text-slate-700 shadow-sm transition-all hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
                >
                  + New conversation
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-3 pb-3">
                <p className="px-1 py-4 text-center text-xs text-slate-400">
                  Powered by LangChain Deep Agents,
                  <br />
                  Ollama Cloud, and Microsoft Fabric.
                </p>
              </div>
              <div className="border-t border-slate-200 p-3 text-center text-[10px] text-slate-400">
                Built with CopilotKit · Vercel
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <header className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white/80 px-3 py-3 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-sky-500" />
            <h2 className="text-sm font-semibold text-slate-900">
              Aqua Copilot
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <span className="text-xs text-slate-500">Deep Agents · Ollama</span>
        </div>
      </header>

      <div className="flex-1 overflow-hidden">
        <CopilotChat
          className="h-full"
          labels={{
            title: "Aqua Copilot",
            chatInputPlaceholder: "Ask about a fish pen, FCR, mortality, or harvest planning…",
          }}
          suggestions={[
            { title: "Check pen status", message: "Look up the data for PEN-A1 and tell me if there are any concerns." },
            { title: "Harvest plan", message: "Compare PEN-A1 and PEN-A2. Which one is closer to harvest size?" },
            { title: "Feed advice", message: "PEN-B1 has poor FCR. What should I do?" },
            { title: "Mortality check", message: "What's the highest-mortality pen and what action should I take?" },
          ]}
        />
      </div>
    </div>
  );
}
