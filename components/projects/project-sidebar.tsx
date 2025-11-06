"use client";

import { ChangeEvent, useMemo, useRef } from "react";
import { useProjectStore } from "@/lib/stores/project-store";
import { formatDistanceToNow } from "date-fns";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { PlusIcon, ArrowDownTrayIcon, FolderPlusIcon, SquaresPlusIcon, TrashIcon } from "@heroicons/react/24/outline";

export const ProjectSidebar = () => {
  const projects = useProjectStore((state) => state.projects);
  const activeProjectId = useProjectStore((state) => state.activeProjectId) ?? projects[0]?.id;
  const selectProject = useProjectStore((state) => state.selectProject);
  const createProject = useProjectStore((state) => state.createProject);
  const duplicateProject = useProjectStore((state) => state.duplicateProject);
  const deleteProject = useProjectStore((state) => state.deleteProject);
  const updateProject = useProjectStore((state) => state.updateProject);
  const fileInput = useRef<HTMLInputElement>(null);

  const activeProject = useMemo(
    () => projects.find((project) => project.id === activeProjectId) ?? projects[0],
    [projects, activeProjectId]
  );

  const onCreate = () => {
    const project = createProject({ name: "New vibe" });
    selectProject(project.id);
  };

  const onExport = async () => {
    if (!activeProject) return;
    const zip = new JSZip();
    zip.file("index.html", activeProject.code);
    zip.file(
      "design-tokens.json",
      JSON.stringify(
        {
          mood: activeProject.vibe.mood,
          palette: {
            primary: activeProject.vibe.primary,
            secondary: activeProject.vibe.secondary,
            accent: activeProject.vibe.accent,
            surface: activeProject.vibe.surface,
            text: activeProject.vibe.text
          },
          motionSpeed: activeProject.vibe.motionSpeed,
          radius: activeProject.vibe.radius,
          shadowIntensity: activeProject.vibe.shadowIntensity,
          fonts: {
            heading: activeProject.vibe.fontHeading,
            body: activeProject.vibe.fontBody
          }
        },
        null,
        2
      )
    );
    zip.file(
      "README.md",
      `# ${activeProject.name}\n\nGenerated with VibeCoding. Drop \\\`index.html\\\` into any web host or wrap it in a WebView shell.\n`
    );

    const buffer = await zip.generateAsync({ type: "blob" });
    saveAs(buffer, `${activeProject.name.replace(/\s+/g, "-").toLowerCase()}-vibe.zip`);
  };

  const onImport = () => fileInput.current?.click();

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const zip = await JSZip.loadAsync(file);
      const indexFile = zip.file("index.html");
      if (!indexFile) throw new Error("No index.html found in zip");
      const code = await indexFile.async("string");
      let vibeUpdate = {};
      const tokensFile = zip.file("design-tokens.json");
      if (tokensFile) {
        const parsed = JSON.parse(await tokensFile.async("string"));
        vibeUpdate = {
          mood: parsed.mood,
          primary: parsed.palette?.primary,
          secondary: parsed.palette?.secondary,
          accent: parsed.palette?.accent,
          surface: parsed.palette?.surface,
          text: parsed.palette?.text,
          motionSpeed: parsed.motionSpeed,
          radius: parsed.radius,
          shadowIntensity: parsed.shadowIntensity,
          fontBody: parsed.fonts?.body,
          fontHeading: parsed.fonts?.heading
        };
      }
      const project = createProject({
        name: file.name.replace(/\.zip$/i, ""),
        code
      });
      if (Object.keys(vibeUpdate).length > 0) {
        updateProject(project.id, {
          vibe: { ...project.vibe, ...vibeUpdate }
        });
      }
      selectProject(project.id);
    } catch (error) {
      console.error("Import error", error);
    } finally {
      event.target.value = "";
    }
  };

  return (
    <aside className="flex h-full flex-col gap-4 rounded-3xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-white/50">Projects</p>
          <h2 className="text-lg font-semibold text-white">Vibe Library</h2>
        </div>
        <button
          onClick={onCreate}
          className="rounded-full bg-gradient-to-r from-vibePrimary to-vibeSecondary p-2 text-white shadow-lg shadow-vibePrimary/40"
        >
          <PlusIcon className="h-5 w-5" />
        </button>
      </div>

      <div className="flex gap-2">
        <button
          onClick={onExport}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-3 py-2 text-xs text-white/70 transition hover:border-vibeSecondary/40 hover:text-white"
        >
          <ArrowDownTrayIcon className="h-4 w-4" /> Export ZIP
        </button>
        <button
          onClick={onImport}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-3 py-2 text-xs text-white/70 transition hover:border-vibeAccent/40 hover:text-white"
        >
          <FolderPlusIcon className="h-4 w-4" /> Import
        </button>
        <input ref={fileInput} type="file" accept="application/zip" className="hidden" onChange={handleImport} />
      </div>

      <div className="space-y-3 overflow-y-auto">
        {projects.map((project) => {
          const active = project.id === activeProject?.id;
          return (
            <div
              key={project.id}
              onClick={() => selectProject(project.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  selectProject(project.id);
                }
              }}
              className={`w-full cursor-pointer rounded-3xl border px-4 py-3 transition ${
                active
                  ? "border-vibePrimary/70 bg-vibePrimary/20"
                  : "border-white/10 bg-white/5 hover:border-vibePrimary/30 focus:border-vibePrimary/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-white">{project.name}</p>
                  <p className="text-xs text-white/50">{formatDistanceToNow(project.updatedAt, { addSuffix: true })}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      duplicateProject(project.id);
                    }}
                    className="rounded-full border border-white/10 bg-white/10 p-2 text-white/70 hover:border-vibeAccent/40 hover:text-white"
                  >
                    <SquaresPlusIcon className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      deleteProject(project.id);
                    }}
                    className="rounded-full border border-white/10 bg-white/10 p-2 text-white/70 hover:border-red-500/60 hover:text-white"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
};
