"use client";

import { ProjectSidebar } from "@/components/projects/project-sidebar";
import { VibeControls } from "@/components/vibe/vibe-controls";
import { VibeEditor } from "@/components/editor/vibe-editor";
import { LivePreview } from "@/components/preview/live-preview";
import { ComponentsGallery } from "@/components/gallery/components-gallery";
import { AIPanel } from "@/components/chat/ai-panel";
import { AndroidBuilder } from "@/components/builder/android-builder";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <main className="relative mx-auto h-full min-h-screen max-w-[1600px] px-6 py-10">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-12 h-64 w-64 -translate-x-1/2 rounded-full bg-vibePrimary/40 blur-3xl" />
        <div className="absolute left-1/4 top-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-vibeSecondary/30 blur-3xl" />
        <div className="absolute right-0 top-1/3 h-72 w-72 translate-x-1/3 rounded-full bg-vibeAccent/30 blur-3xl" />
      </div>

      <section className="mb-10 grid gap-6 lg:grid-cols-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-3"
        >
          <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/15 via-white/5 to-white/5 p-8 backdrop-blur-2xl">
            <p className="mb-3 text-xs uppercase tracking-[0.45em] text-white/60">VibeCoding</p>
            <h1 className="text-4xl font-semibold text-white md:text-5xl">
              Manifest websites from pure vibe energy
            </h1>
            <p className="mt-4 max-w-2xl text-base text-white/70">
              Describe any mood, motion or palette. Watch VibeCoding translate your words into responsive UI, live
              previews and Android-ready exports.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-xs uppercase tracking-wide text-white/60">
              <span className="rounded-full border border-white/20 px-3 py-1">AI code studio</span>
              <span className="rounded-full border border-white/20 px-3 py-1">Vibe engine</span>
              <span className="rounded-full border border-white/20 px-3 py-1">Android builder</span>
              <span className="rounded-full border border-white/20 px-3 py-1">Components gallery</span>
            </div>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="lg:col-span-2"
        >
          <VibeControls />
        </motion.div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <ProjectSidebar />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
          <div className="grid gap-6 lg:grid-cols-2">
            <VibeEditor />
            <LivePreview />
          </div>
          <div className="grid gap-6">
            <AIPanel />
            <ComponentsGallery />
            <AndroidBuilder />
          </div>
        </div>
      </section>
    </main>
  );
}
