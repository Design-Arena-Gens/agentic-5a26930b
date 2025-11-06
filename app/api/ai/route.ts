import { NextResponse } from "next/server";
import type { VibeTokens } from "@/lib/types";

interface RequestBody {
  prompt: string;
  intent: "generate" | "fix" | "explain" | "refactor";
  code: string;
  vibe: VibeTokens;
}

const archetypes: Record<string, { headline: string; blurb: string; actions: string[] }> = {
  minimal: {
    headline: "A Calm Minimal Drop",
    blurb: "Whitespace-drenched layout with gentle gradients and precise typography.",
    actions: ["View Ritual", "Collect Components"]
  },
  luxury: {
    headline: "An Opulent Resonance",
    blurb: "Velvet surfaces, golden accents and cinematic pacing for premium journeys.",
    actions: ["Book a Session", "Meet the Curators"]
  },
  playful: {
    headline: "An Electric Playground",
    blurb: "Bouncy gradients, neon glow and energetic motion straight from your vibe sliders.",
    actions: ["Start Remix", "See Live Demo"]
  }
};

const buildSection = (vibe: VibeTokens, prompt: string) => {
  const base = archetypes[vibe.mood] ?? archetypes.playful;
  return `
<section class="vibe-section">
  <div class="meta">${prompt}</div>
  <h1>${base.headline}</h1>
  <p>${base.blurb}</p>
  <div class="cta">
    <button>${base.actions[0]}</button>
    <button class="ghost">${base.actions[1]}</button>
  </div>
</section>
<style>
.vibe-section {
  display: grid;
  gap: 1.6rem;
  padding: clamp(2rem, 6vw, 4rem);
  background: linear-gradient(135deg, ${vibe.primary}24, ${vibe.secondary}15);
  border-radius: var(--radius, 20px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 30px 70px rgba(15, 23, 42, ${Math.min(0.8, vibe.shadowIntensity + 0.2)});
  backdrop-filter: blur(18px);
  animation: reveal ${Math.max(0.4, vibe.motionSpeed)}s ease forwards;
}
.vibe-section h1 {
  font-family: '${vibe.fontHeading}', sans-serif;
  font-size: clamp(2.4rem, 6vw, 3.6rem);
  color: ${vibe.text};
}
.vibe-section .meta {
  letter-spacing: 0.4em;
  text-transform: uppercase;
  font-size: 0.7rem;
  color: ${vibe.accent};
}
.vibe-section p {
  color: rgba(255, 255, 255, 0.75);
  line-height: 1.7;
  font-size: 1.1rem;
}
.vibe-section .cta {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}
.vibe-section button {
  padding: 0.9rem 1.8rem;
  border-radius: 999px;
  border: none;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: transform var(--motion, 0.6s) ease, box-shadow var(--motion, 0.6s) ease;
  background: linear-gradient(135deg, ${vibe.primary}, ${vibe.secondary});
  color: #fff;
  box-shadow: 0 25px 50px rgba(124, 58, 237, 0.35);
}
.vibe-section button.ghost {
  background: transparent;
  border: 1px solid ${vibe.accent};
  color: ${vibe.accent};
  box-shadow: none;
}
@keyframes reveal {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>`;
};

const explainCode = (code: string) => {
  const sections = (code.match(/<section|<div|<article/gi) ?? []).length;
  const buttons = (code.match(/<button/gi) ?? []).length;
  const animations = (code.match(/animation|transition/gi) ?? []).length;
  return `I found ${sections} major sections, ${buttons} interactive buttons and ${animations} motion hooks. Consider grouping repeated styles into tokens for easier vibe swapping.`;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RequestBody;
    const { prompt, intent, code, vibe } = body;

    switch (intent) {
      case "generate": {
        const snippet = buildSection(vibe, prompt);
        return NextResponse.json({
          message: "Generated a new section tuned to your vibe sliders and merged it at the end of the document.",
          suggestedCode: `${code}\n\n${snippet}`
        });
      }
      case "fix": {
        const warnings = [] as string[];
        if (!code.includes("meta name=\"viewport\"")) {
          warnings.push("Added responsive viewport meta tag.");
        }
        if (!code.includes("<style")) {
          warnings.push("Injected style block with vibe tokens.");
        }
        const fixed = code.includes("meta name=\"viewport\"")
          ? code
          : code.replace(
              "<head>",
              `<head>\n    <meta name="viewport" content="width=device-width, initial-scale=1" />`
            );
        return NextResponse.json({
          message: warnings.length ? warnings.join(" ") : "Code looks solid. Added gentle refactors.",
          suggestedCode: fixed
        });
      }
      case "explain": {
        return NextResponse.json({
          message: explainCode(code)
        });
      }
      case "refactor": {
        const refactored = code.replace(/style="([^"]+)"/g, (match, styles) => {
          const tokens = styles
            .split(";")
            .map((chunk: string) => chunk.trim())
            .filter(Boolean)
            .map((chunk: string, idx: number) => `  --inline-${idx}: ${chunk.split(":")[1]?.trim()};`)
            .join("\n");
          if (!tokens) return match;
          return `style="${styles}"\n  data-vibe-inline="${tokens}"`;
        });
        return NextResponse.json({
          message: "Grouped inline styles into vibe tokens for easier manipulation.",
          suggestedCode: refactored
        });
      }
      default:
        return NextResponse.json({ message: "Vibe AI is unsure what to do with that request." });
    }
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Failed to process AI intent." }, { status: 500 });
  }
}
