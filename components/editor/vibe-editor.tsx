"use client";

import { useCallback, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useProjectStore } from "@/lib/stores/project-store";
import { ArrowPathIcon, DocumentDuplicateIcon } from "@heroicons/react/24/outline";
import { useHotkeys } from "react-hotkeys-hook";

const Monaco = dynamic(async () => (await import("@monaco-editor/react")).default, { ssr: false });

type EditorMode = "html" | "react";

const reactBoilerplate = (code: string) => `import "./styles.css";

export default function Experience() {
  return (
    <div dangerouslySetInnerHTML={{ __html: String.raw\`${code}\` }} />
  );
}`;

const transformToReact = (code: string) => {
  return reactBoilerplate(code.replace(/`/g, "\\`"));
};

export const VibeEditor = () => {
  const projects = useProjectStore((state) => state.projects);
  const activeProjectId = useProjectStore((state) => state.activeProjectId) ?? projects[0]?.id;
  const updateCode = useProjectStore((state) => state.updateCode);
  const activeProject = useMemo(
    () => projects.find((project) => project.id === activeProjectId) ?? projects[0],
    [projects, activeProjectId]
  );

  const [mode, setMode] = useState<EditorMode>("html");

  useHotkeys(
    "cmd+s, ctrl+s",
    (event) => {
      event.preventDefault();
      if (!activeProject) return;
      updateCode(activeProject.id, activeProject.code);
    },
    [activeProject, updateCode]
  );

  const handleEditorChange = useCallback(
    (value: string | undefined) => {
      if (!activeProject || typeof value !== "string") return;
      updateCode(activeProject.id, value);
    },
    [activeProject, updateCode]
  );

  const onBeautify = () => {
    if (!activeProject) return;
    try {
      const formatted = activeProject.code
        .replace(/>\s+</g, ">\n<")
        .replace(/\n{3,}/g, "\n\n");
      updateCode(activeProject.id, formatted);
    } catch (error) {
      console.warn("Beautify failed", error);
    }
  };

  if (!activeProject) return null;

  return (
    <section className="flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-black/30">
      <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-white/50">AI Code Studio</p>
          <h2 className="text-base font-semibold text-white">Monaco Playground</h2>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-full border border-white/10 bg-white/10 p-1 text-xs text-white/60">
            <button
              className={`rounded-full px-3 py-1 transition ${mode === "html" ? "bg-vibePrimary/40 text-white" : "hover:text-white"}`}
              onClick={() => setMode("html")}
            >
              HTML
            </button>
            <button
              className={`rounded-full px-3 py-1 transition ${mode === "react" ? "bg-vibePrimary/40 text-white" : "hover:text-white"}`}
              onClick={() => setMode("react")}
            >
              React
            </button>
          </div>
          <button
            className="flex items-center gap-1 rounded-full border border-white/10 px-3 py-1 text-xs text-white/70 transition hover:border-white/30 hover:text-white"
            onClick={onBeautify}
          >
            <ArrowPathIcon className="h-4 w-4" />
            Beautify
          </button>
          <button
            className="flex items-center gap-1 rounded-full border border-white/10 px-3 py-1 text-xs text-white/70 transition hover:border-white/30 hover:text-white"
            onClick={() => navigator.clipboard.writeText(mode === "react" ? transformToReact(activeProject.code) : activeProject.code)}
          >
            <DocumentDuplicateIcon className="h-4 w-4" />
            Copy
          </button>
        </div>
      </header>
      <div className="flex-1 overflow-hidden">
        <Monaco
          key={`${activeProject.id}-${mode}`}
          defaultLanguage={mode === "react" ? "typescript" : "html"}
          language={mode === "react" ? "typescript" : "html"}
          value={mode === "react" ? transformToReact(activeProject.code) : activeProject.code}
          onChange={mode === "react" ? undefined : handleEditorChange}
          theme="vs-dark"
          options={{
            fontFamily: "JetBrains Mono, monospace",
            fontSize: 14,
            minimap: { enabled: false },
            smoothScrolling: true,
            scrollBeyondLastLine: false,
            wordWrap: "on",
            renderLineHighlight: "line",
            automaticLayout: true
          }}
          className="h-full w-full"
        />
      </div>
    </section>
  );
};
