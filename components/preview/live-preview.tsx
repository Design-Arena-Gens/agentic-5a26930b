"use client";

import { useMemo, useRef } from "react";
import { useProjectStore } from "@/lib/stores/project-store";
import { applyVibeToDoc } from "../vibe/vibe-provider";

export const LivePreview = () => {
  const projects = useProjectStore((state) => state.projects);
  const activeProjectId = useProjectStore((state) => state.activeProjectId) ?? projects[0]?.id;
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const project = useMemo(
    () => projects.find((entry) => entry.id === activeProjectId) ?? projects[0],
    [projects, activeProjectId]
  );

  const vibeStyles = useMemo(() => {
    if (!project) return "";
    return `:root {\n  --primary: ${project.vibe.primary};\n  --secondary: ${project.vibe.secondary};\n  --accent: ${project.vibe.accent};\n  --surface: ${project.vibe.surface};\n  --text: ${project.vibe.text};\n  --radius: ${project.vibe.radius}px;\n  --shadow: 0 28px 80px rgba(99, 102, 241, ${project.vibe.shadowIntensity});\n  --motion: ${project.vibe.motionSpeed}s;\n  font-family: '${project.vibe.fontBody}', system-ui, sans-serif;\n}`;
  }, [project]);

  const doc = useMemo(() => {
    if (!project) return "";
    if (!project.code.includes("<style")) {
      return project.code.replace("</head>", `<style>${vibeStyles}</style></head>`);
    }
    return project.code.replace("<style>", `<style>${vibeStyles}\n`);
  }, [project, vibeStyles]);

  const handleLoad = () => {
    if (!project) return;
    const iframe = iframeRef.current;
    if (!iframe?.contentDocument) return;
    applyVibeToDoc(project.vibe, iframe.contentDocument);
  };

  if (!project) return null;

  return (
    <section className="flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-black/40">
      <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-white/50">Live Preview</p>
          <h2 className="text-base font-semibold text-white">Sandboxed Experience</h2>
        </div>
        <div className="flex items-center gap-2 text-xs text-white/60">
          <span className="rounded-full bg-white/10 px-2 py-1">Responsive</span>
          <span className="rounded-full bg-white/10 px-2 py-1">WebView-ready</span>
        </div>
      </header>
      <div className="relative flex-1 bg-[#020617]">
        <iframe
          ref={iframeRef}
          srcDoc={doc}
          sandbox="allow-scripts allow-same-origin"
          className="h-full w-full"
          onLoad={handleLoad}
          title="Vibe preview"
        />
        <div className="pointer-events-none absolute inset-x-8 bottom-8 rounded-3xl border border-white/5 bg-gradient-to-t from-black/60 via-transparent to-transparent p-4 text-center text-xs text-white/40">
          VibeCoding renders inside an isolated iframe with your design tokens injected live.
        </div>
      </div>
    </section>
  );
};
