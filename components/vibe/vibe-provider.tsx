"use client";

import { useEffect, useMemo } from "react";
import { useProjectStore } from "@/lib/stores/project-store";
import type { VibeTokens } from "@/lib/types";

interface Props {
  children: React.ReactNode;
}

export const VibeProvider = ({ children }: Props) => {
  const projects = useProjectStore((state) => state.projects);
  const activeProjectId = useProjectStore((state) => state.activeProjectId);
  const selectProject = useProjectStore((state) => state.selectProject);

  const activeProject = useMemo(() => {
    if (!activeProjectId && projects.length > 0) {
      return projects[0];
    }
    return projects.find((project) => project.id === activeProjectId) ?? projects[0];
  }, [projects, activeProjectId]);

  useEffect(() => {
    if (!activeProjectId && projects[0]) {
      selectProject(projects[0].id);
    }
  }, [activeProjectId, projects, selectProject]);

  useEffect(() => {
    if (!activeProject) return;
    const vibe = activeProject.vibe;
    const root = document.documentElement;
    const surface = root;
    const shadow = `0 28px 80px rgba(99, 102, 241, ${vibe.shadowIntensity})`;

    const variableMap: Record<string, string> = {
      "--vibe-primary": vibe.primary,
      "--vibe-secondary": vibe.secondary,
      "--vibe-accent": vibe.accent,
      "--vibe-surface": vibe.surface,
      "--vibe-text": vibe.text,
      "--vibe-radius": `${vibe.radius}px`,
      "--vibe-shadow": shadow,
      "--vibe-motion": `${vibe.motionSpeed}s`,
      "--vibe-font-heading": vibe.fontHeading,
      "--vibe-font-body": vibe.fontBody
    };

    Object.entries(variableMap).forEach(([key, value]) => {
      surface.style.setProperty(key, value);
    });
  }, [activeProject]);

  return <>{children}</>;
};

export const applyVibeToDoc = (vibe: VibeTokens, doc: Document | null) => {
  if (!doc) return;
  const style = doc.documentElement.style;
  const shadow = `0 28px 80px rgba(99, 102, 241, ${vibe.shadowIntensity})`;
  style.setProperty("--primary", vibe.primary);
  style.setProperty("--secondary", vibe.secondary);
  style.setProperty("--accent", vibe.accent);
  style.setProperty("--surface", vibe.surface);
  style.setProperty("--text", vibe.text);
  style.setProperty("--radius", `${vibe.radius}px`);
  style.setProperty("--shadow", shadow);
};
