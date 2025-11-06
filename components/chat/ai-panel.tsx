"use client";

import { FormEvent, useMemo, useState } from "react";
import { useProjectStore } from "@/lib/stores/project-store";
import { useAIStore } from "@/lib/stores/ai-store";
import type { AIMessage } from "@/lib/types";
import { nanoid } from "nanoid";
import { PaperAirplaneIcon, SparklesIcon } from "@heroicons/react/24/solid";
import { ArrowPathIcon } from "@heroicons/react/24/outline";

const intents = [
  { id: "generate", label: "Generate", description: "Create new sections" },
  { id: "fix", label: "Fix", description: "Resolve issues" },
  { id: "explain", label: "Explain", description: "Describe the code" },
  { id: "refactor", label: "Refactor", description: "Improve structure" }
] as const;

export const AIPanel = () => {
  const projects = useProjectStore((state) => state.projects);
  const activeProjectId = useProjectStore((state) => state.activeProjectId) ?? projects[0]?.id;
  const activeProject = useMemo(
    () => projects.find((project) => project.id === activeProjectId) ?? projects[0],
    [projects, activeProjectId]
  );
  const updateCode = useProjectStore((state) => state.updateCode);
  const { threads, appendMessage, resetThread } = useAIStore();
  const [intent, setIntent] = useState<(typeof intents)[number]["id"]>("generate");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  if (!activeProject) return null;

  const messages = threads[activeProject.id] ?? [];

  const send = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!input.trim()) return;
    const prompt = input.trim();
    setInput("");
    const userMessage: AIMessage = {
      id: nanoid(10),
      role: "user",
      content: prompt,
      createdAt: Date.now(),
      intent
    };
    appendMessage(activeProject.id, userMessage);
    setLoading(true);
    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          intent,
          code: activeProject.code,
          vibe: activeProject.vibe
        })
      });
      if (!response.ok) throw new Error("Failed to reach AI service");
      const payload = await response.json();
      const message: AIMessage = {
        id: nanoid(10),
        role: "assistant",
        content: payload.message,
        createdAt: Date.now(),
        intent
      };
      appendMessage(activeProject.id, message);
      if (payload.suggestedCode) {
        updateCode(activeProject.id, payload.suggestedCode);
      }
    } catch (error) {
      const message: AIMessage = {
        id: nanoid(10),
        role: "assistant",
        content:
          error instanceof Error
            ? `⚠️ ${error.message}. Please try again or adjust your prompt.`
            : "Unexpected error occurred.",
        createdAt: Date.now()
      };
      appendMessage(activeProject.id, message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-black/40">
      <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-white/50">Vibe Co-Creator</p>
          <h2 className="text-base font-semibold text-white">AI Design Ritual</h2>
        </div>
        <button
          onClick={() => resetThread(activeProject.id)}
          className="flex items-center gap-1 rounded-full border border-white/10 px-3 py-1 text-xs text-white/60 transition hover:border-white/30 hover:text-white"
        >
          <ArrowPathIcon className="h-4 w-4" /> Reset
        </button>
      </header>

      <div className="flex gap-2 border-b border-white/10 px-4 py-3 text-xs text-white/70">
        {intents.map((option) => (
          <button
            key={option.id}
            className={`flex flex-1 flex-col rounded-xl border px-3 py-2 transition ${
              intent === option.id
                ? "border-vibeAccent/70 bg-vibeAccent/10 text-white"
                : "border-white/10 bg-white/5 hover:border-vibeAccent/50"
            }`}
            onClick={() => setIntent(option.id)}
          >
            <span className="text-sm font-semibold">{option.label}</span>
            <span className="text-[10px] uppercase tracking-wide text-white/50">{option.description}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {messages.length === 0 && !loading && (
          <div className="flex h-full flex-col items-center justify-center text-center text-sm text-white/60">
            <SparklesIcon className="mb-3 h-10 w-10 text-vibeAccent" />
            <p>Start vibing with the AI. It understands mood sliders, components and export targets.</p>
          </div>
        )}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`rounded-3xl border px-4 py-3 text-sm leading-relaxed ${
              message.role === "assistant"
                ? "border-vibePrimary/40 bg-vibePrimary/10 text-white"
                : "border-white/10 bg-white/10 text-white/90"
            }`}
          >
            <p className="text-xs uppercase tracking-wide text-white/40">{message.intent ?? message.role}</p>
            <p className="whitespace-pre-wrap">{message.content}</p>
          </div>
        ))}
        {loading && (
          <div className="animate-pulse rounded-3xl border border-vibeAccent/40 bg-vibeAccent/10 px-4 py-3 text-sm text-white/80">
            Manifesting new vibe...
          </div>
        )}
      </div>

      <form onSubmit={send} className="border-t border-white/10 px-4 py-3">
        <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/10 px-3 py-2">
          <input
            className="flex-1 bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
            placeholder="Speak your vibe..."
            value={input}
            onChange={(event) => setInput(event.target.value)}
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-gradient-to-r from-vibePrimary to-vibeSecondary p-2 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <PaperAirplaneIcon className="h-5 w-5 rotate-12" />
          </button>
        </div>
      </form>
    </section>
  );
};
