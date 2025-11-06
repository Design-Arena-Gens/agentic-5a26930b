"use client";

import { useMemo, useState } from "react";
import { useProjectStore } from "@/lib/stores/project-store";
import { COMPONENT_LIBRARY } from "@/lib/constants";
import { Tab } from "@headlessui/react";
import { clsx } from "clsx";

const categories = [
  { id: "all", label: "All" },
  { id: "layout", label: "Layout" },
  { id: "content", label: "Content" },
  { id: "commerce", label: "Commerce" },
  { id: "faq", label: "FAQ" },
  { id: "cta", label: "CTA" }
] as const;

export const ComponentsGallery = () => {
  const [search, setSearch] = useState("");
  const projects = useProjectStore((state) => state.projects);
  const updateCode = useProjectStore((state) => state.updateCode);
  const activeProjectId = useProjectStore((state) => state.activeProjectId) ?? projects[0]?.id;
  const activeProject = useMemo(
    () => projects.find((project) => project.id === activeProjectId) ?? projects[0],
    [projects, activeProjectId]
  );

  if (!activeProject) return null;

  const filtered = COMPONENT_LIBRARY.filter((component) => {
    const matchesSearch = component.label.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const insert = (snippet: string) => {
    updateCode(activeProject.id, `${activeProject.code}\n\n${snippet}`);
  };

  return (
    <section className="rounded-3xl border border-white/10 bg-black/30 p-4">
      <header className="mb-4">
        <p className="text-xs uppercase tracking-[0.4em] text-white/50">Components</p>
        <h2 className="text-lg font-semibold text-white">Gallery</h2>
      </header>
      <input
        className="mb-4 w-full rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none"
        placeholder="Search components"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <Tab.Group>
        <Tab.List className="flex flex-wrap gap-2 text-xs text-white/70">
          {categories.map((category) => (
            <Tab
              key={category.id}
              className={({ selected }) =>
                clsx(
                  "rounded-full border px-3 py-1 transition",
                  selected ? "border-vibeSecondary/70 bg-vibeSecondary/10 text-white" : "border-white/10 bg-white/5"
                )
              }
            >
              {category.label}
            </Tab>
          ))}
        </Tab.List>
        <Tab.Panels className="mt-4 space-y-3">
          {categories.map((category) => (
            <Tab.Panel key={category.id} className="space-y-3">
              {filtered
                .filter((component) => category.id === "all" || component.category === category.id)
                .map((component) => (
                  <article
                    key={component.id}
                    className="rounded-2xl border border-white/10 bg-white/5 p-3 transition hover:border-vibePrimary/50"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-white">{component.label}</p>
                        <p className="text-xs text-white/60">{component.description}</p>
                      </div>
                      <button
                        className="rounded-full bg-gradient-to-r from-vibePrimary to-vibeSecondary px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-vibePrimary/30 transition hover:opacity-90"
                        onClick={() => insert(component.snippet)}
                      >
                        Insert
                      </button>
                    </div>
                    <pre className="mt-3 max-h-48 overflow-auto rounded-2xl bg-black/40 p-3 text-xs text-white/70">
                      <code>{component.snippet}</code>
                    </pre>
                  </article>
                ))}
            </Tab.Panel>
          ))}
        </Tab.Panels>
      </Tab.Group>
    </section>
  );
};
