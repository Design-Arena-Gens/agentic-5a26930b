"use client";

import { useMemo } from "react";
import { useProjectStore } from "@/lib/stores/project-store";
import type { VibeMood } from "@/lib/types";
import { clsx } from "clsx";

const moodConfigs: Record<
  VibeMood,
  {
    label: string;
    description: string;
    palette: [string, string, string];
  }
> = {
  minimal: {
    label: "Minimal",
    description: "Muted neutrals, soft gradients, gentle shadows",
    palette: ["#6366f1", "#a855f7", "#e2e8f0"]
  },
  luxury: {
    label: "Luxury",
    description: "Deep tones, gold accents, rich motion",
    palette: ["#fbbf24", "#7c3aed", "#0f172a"]
  },
  playful: {
    label: "Playful",
    description: "Vibrant neons, bold contrasts, fast motion",
    palette: ["#f472b6", "#22d3ee", "#7c3aed"]
  }
};

const fontPacks = [
  { label: "Grotesk + Inter", heading: "Space Grotesk", body: "Inter" },
  { label: "Clash + Satoshi", heading: "Clash Display", body: "Satoshi" },
  { label: "Cabinet + Rubik", heading: "Cabinet Grotesk", body: "Rubik" }
];

export const VibeControls = () => {
  const projects = useProjectStore((state) => state.projects);
  const activeProjectId = useProjectStore((state) => state.activeProjectId) ?? projects[0]?.id;
  const activeProject = useMemo(
    () => projects.find((project) => project.id === activeProjectId) ?? projects[0],
    [projects, activeProjectId]
  );
  const updateVibe = useProjectStore((state) => state.updateVibe);

  if (!activeProject) return null;
  const { vibe } = activeProject;

  const setMood = (mood: VibeMood) => {
    const palette = moodConfigs[mood].palette;
    updateVibe(activeProject.id, {
      mood,
      primary: palette[0],
      secondary: palette[1],
      accent: palette[2]
    });
  };

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-white/60">Vibe Engine</p>
          <h2 className="text-lg font-semibold text-white">Design DNA Controls</h2>
        </div>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/80">{vibe.mood}</span>
      </header>

      <div className="space-y-5">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-white/50">Mood</p>
          <div className="grid grid-cols-3 gap-3">
            {(Object.keys(moodConfigs) as VibeMood[]).map((key) => {
              const config = moodConfigs[key];
              return (
                <button
                  key={key}
                  className={clsx(
                    "group rounded-2xl border p-3 text-left transition",
                    vibe.mood === key
                      ? "border-vibePrimary/80 bg-vibePrimary/20"
                      : "border-white/10 bg-white/5 hover:border-vibePrimary/50"
                  )}
                  onClick={() => setMood(key)}
                >
                  <div className="flex items-center gap-2">
                    {config.palette.map((color) => (
                      <span
                        key={color}
                        className="h-6 w-6 rounded-full border border-white/20"
                        style={{ background: color }}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-sm font-semibold text-white">{config.label}</p>
                  <p className="text-xs text-white/60">{config.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <ColorControl
            label="Primary"
            color={vibe.primary}
            onChange={(value) => updateVibe(activeProject.id, { primary: value })}
          />
          <ColorControl
            label="Secondary"
            color={vibe.secondary}
            onChange={(value) => updateVibe(activeProject.id, { secondary: value })}
          />
          <ColorControl
            label="Accent"
            color={vibe.accent}
            onChange={(value) => updateVibe(activeProject.id, { accent: value })}
          />
          <ColorControl
            label="Surface"
            color={vibe.surface}
            onChange={(value) => updateVibe(activeProject.id, { surface: value })}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <SliderControl
            label="Motion Speed"
            value={vibe.motionSpeed}
            min={0.3}
            max={1.5}
            step={0.05}
            format={(value) => `${value.toFixed(2)}s`}
            onChange={(value) => updateVibe(activeProject.id, { motionSpeed: value })}
          />
          <SliderControl
            label="Corner Radius"
            value={vibe.radius}
            min={6}
            max={48}
            step={1}
            format={(value) => `${value}px`}
            onChange={(value) => updateVibe(activeProject.id, { radius: value })}
          />
          <SliderControl
            label="Shadow Depth"
            value={vibe.shadowIntensity}
            min={0.1}
            max={0.9}
            step={0.05}
            format={(value) => value.toFixed(2)}
            onChange={(value) => updateVibe(activeProject.id, { shadowIntensity: value })}
          />
          <SliderControl
            label="Text Contrast"
            value={parseInt(vibe.text.replace("#", ""), 16) > 0xffffff / 2 ? 0.7 : 0.9}
            min={0.5}
            max={1}
            step={0.05}
            format={(value) => `${Math.round(value * 100)}%`}
            onChange={(value) => {
              const shade = Math.round(255 * value)
                .toString(16)
                .padStart(2, "0");
              updateVibe(activeProject.id, { text: `#${shade}${shade}${shade}` });
            }}
          />
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-white/50">Font Pack</p>
          <div className="grid gap-3 md:grid-cols-3">
            {fontPacks.map((pack) => (
              <button
                key={pack.label}
                className={clsx(
                  "rounded-2xl border p-3 text-left transition",
                  vibe.fontHeading === pack.heading
                    ? "border-vibeAccent/80 bg-vibeAccent/15"
                    : "border-white/10 bg-white/5 hover:border-vibeAccent/50"
                )}
                onClick={() =>
                  updateVibe(activeProject.id, {
                    fontHeading: pack.heading,
                    fontBody: pack.body
                  })
                }
              >
                <p className="text-sm font-semibold text-white">{pack.label}</p>
                <p className="text-xs text-white/60">Heading: {pack.heading}</p>
                <p className="text-xs text-white/60">Body: {pack.body}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const ColorControl = ({
  label,
  color,
  onChange
}: {
  label: string;
  color: string;
  onChange: (value: string) => void;
}) => {
  return (
    <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
      <span className="text-xs uppercase tracking-wide text-white/60">{label}</span>
      <input
        type="color"
        value={color}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 w-14 cursor-pointer rounded-lg border border-white/20 bg-transparent"
      />
      <span className="ml-auto text-xs text-white/70">{color.toUpperCase()}</span>
    </label>
  );
};

const SliderControl = ({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (value: number) => string;
  onChange: (value: number) => void;
}) => (
  <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
    <div className="flex items-center justify-between text-xs text-white/60">
      <span className="uppercase tracking-wide">{label}</span>
      <span className="text-white/80">{format(value)}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(event) => onChange(parseFloat(event.target.value))}
      className="mt-2 w-full accent-vibeAccent"
    />
  </div>
);
